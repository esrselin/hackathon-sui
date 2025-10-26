import { SuiClient, SuiTransactionBlockResponse } from '@mysten/sui.js/client';
import { TransactionBlock } from '@mysten/sui.js/transactions';
import { Ed25519Keypair } from '@mysten/sui.js/keypairs/ed25519';

// Contract configuration
const PACKAGE_ID = process.env.VITE_SUINOVA_PACKAGE_ID ;
const PROFILE_MODULE_ID = process.env.REACT_APP_PROFILE_MODULE_ID || '0x4efc137fd20593ae4843a40877509bb5cabbf948f65083b785ba88b1e9f7365d';

// Initialize Sui client
// const client = new SuiClient({ url: getFullnodeUrl('testnet') });

// Types
export interface SuiNovaProfile {
  id: string;
  owner: string;
  name: string;
  bio: string;
  avatar_url: string;
  cover_image_url: string;
  links: SuiNovaLink[];
  social_links: Record<string, string>;
  custom_fields: Record<string, string>;
  stats: ProfileStats;
  is_verified: boolean;
  is_live: boolean;
  created_at: number;
  updated_at: number;
  version: number;
}

export interface SuiNovaLink {
  id: number;
  title: string;
  url: string;
  description: string;
  icon: string;
  color: string;
  click_count: number;
  created_at: number;
}

export interface ProfileStats {
  total_views: number;
  total_clicks: number;
  total_followers: number;
  nft_count: number;
  token_count: number;
  last_viewed_at: number;
}

export interface CreateProfileParams {
  name: string;
  bio: string;
  avatar_url: string;
  cover_image_url: string;
}

export interface AddLinkParams {
  title: string;
  url: string;
  description: string;
  icon: string;
  color: string;
}

export interface UpdateProfileParams {
  name?: string;
  bio?: string;
  avatar_url?: string;
  cover_image_url?: string;
}

export class SuiNovaService {
  private client: SuiClient;
  private packageId: string;
  private profileModuleId: string;

  constructor(client: SuiClient) {
    this.client = client;
    this.packageId = PACKAGE_ID;
    this.profileModuleId = PROFILE_MODULE_ID;
  }

  // ===== PROFILE CREATION =====

  /**
   * Create a new SuiNova profile
   */
  async createProfile(
    params: CreateProfileParams,
    signer: Ed25519Keypair
  ): Promise<SuiTransactionBlockResponse> {
    const txb = new TransactionBlock();
    
    txb.moveCall({
      target: `${this.packageId}::profile::create_profile`,
      arguments: [
        txb.pure.string(params.name),
        txb.pure.string(params.bio),
        txb.pure.string(params.avatar_url),
        txb.pure.string(params.cover_image_url),
      ],
    });

    return await this.client.signAndExecuteTransactionBlock({
      transactionBlock: txb,
      signer,
      options: {
        showEffects: true,
        showObjectChanges: true,
        showEvents: true,
      },
    });
  }

  // ===== PROFILE MANAGEMENT =====

  /**
   * Update profile basic information
   */
  async updateProfileInfo(
    profileId: string,
    capId: string,
    params: UpdateProfileParams,
    signer: Ed25519Keypair
  ): Promise<SuiTransactionBlockResponse> {
    const txb = new TransactionBlock();
    
    txb.moveCall({
      target: `${this.packageId}::profile::update_profile_info`,
      arguments: [
        txb.object(capId),
        txb.object(profileId),
        txb.pure.string(params.name || ''),
        txb.pure.string(params.bio || ''),
        txb.pure.string(params.avatar_url || ''),
        txb.pure.string(params.cover_image_url || ''),
      ],
    });

    return await this.client.signAndExecuteTransactionBlock({
      transactionBlock: txb,
      signer,
      options: {
        showEffects: true,
        showObjectChanges: true,
        showEvents: true,
      },
    });
  }

