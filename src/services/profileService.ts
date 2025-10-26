import { SuiClient, SuiTransactionBlockResponse } from '@mysten/sui.js/client';
import { TransactionBlock } from '@mysten/sui.js/transactions';
import { getFullnodeUrl } from '@mysten/sui.js/client';

// Contract configuration
const PACKAGE_ID = import.meta.env.VITE_PACKAGE_ID || '0x746bc5cffe7a2d259b280b228520872848e99fe04b27322ed015e611fc41b4f7';
// const PROFILE_MODULE_ID = process.env.REACT_APP_PROFILE_MODULE_ID || '0x4efc137fd20593ae4843a40877509bb5cabbf948f65083b785ba88b1e9f7365d';

// Initialize Sui client
const client = new SuiClient({ url: getFullnodeUrl('testnet') });

// Types
export interface Profile {
  id: string;
  owner: string;
  name: string;
  bio: string;
  avatar_url: string;
  cover_image_url: string;
  links: Link[];
  social_links: Record<string, string>;
  custom_fields: Record<string, string>;
  stats: ProfileStats;
  is_verified: boolean;
  is_live: boolean;
  created_at: number;
  updated_at: number;
  version: number;
}

export interface Link {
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
  custom_fields?: Record<string, string>;
}

export interface UpdateProfileParams {
  profileId: string;
  name?: string;
  bio?: string;
  avatar_url?: string;
  cover_image_url?: string;
  custom_fields?: Record<string, string>;
}

export interface AddLinkParams {
  profileId: string;
  title: string;
  url: string;
  description?: string;
  icon?: string;
  color?: string;
}

export interface UpdateLinkParams {
  profileId: string;
  linkId: number;
  title?: string;
  url?: string;
  description?: string;
  icon?: string;
  color?: string;
}

export interface SetSocialLinkParams {
  profileId: string;
  platform: string;
  value: string;
}

class ProfileService {
  private packageId: string;
  private client: SuiClient;

  constructor() {
    this.packageId = PACKAGE_ID;
    this.client = client;
  }

  // ===== PROFILE CREATION =====

  async createProfile(
    params: CreateProfileParams,
    signAndExecuteTransactionBlock: (transaction: TransactionBlock) => Promise<SuiTransactionBlockResponse>
  ): Promise<{ profileId: string; transaction: SuiTransactionBlockResponse }> {
    const txb = new TransactionBlock();
    
    console.log('🔍 Creating profile with package ID:', this.packageId);
    console.log('🔍 Profile params:', params);
    
    txb.moveCall({
      target: `${this.packageId}::profile::create_profile`,
      arguments: [
        txb.pure.string(params.name),
        txb.pure.string(params.bio),
        txb.pure.string(params.avatar_url),
        txb.pure.string(params.cover_image_url),
      ],
    });

    console.log('🔍 Executing transaction...');
    const result = await signAndExecuteTransactionBlock(txb);
    console.log('🔍 Transaction result:', JSON.stringify(result, null, 2));
    
    // Extract profile ID from object changes
    console.log('🔍 Extracting profile ID...');
    const profileId = this.extractProfileId(result);
    console.log('🔍 Extracted profile ID:', profileId);
    
    return { profileId, transaction: result };
  }

  // ===== PROFILE MANAGEMENT =====

  async updateProfile(
    params: UpdateProfileParams,
    signAndExecuteTransactionBlock: (transaction: TransactionBlock) => Promise<SuiTransactionBlockResponse>
  ): Promise<SuiTransactionBlockResponse> {
    const txb = new TransactionBlock();
    
    // First get the profile to find the capability
    const profile = await this.getProfile(params.profileId);
    if (!profile) {
      throw new Error('Profile not found');
    }
    
    // Get the capability object ID (we need to find it from the owner's objects)
    const ownerObjects = await this.client.getOwnedObjects({
      owner: profile.owner,
      filter: {
        StructType: `${this.packageId}::profile::ProfileCap`
      }
    });
    
    if (ownerObjects.data.length === 0) {
      throw new Error('Profile capability not found');
    }
    
    const capId = ownerObjects.data[0].data?.objectId;
    if (!capId) {
      throw new Error('Profile capability ID not found');
    }
    
    txb.moveCall({
      target: `${this.packageId}::profile::update_profile_info`,
      arguments: [
        txb.object(capId), // ProfileCap
        txb.object(params.profileId), // Profile
        txb.pure.string(params.name || ''),
        txb.pure.string(params.bio || ''),
        txb.pure.string(params.avatar_url || ''),
        txb.pure.string(params.cover_image_url || ''),
      ],
    });

    return await signAndExecuteTransactionBlock(txb);
  }

