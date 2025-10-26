module suinova::profile {
    use std::string::{Self, String};

    

    use sui::event;
    use sui::table::{Self, Table};


    // ===== ERRORS =====
    const ENotOwner: u64 = 0;
    const EInvalidUrl: u64 = 2;
    const ELinkLimitExceeded: u64 = 3;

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

    // ===== INITIALIZATION =====

    fun init(_ctx: &mut TxContext) {
        // Module initialization
    }

    // ===== PROFILE CREATION =====

    /// Create a new SuiNova profile
    #[allow(lint(self_transfer))]
    public fun create_profile(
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
    public fun update_profile_info(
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
    public fun add_link(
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
        assert!(table::length(&profile.links) < 20, ELinkLimitExceeded);
        
        // Validate URL (basic check)
        assert!(string::length(&url) > 0, EInvalidUrl);
        
        // Generate unique ID using timestamp, table length, and random factor
        let link_id = tx_context::epoch_timestamp_ms(ctx) * 1000 + table::length(&profile.links) * 100 + (tx_context::epoch_timestamp_ms(ctx) % 100);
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
    public fun update_link(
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
    public fun remove_link(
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
    public fun set_social_link(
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
    public fun remove_social_link(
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
    public fun set_custom_field(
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
    public fun remove_custom_field(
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
    public fun record_view(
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
    public fun record_link_click(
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
}