  /**
   * Add a new link to the profile
   */
  async addLink(
    profileId: string,
    capId: string,
    params: AddLinkParams,
    signer: Ed25519Keypair
  ): Promise<SuiTransactionBlockResponse> {
    const txb = new TransactionBlock();
    
    txb.moveCall({
      target: `${this.packageId}::profile::add_link`,
      arguments: [
        txb.object(capId),
        txb.object(profileId),
        txb.pure.string(params.title),
        txb.pure.string(params.url),
        txb.pure.string(params.description),
        txb.pure.string(params.icon),
        txb.pure.string(params.color),
      ],
    });

    return await this.client.signAndExecuteTransactionBlock({
      transactionBlock: txb,
      signer,
      options: {
        showEffects: true,
        showObjectChanges: true,
        showEvents: true,
      },
    });
  }

  /**
   * Update an existing link
   */
  async updateLink(
    profileId: string,
    capId: string,
    linkId: number,
    params: AddLinkParams,
    signer: Ed25519Keypair
  ): Promise<SuiTransactionBlockResponse> {
    const txb = new TransactionBlock();
    
    txb.moveCall({
      target: `${this.packageId}::profile::update_link`,
      arguments: [
        txb.object(capId),
        txb.object(profileId),
        txb.pure.u64(linkId),
        txb.pure.string(params.title),
        txb.pure.string(params.url),
        txb.pure.string(params.description),
        txb.pure.string(params.icon),
        txb.pure.string(params.color),
      ],
    });

    return await this.client.signAndExecuteTransactionBlock({
      transactionBlock: txb,
      signer,
      options: {
        showEffects: true,
        showObjectChanges: true,
        showEvents: true,
      },
    });
  }

  /**
   * Remove a link from the profile
   */
  async removeLink(
    profileId: string,
    capId: string,
    linkId: number,
    signer: Ed25519Keypair
  ): Promise<SuiTransactionBlockResponse> {
    const txb = new TransactionBlock();
    
    txb.moveCall({
      target: `${this.packageId}::profile::remove_link`,
      arguments: [
        txb.object(capId),
        txb.object(profileId),
        txb.pure.u64(linkId),
      ],
    });

    return await this.client.signAndExecuteTransactionBlock({
      transactionBlock: txb,
      signer,
      options: {
        showEffects: true,
        showObjectChanges: true,
        showEvents: true,
      },
    });
  }

  /**
   * Add or update social media link
   */
  async setSocialLink(
    profileId: string,
    capId: string,
    platform: string,
    handle: string,
    signer: Ed25519Keypair
  ): Promise<SuiTransactionBlockResponse> {
    const txb = new TransactionBlock();
    
    txb.moveCall({
      target: `${this.packageId}::profile::set_social_link`,
      arguments: [
        txb.object(capId),
        txb.object(profileId),
        txb.pure.string(platform),
        txb.pure.string(handle),
      ],
    });

    return await this.client.signAndExecuteTransactionBlock({
      transactionBlock: txb,
      signer,
      options: {
        showEffects: true,
        showObjectChanges: true,
        showEvents: true,
      },
    });
  }

  /**
   * Remove social media link
   */
  async removeSocialLink(
    profileId: string,
    capId: string,
    platform: string,
    signer: Ed25519Keypair
  ): Promise<SuiTransactionBlockResponse> {
    const txb = new TransactionBlock();
    
    txb.moveCall({
      target: `${this.packageId}::profile::remove_social_link`,
      arguments: [
        txb.object(capId),
        txb.object(profileId),
        txb.pure.string(platform),
      ],
    });

    return await this.client.signAndExecuteTransactionBlock({
      transactionBlock: txb,
      signer,
      options: {
        showEffects: true,
        showObjectChanges: true,
        showEvents: true,
      },
    });
  }

  /**
   * Add or update custom field
   */
  async setCustomField(
    profileId: string,
    capId: string,
    fieldName: string,
    fieldValue: string,
    signer: Ed25519Keypair
  ): Promise<SuiTransactionBlockResponse> {
    const txb = new TransactionBlock();
    
    txb.moveCall({
      target: `${this.packageId}::profile::set_custom_field`,
      arguments: [
        txb.object(capId),
        txb.object(profileId),
        txb.pure.string(fieldName),
        txb.pure.string(fieldValue),
      ],
    });

    return await this.client.signAndExecuteTransactionBlock({
      transactionBlock: txb,
      signer,
      options: {
        showEffects: true,
        showObjectChanges: true,
        showEvents: true,
      },
    });
  }

