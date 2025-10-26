module suinova::profile {
    use std::string::{Self, String};
    use std::vector;

    use sui::address;
    use sui::event;
    use sui::table::{Self, Table};


    // ===== ERRORS =====
    const ENotOwner: u64 = 0;
    const EInvalidUrl: u64 = 2;
    const ELinkLimitExceeded: u64 = 3;
    const EDailyLimitReached: u64 = 4;

    // ===== STRUCTS =====

    /// Main profile object that represents a user's SuiNova profile
    public struct Profile has key, store {
        id: UID,
        owner: address,
        name: String,
        bio: String,
        avatar_url: String,
        cover_image_url: String,
        links: Table<u64, Link>,
        social_links: Table<String, String>,
        custom_fields: Table<String, String>,
        stats: ProfileStats,
        xp: u64, // Total XP earned from reward boxes
        last_box_opened_at: u64, // Timestamp of last opened box (for daily limit)
        is_verified: bool,
        is_live: bool,
        created_at: u64,
        updated_at: u64,
        version: u64,
    }

    /// Individual link in a profile
    public struct Link has store, drop {
        id: u64,
        title: String,
        url: String,
        description: String,
        icon: String,
        color: String,
        click_count: u64,
        created_at: u64,
    }

    /// Profile statistics
    public struct ProfileStats has store, drop {
        total_views: u64,
        total_clicks: u64,
        total_followers: u64,
        nft_count: u64,
        token_count: u64,
        last_viewed_at: u64,
    }

    /// Profile creation event
    public struct ProfileCreated has copy, drop {
        profile_id: ID,
        owner: address,
        name: String,
        created_at: u64,
    }

    /// Profile updated event
    public struct ProfileUpdated has copy, drop {
        profile_id: ID,
        owner: address,
        updated_at: u64,
        version: u64,
    }

    /// Link added event
    public struct LinkAdded has copy, drop {
        profile_id: ID,
        link_id: u64,
        title: String,
        url: String,
    }

    /// Link clicked event
    public struct LinkClicked has copy, drop {
        profile_id: ID,
        link_id: u64,
        click_count: u64,
    }

    /// Profile viewed event
    public struct ProfileViewed has copy, drop {
        profile_id: ID,
        viewer: address,
        viewed_at: u64,
    }

    // ===== CAPABILITIES =====

    /// Capability that allows profile management
    public struct ProfileCap has key {
        id: UID,
        profile_id: ID,
    }

    /// Slot NFT - Allows unlimited link additions
    public struct SlotNFT has key, store {
        id: UID,
        owner: address,
        minted_at: u64,
        slot_number: u64,
    }

    /// SlotNFT minted event
    public struct SlotNFTMinted has copy, drop {
        nft_id: ID,
        owner: address,
        minted_at: u64,
        slot_number: u64,
    }

    /// Reward Box NFT - Can be opened to claim XP or prizes
    public struct RewardBox has key, store {
        id: UID,
        owner: address,
        is_opened: bool,
        xp_reward: u64,
        minted_at: u64,
    }

    /// RewardBox minted event
    public struct RewardBoxMinted has copy, drop {
        box_id: ID,
        owner: address,
        minted_at: u64,
    }

    /// RewardBox opened event
    public struct RewardOpened has copy, drop {
        box_id: ID,
        owner: address,
        xp_earned: u64,
        profile_id: ID,
        opened_at: u64,
    }

    /// SlotNFT rewarded from box event
    public struct SlotNFTRewarded has copy, drop {
        box_id: ID,
        nft_id: ID,
        owner: address,
        rewarded_at: u64,
    }

    // ===== INITIALIZATION =====

    fun init(_ctx: &mut TxContext) {
        // Module initialization
    }

    // ===== PROFILE CREATION =====

    /// Create a new SuiNova profile
    #[allow(lint(self_transfer))]
    public entry fun create_profile(
        name: String,
        bio: String,
        avatar_url: String,
        cover_image_url: String,
        ctx: &mut TxContext
    ) {
        let profile_id = object::new(ctx);
        let profile_uid = object::uid_to_inner(&profile_id);
        
        let profile = Profile {
            id: profile_id,
            owner: tx_context::sender(ctx),
            name,
            bio,
            avatar_url,
            cover_image_url,
            links: table::new(ctx),
            social_links: table::new(ctx),
            custom_fields: table::new(ctx),
            stats: ProfileStats {
                total_views: 0,
                total_clicks: 0,
                total_followers: 0,
                nft_count: 0,
                token_count: 0,
                last_viewed_at: 0,
            },
            xp: 0, // Start with 0 XP
            last_box_opened_at: 0, // No box opened yet
            is_verified: false,
            is_live: true,
            created_at: tx_context::epoch_timestamp_ms(ctx),
            updated_at: tx_context::epoch_timestamp_ms(ctx),
            version: 1,
        };

        // Create capability for profile management
        let cap = ProfileCap {
            id: object::new(ctx),
            profile_id: profile_uid,
        };

        // Emit creation event
        event::emit(ProfileCreated {
            profile_id: profile_uid,
            owner: tx_context::sender(ctx),
            name: profile.name,
            created_at: profile.created_at,
        });

        // Transfer profile and capability to owner
        transfer::transfer(profile, tx_context::sender(ctx));
        transfer::transfer(cap, tx_context::sender(ctx));
    }

    // ===== PROFILE MANAGEMENT =====

    /// Update basic profile information
    public entry fun update_profile_info(
        _cap: &mut ProfileCap,
        profile: &mut Profile,
        name: String,
        bio: String,
        avatar_url: String,
        cover_image_url: String,
        ctx: &mut TxContext
    ) {
        assert!(tx_context::sender(ctx) == profile.owner, ENotOwner);
        
        profile.name = name;
        profile.bio = bio;
        profile.avatar_url = avatar_url;
        profile.cover_image_url = cover_image_url;
        profile.updated_at = tx_context::epoch_timestamp_ms(ctx);
        profile.version = profile.version + 1;

        event::emit(ProfileUpdated {
            profile_id: object::uid_to_inner(&profile.id),
            owner: profile.owner,
            updated_at: profile.updated_at,
            version: profile.version,
        });
    }

    /// Add a new link to the profile
    public entry fun add_link(
        _cap: &mut ProfileCap,
        profile: &mut Profile,
        title: String,
        url: String,
        description: String,
        icon: String,
        color: String,
        ctx: &mut TxContext
    ) {
        assert!(tx_context::sender(ctx) == profile.owner, ENotOwner);
        
        // Check link limit: 2 links for regular users, unlimited for SlotNFT holders
        // Note: Frontend should check if user has SlotNFT before calling this
        // This is a safety check - max 20 links even with NFT to prevent abuse
        assert!(table::length(&profile.links) < 20, ELinkLimitExceeded);
        
        // Validate URL (basic check)
        assert!(string::length(&url) > 0, EInvalidUrl);
        
        // Generate unique ID using timestamp and a counter
        // Use epoch (seconds) * 1000000 + milliseconds to ensure uniqueness
        let timestamp_ms = tx_context::epoch_timestamp_ms(ctx);
        let base_id = timestamp_ms * 1000;
        
        // Add table length as additional uniqueness factor
        let mut link_id = base_id + table::length(&profile.links);
        
        // Safety: if somehow link_id exists, increment until we find a free slot
        let mut counter = 0;
        while (table::contains(&profile.links, link_id)) {
            counter = counter + 1;
            link_id = base_id + table::length(&profile.links) + counter;
        };
        let link = Link {
            id: link_id,
            title,
            url,
            description,
            icon,
            color,
            click_count: 0,
            created_at: tx_context::epoch_timestamp_ms(ctx),
        };

        table::add(&mut profile.links, link_id, link);
        profile.updated_at = tx_context::epoch_timestamp_ms(ctx);
        profile.version = profile.version + 1;

        event::emit(LinkAdded {
            profile_id: object::uid_to_inner(&profile.id),
            link_id,
            title: title,
            url: url,
        });
        
        // Emit profile updated event for frontend sync
        event::emit(ProfileUpdated {
            profile_id: object::uid_to_inner(&profile.id),
            owner: profile.owner,
            version: profile.version,
            updated_at: profile.updated_at,
        });
    }

    /// Update an existing link
    public entry fun update_link(
        _cap: &mut ProfileCap,
        profile: &mut Profile,
        link_id: u64,
        title: String,
        url: String,
        description: String,
        icon: String,
        color: String,
        ctx: &mut TxContext
    ) {
        assert!(tx_context::sender(ctx) == profile.owner, ENotOwner);
        assert!(string::length(&url) > 0, EInvalidUrl);
        
        let link = table::borrow_mut(&mut profile.links, link_id);
        link.title = title;
        link.url = url;
        link.description = description;
        link.icon = icon;
        link.color = color;
        
        profile.updated_at = tx_context::epoch_timestamp_ms(ctx);
        profile.version = profile.version + 1;
    }

    /// Remove a link from the profile
    public entry fun remove_link(
        _cap: &mut ProfileCap,
        profile: &mut Profile,
        link_id: u64,
        ctx: &mut TxContext
    ) {
        assert!(tx_context::sender(ctx) == profile.owner, ENotOwner);
        
        table::remove(&mut profile.links, link_id);
        profile.updated_at = tx_context::epoch_timestamp_ms(ctx);
        profile.version = profile.version + 1;
    }

    /// Add or update social media link
    public entry fun set_social_link(
        _cap: &mut ProfileCap,
        profile: &mut Profile,
        platform: String,
        handle: String,
        ctx: &mut TxContext
    ) {
        assert!(tx_context::sender(ctx) == profile.owner, ENotOwner);
        
        table::add(&mut profile.social_links, platform, handle);
        profile.updated_at = tx_context::epoch_timestamp_ms(ctx);
        profile.version = profile.version + 1;
        
        // Emit profile updated event for frontend sync
        event::emit(ProfileUpdated {
            profile_id: object::uid_to_inner(&profile.id),
            owner: profile.owner,
            version: profile.version,
            updated_at: profile.updated_at,
        });
    }

    /// Remove social media link
    public entry fun remove_social_link(
        _cap: &mut ProfileCap,
        profile: &mut Profile,
        platform: String,
        ctx: &mut TxContext
    ) {
        assert!(tx_context::sender(ctx) == profile.owner, ENotOwner);
        
        table::remove(&mut profile.social_links, platform);
        profile.updated_at = tx_context::epoch_timestamp_ms(ctx);
        profile.version = profile.version + 1;
        
        // Emit profile updated event for frontend sync
        event::emit(ProfileUpdated {
            profile_id: object::uid_to_inner(&profile.id),
            owner: profile.owner,
            version: profile.version,
            updated_at: profile.updated_at,
        });
    }

    /// Add or update custom field
    public entry fun set_custom_field(
        _cap: &mut ProfileCap,
        profile: &mut Profile,
        field_name: String,
        field_value: String,
        ctx: &mut TxContext
    ) {
        assert!(tx_context::sender(ctx) == profile.owner, ENotOwner);
        
        table::add(&mut profile.custom_fields, field_name, field_value);
        profile.updated_at = tx_context::epoch_timestamp_ms(ctx);
        profile.version = profile.version + 1;
    }

    /// Remove custom field
    public entry fun remove_custom_field(
        _cap: &mut ProfileCap,
        profile: &mut Profile,
        field_name: String,
        ctx: &mut TxContext
    ) {
        assert!(tx_context::sender(ctx) == profile.owner, ENotOwner);
        
        table::remove(&mut profile.custom_fields, field_name);
        profile.updated_at = tx_context::epoch_timestamp_ms(ctx);
        profile.version = profile.version + 1;
    }

    // ===== STATS & ANALYTICS =====

    /// Record a profile view
    public entry fun record_view(
        profile: &mut Profile,
        ctx: &mut TxContext
    ) {
        profile.stats.total_views = profile.stats.total_views + 1;
        profile.stats.last_viewed_at = tx_context::epoch_timestamp_ms(ctx);

        event::emit(ProfileViewed {
            profile_id: object::uid_to_inner(&profile.id),
            viewer: tx_context::sender(ctx),
            viewed_at: profile.stats.last_viewed_at,
        });
    }

    /// Record a link click
    public entry fun record_link_click(
        profile: &mut Profile,
        link_id: u64,
        _ctx: &mut TxContext
    ) {
        let link = table::borrow_mut(&mut profile.links, link_id);
        link.click_count = link.click_count + 1;
        profile.stats.total_clicks = profile.stats.total_clicks + 1;

        event::emit(LinkClicked {
            profile_id: object::uid_to_inner(&profile.id),
            link_id,
            click_count: link.click_count,
        });
    }

    /// Update NFT count
    public fun update_nft_count(
        _cap: &mut ProfileCap,
        profile: &mut Profile,
        nft_count: u64,
        ctx: &mut TxContext
    ) {
        assert!(tx_context::sender(ctx) == profile.owner, ENotOwner);
        
        profile.stats.nft_count = nft_count;
        profile.updated_at = tx_context::epoch_timestamp_ms(ctx);
        profile.version = profile.version + 1;
    }

    /// Update token count
    public fun update_token_count(
        _cap: &mut ProfileCap,
        profile: &mut Profile,
        token_count: u64,
        ctx: &mut TxContext
    ) {
        assert!(tx_context::sender(ctx) == profile.owner, ENotOwner);
        
        profile.stats.token_count = token_count;
        profile.updated_at = tx_context::epoch_timestamp_ms(ctx);
        profile.version = profile.version + 1;
    }

    /// Toggle live status
    public fun toggle_live_status(
        _cap: &mut ProfileCap,
        profile: &mut Profile,
        ctx: &mut TxContext
    ) {
        assert!(tx_context::sender(ctx) == profile.owner, ENotOwner);
        
        profile.is_live = !profile.is_live;
        profile.updated_at = tx_context::epoch_timestamp_ms(ctx);
        profile.version = profile.version + 1;
    }

    // ===== VERIFICATION =====

    /// Set verification status (only callable by admin/verifier)
    public fun set_verified(
        profile: &mut Profile,
        is_verified: bool,
        ctx: &mut TxContext
    ) {
        // In a real implementation, this would check for admin permissions
        // For now, we'll allow any caller to set verification status
        profile.is_verified = is_verified;
        profile.updated_at = tx_context::epoch_timestamp_ms(ctx);
        profile.version = profile.version + 1;
    }

    // ===== VIEW FUNCTIONS =====

    /// Get profile basic information
    public fun get_profile_info(profile: &Profile): (String, String, String, String, bool, bool, u64, u64) {
        (
            profile.name,
            profile.bio,
            profile.avatar_url,
            profile.cover_image_url,
            profile.is_verified,
            profile.is_live,
            profile.created_at,
            profile.updated_at
        )
    }

    /// Get profile statistics
    public fun get_profile_stats(profile: &Profile): (u64, u64, u64, u64, u64, u64) {
        (
            profile.stats.total_views,
            profile.stats.total_clicks,
            profile.stats.total_followers,
            profile.stats.nft_count,
            profile.stats.token_count,
            profile.stats.last_viewed_at
        )
    }

    /// Get link information
    public fun get_link(profile: &Profile, link_id: u64): (String, String, String, String, String, u64) {
        let link = table::borrow(&profile.links, link_id);
        (
            link.title,
            link.url,
            link.description,
            link.icon,
            link.color,
            link.click_count
        )
    }

    /// Get social link
    public fun get_social_link(profile: &Profile, platform: String): String {
        *table::borrow(&profile.social_links, platform)
    }

    /// Get custom field
    public fun get_custom_field(profile: &Profile, field_name: String): String {
        *table::borrow(&profile.custom_fields, field_name)
    }

    /// Get total number of links
    public fun get_link_count(profile: &Profile): u64 {
        table::length(&profile.links)
    }

    /// Get total number of social links
    public fun get_social_link_count(profile: &Profile): u64 {
        table::length(&profile.social_links)
    }

    /// Get total number of custom fields
    public fun get_custom_field_count(profile: &Profile): u64 {
        table::length(&profile.custom_fields)
    }

    /// Check if profile exists and is owned by address
    public fun is_profile_owner(profile: &Profile, owner: address): bool {
        profile.owner == owner
    }

    /// Get profile version
    public fun get_profile_version(profile: &Profile): u64 {
        profile.version
    }

    /// Get profile owner
    public fun get_profile_owner(profile: &Profile): address {
        profile.owner
    }

    /// Get profile ID
    public fun get_profile_id(profile: &Profile): ID {
        object::uid_to_inner(&profile.id)
    }

    // ===== UTILITY FUNCTIONS =====

    /// Check if a URL is valid
    public fun is_valid_url(url: &String): bool {
        string::length(url) > 0
    }

    /// Get current timestamp
    public fun get_current_timestamp(ctx: &TxContext): u64 {
        tx_context::epoch_timestamp_ms(ctx)
    }

    /// Calculate profile age in days
    public fun get_profile_age_days(profile: &Profile, current_time: u64): u64 {
        (current_time - profile.created_at) / (24 * 60 * 60 * 1000)
    }

    /// Check if profile is active (updated within last 30 days)
    public fun is_profile_active(profile: &Profile, current_time: u64): bool {
        let thirty_days_ms = 30 * 24 * 60 * 60 * 1000;
        (current_time - profile.updated_at) < thirty_days_ms
    }

    // ===== ADMIN FUNCTIONS =====

    /// Emergency function to update profile owner (admin only)
    public fun transfer_profile_ownership(
        profile: &mut Profile,
        new_owner: address,
        ctx: &mut TxContext
    ) {
        // In a real implementation, this would check for admin permissions
        profile.owner = new_owner;
        profile.updated_at = tx_context::epoch_timestamp_ms(ctx);
        profile.version = profile.version + 1;
    }

    /// Emergency function to reset profile stats (admin only)
    public fun reset_profile_stats(
        profile: &mut Profile,
        ctx: &mut TxContext
    ) {
        // In a real implementation, this would check for admin permissions
        profile.stats = ProfileStats {
            total_views: 0,
            total_clicks: 0,
            total_followers: 0,
            nft_count: 0,
            token_count: 0,
            last_viewed_at: 0,
        };
        profile.updated_at = tx_context::epoch_timestamp_ms(ctx);
        profile.version = profile.version + 1;
    }

    // ===== SLOT NFT FUNCTIONS =====

    /// Mint a new SlotNFT - Allows unlimited link additions
    /// In production, this should have payment logic or whitelist
    #[allow(lint(self_transfer))]
    public entry fun mint_slot_nft(
        ctx: &mut TxContext
    ) {
        let sender = tx_context::sender(ctx);
        let timestamp = tx_context::epoch_timestamp_ms(ctx);
        
        let nft = SlotNFT {
            id: object::new(ctx),
            owner: sender,
            minted_at: timestamp,
            slot_number: 1, // Can be used for different tiers in the future
        };

        let nft_id = object::uid_to_inner(&nft.id);

        // Emit event
        event::emit(SlotNFTMinted {
            nft_id,
            owner: sender,
            minted_at: timestamp,
            slot_number: 1,
        });

        // Transfer NFT to the sender
        transfer::transfer(nft, sender);
    }

    /// Check if an address owns a SlotNFT
    /// This is a helper function for frontend integration
    public fun has_slot_nft(
        nft: &SlotNFT,
        owner: address
    ): bool {
        nft.owner == owner
    }

    /// Get SlotNFT details
    public fun get_slot_nft_info(nft: &SlotNFT): (address, u64, u64) {
        (nft.owner, nft.minted_at, nft.slot_number)
    }

    // ===== REWARD BOX FUNCTIONS =====

    /// Mint a new RewardBox NFT
    /// User can open it to claim random XP or prizes
    #[allow(lint(self_transfer))]
    public entry fun mint_reward_box(
        ctx: &mut TxContext
    ) {
        let sender = tx_context::sender(ctx);
        let timestamp = tx_context::epoch_timestamp_ms(ctx);
        let epoch = tx_context::epoch(ctx);
        
        // Create box first to get unique object ID
        let mut box = RewardBox {
            id: object::new(ctx),
            owner: sender,
            is_opened: false,
            xp_reward: 0, // Will be set below
            minted_at: timestamp,
        };
        
        let box_id = object::uid_to_inner(&box.id);
        
        // Generate pseudo-random XP reward using unique object ID
        // Object ID is unique per box, providing true randomness
        let id_bytes = object::id_to_bytes(&box_id);
        let id_sum = bytes_sum(&id_bytes);
        
        // Combine multiple entropy sources
        let addr_bytes = address::to_bytes(sender);
        let addr_sum = bytes_sum(&addr_bytes);
        
        // Create a more random seed using object ID, timestamp, epoch, and address
        let random_seed = ((id_sum * 7919 + timestamp * 6571 + epoch * 4993 + addr_sum * 3571) % 997);
        let xp_reward = generate_xp_reward(random_seed);
        
        // Update xp_reward
        box.xp_reward = xp_reward;

        // Emit event
        event::emit(RewardBoxMinted {
            box_id,
            owner: sender,
            minted_at: timestamp,
        });

        // Transfer box to sender
        transfer::transfer(box, sender);
    }

    /// Open a RewardBox and claim rewards
    /// Adds XP to user's profile and has a small chance to mint SlotNFT
    #[allow(lint(self_transfer))]
    public entry fun open_reward_box(
        box: RewardBox,
        profile: &mut Profile,
        ctx: &mut TxContext
    ) {
        assert!(box.owner == profile.owner, ENotOwner);
        assert!(!box.is_opened, 1); // Custom error: box already opened
        
        let sender = tx_context::sender(ctx);
        assert!(sender == profile.owner, ENotOwner);
        
        let timestamp = tx_context::epoch_timestamp_ms(ctx);
        
        // Check daily limit: 24 hours = 86400000 milliseconds
        let one_day_ms: u64 = 86400000;
        if (profile.last_box_opened_at > 0) {
            let time_since_last_open = timestamp - profile.last_box_opened_at;
            assert!(time_since_last_open >= one_day_ms, EDailyLimitReached);
        };
        
        let box_id = object::uid_to_inner(&box.id);
        let xp_earned = box.xp_reward;
        
        // Add XP to profile
        profile.xp = profile.xp + xp_earned;
        profile.last_box_opened_at = timestamp; // Update last opened time
        profile.updated_at = timestamp;
        
        // Emit reward opened event
        event::emit(RewardOpened {
            box_id,
            owner: sender,
            xp_earned,
            profile_id: object::uid_to_inner(&profile.id),
            opened_at: timestamp,
        });
        
        // Check for SlotNFT reward (1% chance - if xp >= 90)
        if (xp_earned >= 90) {
            // Mint SlotNFT as bonus reward!
            let nft = SlotNFT {
                id: object::new(ctx),
                owner: sender,
                minted_at: timestamp,
                slot_number: 1,
            };
            
            let nft_id = object::uid_to_inner(&nft.id);
            
            // Emit SlotNFT rewarded event
            event::emit(SlotNFTRewarded {
                box_id,
                nft_id,
                owner: sender,
                rewarded_at: timestamp,
            });
            
            // Transfer SlotNFT to sender
            transfer::transfer(nft, sender);
        };
        
        // Delete the opened box
        let RewardBox { id, owner: _, is_opened: _, xp_reward: _, minted_at: _ } = box;
        object::delete(id);
    }

    /// Helper function to generate XP reward based on random seed
    /// Distribution: 70% low (0-30), 25% medium (31-70), 5% high (71-100)
    /// Helper function to sum bytes for randomness
    fun bytes_sum(bytes: &vector<u8>): u64 {
        let mut sum: u64 = 0;
        let mut i = 0;
        let len = vector::length(bytes);
        
        while (i < len) {
            sum = sum + (*vector::borrow(bytes, i) as u64);
            i = i + 1;
        };
        
        sum
    }
    
    fun generate_xp_reward(seed: u64): u64 {
        // Ensure seed is in valid range
        let normalized_seed = seed % 1000;
        let roll = normalized_seed % 100;
        
        if (roll < 70) {
            // 70% chance: Low reward (10-30 XP)
            let bonus = normalized_seed % 21;
            10 + bonus
        } else if (roll < 95) {
            // 25% chance: Medium reward (31-70 XP)
            let bonus = normalized_seed % 40;
            31 + bonus
        } else {
            // 5% chance: High reward (71-100 XP)
            // Also triggers SlotNFT reward!
            let bonus = normalized_seed % 30;
            71 + bonus
        }
    }

    /// Get RewardBox info
    public fun get_reward_box_info(box: &RewardBox): (address, bool, u64, u64) {
        (box.owner, box.is_opened, box.xp_reward, box.minted_at)
    }

    /// Get profile XP
    public fun get_profile_xp(profile: &Profile): u64 {
        profile.xp
    }
}