  async getProfile(profileId: string): Promise<Profile | null> {
    try {
      const object = await this.client.getObject({
        id: profileId,
        options: {
          showContent: true,
          showDisplay: true,
        },
      });

      if (!object.data) return null;

      return this.parseProfileObject(object.data);
    } catch (error) {
      console.error('Error fetching profile:', error);
      return null;
    }
  }

  async getProfileByOwner(ownerAddress: string): Promise<Profile | null> {
    try {
      console.log('Fetching profile by owner:', ownerAddress);
      const objects = await this.client.getOwnedObjects({
        owner: ownerAddress,
        filter: {
          StructType: `${this.packageId}::profile::Profile`,
        },
        options: {
          showContent: true,
          showDisplay: true,
        },
      });

      console.log('Found objects:', objects.data.length);
      if (objects.data.length === 0) {
        console.log('No profile found for owner:', ownerAddress);
        return null;
      }

      const profileObject = objects.data[0];
      console.log('Profile object:', profileObject);
      const parsedProfile = this.parseProfileObject(profileObject.data!);
      console.log('Parsed profile:', parsedProfile);
      return parsedProfile;
    } catch (error) {
      console.error('Error fetching profile by owner:', error);
      return null;
    }
  }

  // ===== LINK MANAGEMENT =====

  async addLink(
    params: AddLinkParams,
    signAndExecuteTransactionBlock: (transaction: TransactionBlock) => Promise<SuiTransactionBlockResponse>
  ): Promise<SuiTransactionBlockResponse> {
    const txb = new TransactionBlock();
    
    console.log('Adding link with params:', params);
    
    // Get the capability object ID
    const profile = await this.getProfile(params.profileId);
    if (!profile) {
      throw new Error('Profile not found');
    }
    
    console.log('Profile found:', profile);
    console.log('Profile owner:', profile.owner);
    console.log('Looking for ProfileCap with StructType:', `${this.packageId}::profile::ProfileCap`);
    
    const ownerObjects = await this.client.getOwnedObjects({
      owner: profile.owner,
      filter: {
        StructType: `${this.packageId}::profile::ProfileCap`
      }
    });
    
    console.log('Found ProfileCap objects:', ownerObjects.data.length);
    console.log('ProfileCap objects:', ownerObjects.data);
    
    if (ownerObjects.data.length === 0) {
      throw new Error('Profile capability not found');
    }
    
    const capId = ownerObjects.data[0].data?.objectId;
    if (!capId) {
      throw new Error('Profile capability ID not found');
    }
    
    console.log('Using ProfileCap ID:', capId);
    
    txb.moveCall({
      target: `${this.packageId}::profile::add_link`,
      arguments: [
        txb.object(capId), // ProfileCap
        txb.object(params.profileId), // Profile
        txb.pure.string(params.title),
        txb.pure.string(params.url),
        txb.pure.string(params.description || ''),
        txb.pure.string(params.icon || '🌐'),
        txb.pure.string(params.color || '#D4AF37'),
      ],
    });

    console.log('Executing transaction...');
    const result = await signAndExecuteTransactionBlock(txb);
    console.log('Transaction result:', result);
    
    // Extract link ID from transaction result
    const linkId = this.extractLinkId(result);
    console.log('Extracted link ID:', linkId);
    
    return { ...result, linkId } as any;
  }

