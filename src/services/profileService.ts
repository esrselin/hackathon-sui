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
  xp: number;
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

  // Public getter for client (safer than exposing it directly)
  getClient(): SuiClient {
    return this.client;
  }

  // ===== PROFILE CREATION =====

  async createProfile(
    params: CreateProfileParams,
    signAndExecuteTransactionBlock: (transaction: TransactionBlock) => Promise<SuiTransactionBlockResponse>,
    userAddress: string
  ): Promise<{ profileId: string; transaction: SuiTransactionBlockResponse }> {
    const txb = new TransactionBlock();
    
    console.log('🔍 Creating profile with package ID:', this.packageId);
    console.log('🔍 Profile params:', params);
    console.log('🔍 User address:', userAddress);
    
    // Normalize string parameters
    const normalizedParams = {
      name: (params.name || '').trim() || 'Anonymous',
      bio: (params.bio || '').trim() || '-',
      avatar_url: (params.avatar_url || '').trim() || '-',
      cover_image_url: (params.cover_image_url || '').trim() || '-'
    };
    
    console.log('🔍 Normalized params:', normalizedParams);
    
    txb.moveCall({
      target: `${this.packageId}::profile::create_profile`,
      arguments: [
        txb.pure.string(normalizedParams.name),
        txb.pure.string(normalizedParams.bio),
        txb.pure.string(normalizedParams.avatar_url),
        txb.pure.string(normalizedParams.cover_image_url),
      ],
    });

    console.log('🔍 Executing transaction...');
    const result = await signAndExecuteTransactionBlock(txb);
    console.log('🔍 Transaction result:', JSON.stringify(result, null, 2));
    
    // Try to extract profile ID from transaction result
    console.log('🔍 Extracting profile ID from transaction...');
    try {
      const profileId = this.extractProfileId(result);
      console.log('🔍 ✅ Extracted profile ID from transaction:', profileId);
      return { profileId, transaction: result };
    } catch (error) {
      console.log('🔍 ⚠️ Could not extract from transaction, fetching user profiles...');
      
      // Fallback: Fetch user's profile objects
      await new Promise(resolve => setTimeout(resolve, 2000)); // Wait 2 seconds for blockchain to update
      
      const profiles = await this.client.getOwnedObjects({
        owner: userAddress,
        filter: {
          StructType: `${this.packageId}::profile::Profile`,
        },
        options: {
          showContent: true,
        },
      });
      
      console.log('🔍 Found profiles:', profiles.data.length);
      
      if (profiles.data.length === 0) {
        throw new Error('Profile created but could not be found. Please refresh the page and check your profiles.');
      }
      
      // Get the most recent profile (last in array)
      const latestProfile = profiles.data[profiles.data.length - 1];
      const profileId = latestProfile.data?.objectId;
      
      if (!profileId) {
        throw new Error('Profile ID not found in user objects.');
      }
      
      console.log('🔍 ✅ Found profile from user objects:', profileId);
      return { profileId, transaction: result };
    }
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
    
    // Normalize string parameters
    const normalizedParams = {
      name: (params.name || '').trim() || 'Anonymous',
      bio: (params.bio || '').trim() || '-',
      avatar_url: (params.avatar_url || '').trim() || '-',
      cover_image_url: (params.cover_image_url || '').trim() || '-'
    };
    
    txb.moveCall({
      target: `${this.packageId}::profile::update_profile_info`,
      arguments: [
        txb.object(capId), // ProfileCap
        txb.object(params.profileId), // Profile
        txb.pure.string(normalizedParams.name),
        txb.pure.string(normalizedParams.bio),
        txb.pure.string(normalizedParams.avatar_url),
        txb.pure.string(normalizedParams.cover_image_url),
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

      // Parse profile
      const profile = this.parseProfileObject(object.data);
      
      // Extract Table ID from links field
      const fields = (object.data as any).content?.fields;
      const linksTableId = fields?.links?.fields?.id?.id;
      console.log('🔍 Extracted links table ID:', linksTableId);
      
      // Fetch dynamic fields (links, social_links, custom_fields)
      profile.links = await this.fetchLinks(profileId, linksTableId);
      
      return profile;
    } catch (error) {
      console.error('Error fetching profile:', error);
      return null;
    }
  }
  
  private async fetchLinks(profileId: string, linksTableId?: string): Promise<any[]> {
    try {
      console.log('🔍 Fetching links for profile:', profileId);
      console.log('🔍 Links table ID:', linksTableId);
      
      if (!linksTableId) {
        console.log('🔍 No links table ID provided');
        return [];
      }
      
      // Get dynamic fields from the Table object itself
      const dynamicFields = await this.client.getDynamicFields({
        parentId: linksTableId,
      });
      
      console.log('🔍 Dynamic fields found:', dynamicFields.data.length);
      console.log('🔍 Dynamic fields raw:', JSON.stringify(dynamicFields.data, null, 2));
      
      const links: any[] = [];
      
      // Fetch each link from dynamic fields
      for (const field of dynamicFields.data) {
        console.log('🔍 Processing dynamic field:', JSON.stringify(field, null, 2));
        
        try {
          const fieldObject = await this.client.getDynamicFieldObject({
            parentId: linksTableId,
            name: field.name,
          });
          
          console.log('🔍 Field object raw:', JSON.stringify(fieldObject, null, 2));
          
          const fieldData = (fieldObject.data as any)?.content?.fields;
          if (fieldData) {
            // The value is the Link struct - in Sui, table values are stored in the 'value' field
            const linkData = fieldData.value?.fields || fieldData.value || fieldData;
            console.log('🔍 Link data extracted:', linkData);
            
            // Make sure we're parsing all fields correctly
            const link = {
              id: typeof linkData.id === 'string' ? parseInt(linkData.id) : (linkData.id || 0),
              title: linkData.title || '',
              url: linkData.url || '',
              description: linkData.description || '',
              icon: linkData.icon || '🌐',
              color: linkData.color || '#D4AF37',
              click_count: typeof linkData.click_count === 'string' ? parseInt(linkData.click_count) : (linkData.click_count || 0),
              created_at: typeof linkData.created_at === 'string' ? parseInt(linkData.created_at) : (linkData.created_at || 0)
            };
            
            console.log('🔍 Parsed link:', link);
            links.push(link);
          }
        } catch (error) {
          console.error('🔍 Error fetching dynamic field:', error);
          console.error('🔍 Error details:', error);
        }
      }
      
      console.log('🔍 Final fetched links:', links);
      console.log('🔍 Total links count:', links.length);
      return links;
    } catch (error) {
      console.error('🔍 Error fetching links:', error);
      return [];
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
      
      // Extract Table ID from links field
      const fields = (profileObject.data as any)?.content?.fields;
      const linksTableId = fields?.links?.fields?.id?.id;
      console.log('🔍 Extracted links table ID:', linksTableId);
      
      // Fetch dynamic fields (links)
      parsedProfile.links = await this.fetchLinks(parsedProfile.id, linksTableId);
      
      console.log('Parsed profile with links:', parsedProfile);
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
    
    // Normalize all string parameters to ensure no empty values
    const normalizedParams = {
      ...params,
      title: (params.title || '').trim() || 'Untitled',
      url: (params.url || '').trim() || 'https://example.com',
      description: (params.description || '').trim() || '-',
      icon: (params.icon || '').trim() || '🌐',
      color: (params.color || '').trim() || '#D4AF37'
    };
    
    console.log('Adding link with normalized params:', normalizedParams);
    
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
        txb.pure.string(normalizedParams.title),
        txb.pure.string(normalizedParams.url),
        txb.pure.string(normalizedParams.description),
        txb.pure.string(normalizedParams.icon),
        txb.pure.string(normalizedParams.color),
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
    
    // Normalize all string parameters
    const normalizedParams = {
      ...params,
      title: (params.title || '').trim() || 'Untitled',
      url: (params.url || '').trim() || 'https://example.com',
      description: (params.description || '').trim() || '-',
      icon: (params.icon || '').trim() || '🌐',
      color: (params.color || '').trim() || '#D4AF37'
    };
    
    txb.moveCall({
      target: `${this.packageId}::profile::update_link`,
      arguments: [
        txb.object(params.profileId),
        txb.pure.u64(params.linkId),
        txb.pure.string(normalizedParams.title),
        txb.pure.string(normalizedParams.url),
        txb.pure.string(normalizedParams.description),
        txb.pure.string(normalizedParams.icon),
        txb.pure.string(normalizedParams.color),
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
    
    // Get the capability object ID (same as addLink)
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
      target: `${this.packageId}::profile::remove_link`,
      arguments: [
        txb.object(capId), // ProfileCap (eklendi!)
        txb.object(profileId), // Profile
        txb.pure.u64(linkId), // link_id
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
    console.log('🔍 === EXTRACTING PROFILE ID ===');
    console.log('🔍 Full transaction result:', JSON.stringify(result, null, 2));
    
    // Try objectChanges first - but exclude ProfileCap
    if (result.objectChanges && result.objectChanges.length > 0) {
      console.log('🔍 Object changes found:', result.objectChanges.length);
      
      // First, list all created objects
      const createdObjects = result.objectChanges.filter(
        (change: any) => change.type === 'created'
      );
      console.log('🔍 Created objects from objectChanges:', createdObjects.length);
      createdObjects.forEach((obj: any, index: number) => {
        console.log(`🔍 Created object ${index}:`, {
          objectId: obj.objectId,
          objectType: obj.objectType,
          owner: obj.owner
        });
      });
      
      for (const change of result.objectChanges) {
        if ('type' in change && change.type === 'created' && 'objectType' in change) {
          const objectType = change.objectType as string;
          const objectId = (change as any).objectId;
          
          console.log(`🔍 Checking object: ${objectId}`);
          console.log(`🔍 Object type: ${objectType}`);
          
          // EXCLUDE ProfileCap - we only want Profile
          if (objectType.includes('ProfileCap')) {
            console.log('🔍 ❌ Skipping ProfileCap object');
            continue;
          }
          
          // Check for Profile object type (but not ProfileCap)
          // Use exact match or endsWith to ensure it's Profile struct
          if (objectType.endsWith('::profile::Profile') || 
              (objectType.includes('::profile::Profile') && !objectType.includes('Cap'))) {
            console.log('🔍 ✅ Found Profile object:', objectId);
            return objectId;
          }
        }
      }
      
      console.log('🔍 ⚠️ No Profile object found in objectChanges');
    } else {
      console.log('🔍 ⚠️ No objectChanges in result');
    }
    
    // Try effects.created as fallback - but exclude ProfileCap
    if (result.effects?.created && result.effects.created.length > 0) {
      console.log('🔍 Trying effects.created as fallback');
      console.log('🔍 Effects created found:', result.effects.created.length);
      
      for (const created of result.effects.created) {
        console.log('🔍 Processing created object from effects:', JSON.stringify(created, null, 2));
        
        // Get object ID from reference
        const ref = (created as any).reference || created;
        const objectId = ref.objectId;
        
        console.log(`🔍 Found created object ID: ${objectId}`);
        
        // Try to get object details to check type
        try {
          console.log('🔍 Fetching object details for:', objectId);
          // We'll need to fetch the object to get its type
          // For now, return the first non-Cap object
          // This is a heuristic but should work
          const objectIdStr = String(objectId);
          console.log('🔍 Assuming this is Profile object (first created):', objectIdStr);
          
          // Return the second created object (first is usually ProfileCap, second is Profile)
          const allCreated = result.effects.created;
          if (allCreated.length >= 2) {
            const secondObject = allCreated[1];
            const secondRef = (secondObject as any).reference || secondObject;
            const secondId = secondRef.objectId;
            console.log('🔍 ✅ Returning second created object (likely Profile):', secondId);
            return String(secondId);
          } else if (allCreated.length === 1) {
            console.log('🔍 ✅ Only one object created, returning it:', objectIdStr);
            return objectIdStr;
          }
        } catch (error) {
          console.error('🔍 Error checking object:', error);
        }
      }
    } else {
      console.log('🔍 ⚠️ No effects.created in result');
    }
    
    console.error('🔍 ❌ ERROR: No profile object found in result');
    console.error('🔍 Result keys:', Object.keys(result));
    console.error('🔍 Effects keys:', result.effects ? Object.keys(result.effects) : 'no effects');
    throw new Error('Profile ID not found in transaction result. The transaction succeeded but the Profile object could not be located. Please check the console logs and transaction on Sui Explorer.');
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
      xp: parseInt(fields.xp || '0'),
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