  /**
   * Remove custom field
   */
  async removeCustomField(
    profileId: string,
    capId: string,
    fieldName: string,
    signer: Ed25519Keypair
  ): Promise<SuiTransactionBlockResponse> {
    const txb = new TransactionBlock();
    
    txb.moveCall({
      target: `${this.packageId}::profile::remove_custom_field`,
      arguments: [
        txb.object(capId),
        txb.object(profileId),
        txb.pure.string(fieldName),
      ],
    });

    return await this.client.signAndExecuteTransactionBlock({
      transactionBlock: txb,
      signer,
      options: {
        showEffects: true,
        showObjectChanges: true,
        showEvents: true,
      },
    });
  }

  // ===== STATS & ANALYTICS =====

  /**
   * Record a profile view
   */
  async recordView(
    profileId: string,
    signer: Ed25519Keypair
  ): Promise<SuiTransactionBlockResponse> {
    const txb = new TransactionBlock();
    
    txb.moveCall({
      target: `${this.packageId}::profile::record_view`,
      arguments: [txb.object(profileId)],
    });

    return await this.client.signAndExecuteTransactionBlock({
      transactionBlock: txb,
      signer,
      options: {
        showEffects: true,
        showObjectChanges: true,
        showEvents: true,
      },
    });
  }

  /**
   * Record a link click
   */
  async recordLinkClick(
    profileId: string,
    linkId: number,
    signer: Ed25519Keypair
  ): Promise<SuiTransactionBlockResponse> {
    const txb = new TransactionBlock();
    
    txb.moveCall({
      target: `${this.packageId}::profile::record_link_click`,
      arguments: [
        txb.object(profileId),
        txb.pure.u64(linkId),
      ],
    });

    return await this.client.signAndExecuteTransactionBlock({
      transactionBlock: txb,
      signer,
      options: {
        showEffects: true,
        showObjectChanges: true,
        showEvents: true,
      },
    });
  }

  /**
   * Update NFT count
   */
  async updateNftCount(
    profileId: string,
    capId: string,
    nftCount: number,
    signer: Ed25519Keypair
  ): Promise<SuiTransactionBlockResponse> {
    const txb = new TransactionBlock();
    
    txb.moveCall({
      target: `${this.packageId}::profile::update_nft_count`,
      arguments: [
        txb.object(capId),
        txb.object(profileId),
        txb.pure.u64(nftCount),
      ],
    });

    return await this.client.signAndExecuteTransactionBlock({
      transactionBlock: txb,
      signer,
      options: {
        showEffects: true,
        showObjectChanges: true,
        showEvents: true,
      },
    });
  }

  /**
   * Update token count
   */
  async updateTokenCount(
    profileId: string,
    capId: string,
    tokenCount: number,
    signer: Ed25519Keypair
  ): Promise<SuiTransactionBlockResponse> {
    const txb = new TransactionBlock();
    
    txb.moveCall({
      target: `${this.packageId}::profile::update_token_count`,
      arguments: [
        txb.object(capId),
        txb.object(profileId),
        txb.pure.u64(tokenCount),
      ],
    });

    return await this.client.signAndExecuteTransactionBlock({
      transactionBlock: txb,
      signer,
      options: {
        showEffects: true,
        showObjectChanges: true,
        showEvents: true,
      },
    });
  }

  /**
   * Toggle live status
   */
  async toggleLiveStatus(
    profileId: string,
    capId: string,
    signer: Ed25519Keypair
  ): Promise<SuiTransactionBlockResponse> {
    const txb = new TransactionBlock();
    
    txb.moveCall({
      target: `${this.packageId}::profile::toggle_live_status`,
      arguments: [
        txb.object(capId),
        txb.object(profileId),
      ],
    });

    return await this.client.signAndExecuteTransactionBlock({
      transactionBlock: txb,
      signer,
      options: {
        showEffects: true,
        showObjectChanges: true,
        showEvents: true,
      },
    });
  }

  // ===== VIEW FUNCTIONS =====