  async updateLink(
    params: UpdateLinkParams,
    signAndExecuteTransactionBlock: (transaction: TransactionBlock) => Promise<SuiTransactionBlockResponse>
  ): Promise<SuiTransactionBlockResponse> {
    const txb = new TransactionBlock();
    
    txb.moveCall({
      target: `${this.packageId}::profile::update_link`,
      arguments: [
        txb.object(params.profileId),
        txb.pure.u64(params.linkId),
        txb.pure.string(params.title || ''),
        txb.pure.string(params.url || ''),
        txb.pure.string(params.description || ''),
        txb.pure.string(params.icon || '🌐'),
        txb.pure.string(params.color || '#D4AF37'),
      ],
    });

    return await signAndExecuteTransactionBlock(txb);
  }

  async removeLink(
    profileId: string,
    linkId: number,
    signAndExecuteTransactionBlock: (transaction: TransactionBlock) => Promise<SuiTransactionBlockResponse>
  ): Promise<SuiTransactionBlockResponse> {
    const txb = new TransactionBlock();
    
    txb.moveCall({
      target: `${this.packageId}::profile::remove_link`,
      arguments: [
        txb.object(profileId),
        txb.pure.u64(linkId),
      ],
    });

    return await signAndExecuteTransactionBlock(txb);
  }

  // ===== SOCIAL LINKS =====

  async setSocialLink(
    params: SetSocialLinkParams,
    signAndExecuteTransactionBlock: (transaction: TransactionBlock) => Promise<SuiTransactionBlockResponse>
  ): Promise<SuiTransactionBlockResponse> {
    const txb = new TransactionBlock();
    
    // Get the capability object ID
    const profile = await this.getProfile(params.profileId);
    if (!profile) {
      throw new Error('Profile not found');
    }
    
    const ownerObjects = await this.client.getOwnedObjects({
      owner: profile.owner,
      filter: {
        StructType: `${this.packageId}::profile::ProfileCap`
      }
    });
    
    if (ownerObjects.data.length === 0) {
      throw new Error('Profile capability not found');
    }
    
    const capId = ownerObjects.data[0].data?.objectId;
    if (!capId) {
      throw new Error('Profile capability ID not found');
    }
    
    txb.moveCall({
      target: `${this.packageId}::profile::set_social_link`,
      arguments: [
        txb.object(capId), // ProfileCap
        txb.object(params.profileId), // Profile
        txb.pure.string(params.platform),
        txb.pure.string(params.value),
      ],
    });

    const result = await signAndExecuteTransactionBlock(txb);
    
    // Extract social link info from transaction result
    const socialLinkInfo = this.extractSocialLinkInfo(result, params.platform);
    
    return { ...result, socialLinkInfo } as any;
  }

  async removeSocialLink(
    profileId: string,
    platform: string,
    signAndExecuteTransactionBlock: (transaction: TransactionBlock) => Promise<SuiTransactionBlockResponse>
  ): Promise<SuiTransactionBlockResponse> {
    const txb = new TransactionBlock();
    
    // Get the capability object ID
    const profile = await this.getProfile(profileId);
    if (!profile) {
      throw new Error('Profile not found');
    }
    
    const ownerObjects = await this.client.getOwnedObjects({
      owner: profile.owner,
      filter: {
        StructType: `${this.packageId}::profile::ProfileCap`
      }
    });
    
    if (ownerObjects.data.length === 0) {
      throw new Error('Profile capability not found');
    }
    
    const capId = ownerObjects.data[0].data?.objectId;
    if (!capId) {
      throw new Error('Profile capability ID not found');
    }
    
    txb.moveCall({
      target: `${this.packageId}::profile::remove_social_link`,
      arguments: [
        txb.object(capId), // ProfileCap
        txb.object(profileId), // Profile
        txb.pure.string(platform),
      ],
    });

    return await signAndExecuteTransactionBlock(txb);
  }

  // ===== UTILITY FUNCTIONS =====

