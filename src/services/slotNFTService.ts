/**
 * Slot NFT Service
 * 
 * Manages SlotNFT operations:
 * - Check if user owns SlotNFT
 * - Mint new SlotNFT
 * - Get link limit based on NFT ownership
 */

import { SuiClient } from '@mysten/sui.js/client';
import { TransactionBlock } from '@mysten/sui.js/transactions';
import { getFullnodeUrl } from '@mysten/sui.js/client';

const PACKAGE_ID = import.meta.env.VITE_PACKAGE_ID || '0x746bc5cffe7a2d259b280b228520872848e99fe04b27322ed015e611fc41b4f7';
const client = new SuiClient({ url: getFullnodeUrl('testnet') });

// Constants
const BASE_FREE_LINKS = 2; // All users start with 2 free links
const LINKS_PER_NFT = 1; // Each SlotNFT adds 1 extra link slot
const MAX_TOTAL_LINKS = 20; // Hard cap to prevent abuse

// Development mode - set to true to force free plan mode for testing
const FORCE_FREE_PLAN_MODE = false; // Set to true to test without NFT

export interface SlotNFT {
  id: string;
  owner: string;
  minted_at: number;
  slot_number: number;
}

/**
 * Check if a user owns any SlotNFT
 * @param userAddress User's Sui address
 * @returns true if user owns at least one SlotNFT
 */
export async function hasSlotNFT(userAddress: string): Promise<boolean> {
  // Force free plan mode for testing
  if (FORCE_FREE_PLAN_MODE) {
    console.log('⚠️ FORCE_FREE_PLAN_MODE enabled - returning false (no NFT)');
    return false;
  }

  try {
    console.log('🔍 Checking SlotNFT ownership for:', userAddress);
    console.log('🔍 Looking for StructType:', `${PACKAGE_ID}::profile::SlotNFT`);
    
    const objects = await client.getOwnedObjects({
      owner: userAddress,
      filter: {
        StructType: `${PACKAGE_ID}::profile::SlotNFT`,
      },
      options: {
        showContent: true,
        showType: true,
      },
    });

    console.log(`🔍 Raw objects response:`, objects);
    console.log(`🔍 Objects found count:`, objects.data.length);
    
    // Filter to ensure they are actually SlotNFT (not some other object)
    const validNFTs = objects.data.filter((obj: any) => {
      const objectType = obj.data?.type || obj.data?.content?.type;
      console.log('🔍 Object type:', objectType);
      return objectType && objectType.includes('::profile::SlotNFT');
    });

    const hasNFT = validNFTs.length > 0;
    console.log(`✅ SlotNFT Check Result: ${hasNFT ? 'HAS NFT' : 'NO NFT'}`);
    console.log(`✅ Valid NFT Count:`, validNFTs.length);
    console.log(`✅ Valid Objects:`, validNFTs);
    
    return hasNFT;
  } catch (error) {
    console.error('❌ Error checking SlotNFT ownership:', error);
    console.error('❌ This is expected if contract is not deployed yet');
    // Return false on error - user does NOT have NFT
    return false;
  }
}

/**
 * Get user's SlotNFTs
 * @param userAddress User's Sui address
 * @returns Array of SlotNFTs owned by the user
 */
export async function getUserSlotNFTs(userAddress: string): Promise<SlotNFT[]> {
  // Force free plan mode for testing
  if (FORCE_FREE_PLAN_MODE) {
    console.log('⚠️ FORCE_FREE_PLAN_MODE enabled - returning empty NFT array');
    return [];
  }

  try {
    console.log('🔍 Fetching SlotNFTs for:', userAddress);
    
    const objects = await client.getOwnedObjects({
      owner: userAddress,
      filter: {
        StructType: `${PACKAGE_ID}::profile::SlotNFT`,
      },
      options: {
        showContent: true,
      },
    });

    const nfts: SlotNFT[] = objects.data.map((obj: any) => {
      const fields = obj.data?.content?.fields;
      return {
        id: obj.data?.objectId || '',
        owner: fields?.owner || '',
        minted_at: parseInt(fields?.minted_at || '0'),
        slot_number: parseInt(fields?.slot_number || '1'),
      };
    });

    console.log('✅ Found SlotNFTs:', nfts.length);
    return nfts;
  } catch (error) {
    console.error('❌ Error fetching SlotNFTs:', error);
    return [];
  }
}