  /**
   * Get profile object by ID
   */
  async getProfile(profileId: string): Promise<SuiNovaProfile | null> {
    try {
      const object = await this.client.getObject({
        id: profileId,
        options: {
          showContent: true,
          showDisplay: true,
          showType: true,
        },
      });

      if (!object.data || object.data.content?.dataType !== 'moveObject') {
        return null;
      }

      const fields = object.data.content.fields as any;
      
      // Parse links from table
      const links: SuiNovaLink[] = [];
      if (fields.links && fields.links.fields) {
        // This would need to be implemented based on the actual table structure
        // For now, we'll return an empty array
      }

      // Parse social links from table
      const socialLinks: Record<string, string> = {};
      if (fields.social_links && fields.social_links.fields) {
        // This would need to be implemented based on the actual table structure
      }

      // Parse custom fields from table
      const customFields: Record<string, string> = {};
      if (fields.custom_fields && fields.custom_fields.fields) {
        // This would need to be implemented based on the actual table structure
      }

      return {
        id: fields.id.id,
        owner: fields.owner,
        name: fields.name,
        bio: fields.bio,
        avatar_url: fields.avatar_url,
        cover_image_url: fields.cover_image_url,
        links,
        social_links: socialLinks,
        custom_fields: customFields,
        stats: {
          total_views: Number(fields.stats.fields.total_views),
          total_clicks: Number(fields.stats.fields.total_clicks),
          total_followers: Number(fields.stats.fields.total_followers),
          nft_count: Number(fields.stats.fields.nft_count),
          token_count: Number(fields.stats.fields.token_count),
          last_viewed_at: Number(fields.stats.fields.last_viewed_at),
        },
        is_verified: fields.is_verified,
        is_live: fields.is_live,
        created_at: Number(fields.created_at),
        updated_at: Number(fields.updated_at),
        version: Number(fields.version),
      };
    } catch (error) {
      console.error('Error fetching profile:', error);
      return null;
    }
  }

  /**
   * Get profiles owned by an address
   */
  async getProfilesByOwner(owner: string): Promise<SuiNovaProfile[]> {
    try {
      const objects = await this.client.getOwnedObjects({
        owner,
        filter: {
          StructType: `${this.packageId}::profile::Profile`,
        },
        options: {
          showContent: true,
          showDisplay: true,
          showType: true,
        },
      });

      const profiles: SuiNovaProfile[] = [];
      
      for (const object of objects.data) {
        if (object.data && object.data.content?.dataType === 'moveObject') {
          const profile = await this.getProfile(object.data.objectId);
          if (profile) {
            profiles.push(profile);
          }
        }
      }

      return profiles;
    } catch (error) {
      console.error('Error fetching profiles by owner:', error);
      return [];
    }
  }

  /**
   * Get profile events
   */
  async getProfileEvents(_profileId: string): Promise<any[]> {
    try {
      const events = await this.client.queryEvents({
        query: {
          MoveEventType: `${this.packageId}::profile::ProfileCreated`,
        },
        limit: 100,
      });

      return events.data;
    } catch (error) {
      console.error('Error fetching profile events:', error);
      return [];
    }
  }

  // ===== UTILITY FUNCTIONS =====

  /**
   * Validate URL
   */
  isValidUrl(url: string): boolean {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Get current timestamp
   */
  getCurrentTimestamp(): number {
    return Date.now();
  }

  /**
   * Calculate profile age in days
   */
  getProfileAgeDays(profile: SuiNovaProfile): number {
    const now = this.getCurrentTimestamp();
    return Math.floor((now - profile.created_at) / (24 * 60 * 60 * 1000));
  }

  /**
   * Check if profile is active (updated within last 30 days)
   */
  isProfileActive(profile: SuiNovaProfile): boolean {
    const now = this.getCurrentTimestamp();
    const thirtyDaysMs = 30 * 24 * 60 * 60 * 1000;
    return (now - profile.updated_at) < thirtyDaysMs;
  }

  /**
   * Get package ID
   */
  getPackageId(): string {
    return this.packageId;
  }

  /**
   * Get profile module ID
   */
  getProfileModuleId(): string {
    return this.profileModuleId;
  }
}

// Export singleton instance
export const suinovaService = new SuiNovaService(
  new SuiClient({
    url: process.env.REACT_APP_SUI_RPC_URL || 'https://fullnode.testnet.sui.io:443',
  })
);