  private extractProfileId(result: SuiTransactionBlockResponse): string {
    console.log('Full transaction result:', JSON.stringify(result, null, 2));
    
    // Try objectChanges first
    if (result.objectChanges) {
      console.log('Object changes found:', result.objectChanges.length);
      for (const change of result.objectChanges) {
        console.log('Processing objectChange:', JSON.stringify(change, null, 2));
        
        if ('type' in change && change.type === 'created' && 'objectType' in change) {
          console.log('Found created object with type:', change.objectType);
          // Check for Profile object type
          if (change.objectType.includes('::profile::Profile') || 
              change.objectType.includes(`${this.packageId}::profile::Profile`)) {
            console.log('Found Profile object:', change.objectId);
            return change.objectId;
          }
        }
      }
    }
    
    // Try effects.created as fallback
    if (result.effects?.created) {
      console.log('Effects created found:', result.effects.created.length);
      for (const created of result.effects.created) {
        console.log('Processing created object:', JSON.stringify(created, null, 2));
        
        if ('objectType' in created && typeof created.objectType === 'string' && 
            (created.objectType.includes('::profile::Profile') || 
             created.objectType.includes(`${this.packageId}::profile::Profile`))) {
          console.log('Found Profile object in effects:', (created as any).objectId);
          return (created as any).objectId;
        }
      }
    }
    
    // Try to find any object with Profile in the type name
    if (result.objectChanges) {
      for (const change of result.objectChanges) {
        if ('objectType' in change && typeof change.objectType === 'string') {
          console.log('Checking object type:', change.objectType);
          if (change.objectType.toLowerCase().includes('profile') || 
              change.objectType.includes(this.packageId)) {
            console.log('Found object with profile in type name:', change.objectId);
            return change.objectId;
          }
        }
      }
    }
    
    // Try to find any created object (last resort)
    if (result.objectChanges) {
      for (const change of result.objectChanges) {
        if ('type' in change && change.type === 'created' && 'objectId' in change) {
          console.log('Found any created object as fallback:', change.objectId);
          return change.objectId;
        }
      }
    }
    
    console.error('No profile object found in result. Full result:', JSON.stringify(result, null, 2));
    
    // Last resort: return the first created object ID
    if (result.objectChanges) {
      for (const change of result.objectChanges) {
        if ('type' in change && change.type === 'created' && 'objectId' in change) {
          console.log('Using first created object as profile ID:', change.objectId);
          return change.objectId;
        }
      }
    }
    
    throw new Error('Profile ID not found in transaction result');
  }

  private extractLinkId(result: SuiTransactionBlockResponse): string {
    console.log('Extracting link ID from result:', JSON.stringify(result, null, 2));
    
    // Try to find link ID from events
    if (result.events) {
      for (const event of result.events) {
        console.log('Processing event:', JSON.stringify(event, null, 2));
        if (event.type.includes('::profile::LinkAdded')) {
          const eventData = event.parsedJson as any;
          if (eventData && eventData.link_id !== undefined) {
            console.log('Found link ID in event:', eventData.link_id);
            return eventData.link_id.toString();
          }
        }
      }
    }
    
    // Fallback: use current timestamp
    console.log('No link ID found in events, using timestamp fallback');
    return Date.now().toString();
  }

  private extractSocialLinkInfo(result: SuiTransactionBlockResponse, platform: string): any {
    console.log('Extracting social link info from result:', JSON.stringify(result, null, 2));
    
    // Try to find social link info from events
    if (result.events) {
      for (const event of result.events) {
        console.log('Processing social link event:', JSON.stringify(event, null, 2));
        if (event.type.includes('::profile::ProfileUpdated')) {
          const eventData = event.parsedJson as any;
          if (eventData && eventData.platform === platform) {
            console.log('Found social link info in event:', eventData);
            return {
              platform: eventData.platform,
              value: eventData.value,
              success: true
            };
          }
        }
      }
    }
    
    // Fallback: return basic info
    console.log('No social link info found in events, using fallback');
    return {
      platform,
      value: '',
      success: true
    };
  }