/**
 * Get link limit for a user
 * @param userAddress User's Sui address
 * @returns Maximum number of links the user can add
 */
export async function getLinkLimit(userAddress: string): Promise<number> {
  // Get user's SlotNFTs
  const nfts = await getUserSlotNFTs(userAddress);
  const nftCount = nfts.length;
  
  // Calculate limit: BASE_FREE_LINKS + (NFT count × LINKS_PER_NFT)
  const calculatedLimit = BASE_FREE_LINKS + (nftCount * LINKS_PER_NFT);
  
  // Apply max cap
  const finalLimit = Math.min(calculatedLimit, MAX_TOTAL_LINKS);
  
  console.log(`📊 Link limit calculation:
    - Base free links: ${BASE_FREE_LINKS}
    - SlotNFT count: ${nftCount}
    - Links per NFT: ${LINKS_PER_NFT}
    - Calculated limit: ${calculatedLimit}
    - Final limit (capped): ${finalLimit}
  `);
  
  return finalLimit;
}

/**
 * Check if user can add more links
 * @param userAddress User's Sui address
 * @param currentLinkCount Current number of links
 * @returns true if user can add more links
 */
export async function canAddLink(userAddress: string, currentLinkCount: number): Promise<boolean> {
  const limit = await getLinkLimit(userAddress);
  return currentLinkCount < limit;
}

/**
 * Get remaining link slots
 * @param userAddress User's Sui address
 * @param currentLinkCount Current number of links
 * @returns Number of remaining link slots
 */
export async function getRemainingSlots(userAddress: string, currentLinkCount: number): Promise<number> {
  const limit = await getLinkLimit(userAddress);
  return Math.max(0, limit - currentLinkCount);
}

/**
 * Mint a new SlotNFT for the user
 * @param signAndExecuteTransaction Function to sign and execute transaction
 * @returns Transaction result
 */
export async function mintSlotNFT(
  signAndExecuteTransaction: (transaction: any) => Promise<any>
): Promise<any> {
  try {
    console.log('🎨 Minting SlotNFT...');
    
    const txb = new TransactionBlock();
    
    txb.moveCall({
      target: `${PACKAGE_ID}::profile::mint_slot_nft`,
      arguments: [],
    });

    console.log('📝 Executing mint transaction...');
    const result = await signAndExecuteTransaction(txb);
    
    console.log('✅ SlotNFT minted successfully:', result);
    return result;
  } catch (error) {
    console.error('❌ Error minting SlotNFT:', error);
    throw error;
  }
}

/**
 * Get user's NFT status for UI display
 * @param userAddress User's Sui address
 * @param currentLinkCount Current number of links
 * @returns Status object for UI
 */
export async function getNFTStatus(userAddress: string, currentLinkCount: number) {
  const nfts = await getUserSlotNFTs(userAddress);
  const nftCount = nfts.length;
  const limit = await getLinkLimit(userAddress);
  const remaining = await getRemainingSlots(userAddress, currentLinkCount);
  const canAdd = await canAddLink(userAddress, currentLinkCount);

  return {
    hasNFT: nftCount > 0,
    nftCount,
    limit,
    currentCount: currentLinkCount,
    remaining,
    canAdd,
    message: nftCount > 0
      ? `✨ ${nftCount} SlotNFT${nftCount > 1 ? 's' : ''}: ${currentLinkCount}/${limit} links used`
      : `🆓 Free Plan: ${remaining} of ${limit} links remaining`
  };
}

export default {
  hasSlotNFT,
  getUserSlotNFTs,
  getLinkLimit,
  canAddLink,
  getRemainingSlots,
  mintSlotNFT,
  getNFTStatus,
  BASE_FREE_LINKS,
  LINKS_PER_NFT,
  MAX_TOTAL_LINKS,
};