  private parseProfileObject(object: any): Profile {
    const fields = object.content?.fields;
    if (!fields) throw new Error('Invalid profile object');

    // DEBUG: Tüm fields'ları logla
    console.log('🔍 DEBUG: All profile fields:', JSON.stringify(fields, null, 2));
    console.log('🔍 DEBUG: Links field exists:', !!fields.links);
    console.log('🔍 DEBUG: Links field type:', typeof fields.links);
    console.log('🔍 DEBUG: Links is array:', Array.isArray(fields.links));

    // Links vector'ünden array oluştur
    let linksArray: any[] = [];
    if (fields.links) {
      console.log('🔍 DEBUG: Links field structure:', JSON.stringify(fields.links, null, 2));
      
      // Check if it's an array (vector)
      if (Array.isArray(fields.links)) {
        console.log('🔍 DEBUG: Links is a vector with', fields.links.length, 'items');
        
        linksArray = fields.links.map((link: any) => {
          console.log('🔍 DEBUG: Processing link:', JSON.stringify(link, null, 2));
          
          // Link object'inin yapısını kontrol et
          const linkData = link.fields || link;
          console.log('🔍 DEBUG: Link data:', JSON.stringify(linkData, null, 2));
          
          return {
            id: linkData?.id || 0,
            title: linkData?.title || '',
            url: linkData?.url || '',
            description: linkData?.description || '',
            icon: linkData?.icon || '🌐',
            color: linkData?.color || '#D4AF37',
            click_count: linkData?.click_count || 0
          };
        });
      } else if (typeof fields.links === 'object' && fields.links.fields) {
        // Fallback: Table yapısı (eski versiyon)
        const tableSize = fields.links.fields?.size;
        console.log('🔍 DEBUG: Table size:', tableSize);
        
        if (tableSize && parseInt(tableSize) > 0 && fields.links.fields.contents) {
          const contents = fields.links.fields.contents;
          const contentValues = Object.values(contents);
          
          linksArray = contentValues.map((link: any) => {
            const linkData = link.fields || link;
            return {
              id: linkData?.id || 0,
              title: linkData?.title || '',
              url: linkData?.url || '',
              description: linkData?.description || '',
              icon: linkData?.icon || '🌐',
              color: linkData?.color || '#D4AF37',
              click_count: linkData?.click_count || 0
            };
          });
        }
      }
    }

    // DEBUG: Final links array
    console.log('🔍 DEBUG: Final links array:', JSON.stringify(linksArray, null, 2));

    // Social links table'ından object oluştur
    let socialLinksObject = {};
    if (fields.social_links && typeof fields.social_links === 'object') {
      if (fields.social_links.fields && fields.social_links.fields.contents) {
        socialLinksObject = Object.fromEntries(
          Object.entries(fields.social_links.fields.contents).map(([key, value]: [string, any]) => [
            key,
            value.fields?.value || ''
          ])
        );
      }
    }

    // Custom fields table'ından object oluştur
    let customFieldsObject = {};
    if (fields.custom_fields && typeof fields.custom_fields === 'object') {
      if (fields.custom_fields.fields && fields.custom_fields.fields.contents) {
        customFieldsObject = Object.fromEntries(
          Object.entries(fields.custom_fields.fields.contents).map(([key, value]: [string, any]) => [
            key,
            value.fields?.value || ''
          ])
        );
      }
    }

    console.log('Returning profile with links:', linksArray);
    
    return {
      id: object.objectId,
      owner: fields.owner,
      name: fields.name,
      bio: fields.bio,
      avatar_url: fields.avatar_url,
      cover_image_url: fields.cover_image_url,
      links: linksArray,
      social_links: socialLinksObject,
      custom_fields: customFieldsObject,
      stats: fields.stats && typeof fields.stats === 'object' ? {
        total_views: fields.stats.total_views || 0,
        total_clicks: fields.stats.total_clicks || 0,
        total_followers: fields.stats.total_followers || 0,
        nft_count: fields.stats.nft_count || 0,
        token_count: fields.stats.token_count || 0,
        last_viewed_at: fields.stats.last_viewed_at || 0,
      } : {
        total_views: 0,
        total_clicks: 0,
        total_followers: 0,
        nft_count: 0,
        token_count: 0,
        last_viewed_at: 0,
      },
      is_verified: fields.is_verified || false,
      is_live: fields.is_live || false,
      created_at: fields.created_at || 0,
      updated_at: fields.updated_at || 0,
      version: fields.version || 1,
    };
  }
}

// Export singleton instance
export const profileService = new ProfileService();
export default profileService;
