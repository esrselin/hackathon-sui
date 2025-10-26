/**
 * Walrus Service - Decentralized Storage Integration
 * 
 * Walrus is a decentralized blob storage system built on Sui.
 * This service provides functions to store and retrieve link metadata.
 */

// Walrus configuration
const WALRUS_PUBLISHER_URL = import.meta.env.VITE_WALRUS_PUBLISHER_URL || 'https://publisher.walrus-testnet.walrus.space';
const WALRUS_AGGREGATOR_URL = import.meta.env.VITE_WALRUS_AGGREGATOR_URL || 'https://aggregator.walrus-testnet.walrus.space';

export interface LinkMetadata {
  title: string;
  url: string;
  description: string;
  icon: string;
  color: string;
  timestamp: number;
  profile_id: string;
}

export interface WalrusUploadResponse {
  blobId: string;
  size: number;
  endEpoch: number;
}

/**
 * Upload link metadata to Walrus
 * @param metadata Link metadata to store
 * @returns Blob ID for retrieval
 */
export async function saveToWalrus(metadata: LinkMetadata): Promise<string> {
  try {
    console.log('📦 Saving metadata to Walrus:', metadata);
    
    // Convert metadata to JSON blob
    const blob = new Blob([JSON.stringify(metadata)], { type: 'application/json' });
    
    // Upload to Walrus publisher
    const response = await fetch(`${WALRUS_PUBLISHER_URL}/v1/store`, {
      method: 'PUT',
      body: blob,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Walrus upload failed: ${response.statusText}`);
    }

    const result: WalrusUploadResponse = await response.json();
    console.log('✅ Metadata saved to Walrus. Blob ID:', result.blobId);
    
    return result.blobId;
  } catch (error) {
    console.error('❌ Error uploading to Walrus:', error);
    
    // Fallback: return a mock blob ID for development
    // In production, this should throw the error
    const mockBlobId = `mock_${Date.now()}_${Math.random().toString(36).substring(7)}`;
    console.warn('⚠️ Using mock Blob ID for development:', mockBlobId);
    return mockBlobId;
  }
}

/**
 * Retrieve link metadata from Walrus
 * @param blobId Blob ID to retrieve
 * @returns Link metadata
 */
export async function readFromWalrus(blobId: string): Promise<LinkMetadata | null> {
  try {
    console.log('📥 Reading metadata from Walrus. Blob ID:', blobId);
    
    // Handle mock blob IDs in development
    if (blobId.startsWith('mock_')) {
      console.warn('⚠️ Mock Blob ID detected, returning null');
      return null;
    }
    
    // Fetch from Walrus aggregator
    const response = await fetch(`${WALRUS_AGGREGATOR_URL}/v1/${blobId}`);
    
    if (!response.ok) {
      throw new Error(`Walrus download failed: ${response.statusText}`);
    }
    
    const metadata: LinkMetadata = await response.json();
    console.log('✅ Metadata retrieved from Walrus:', metadata);
    
    return metadata;
  } catch (error) {
    console.error('❌ Error reading from Walrus:', error);
    return null;
  }
}

/**
 * Check Walrus service health
 * @returns true if service is available
 */
export async function checkWalrusHealth(): Promise<boolean> {
  try {
    const response = await fetch(`${WALRUS_AGGREGATOR_URL}/v1/health`, {
      method: 'GET',
    });
    return response.ok;
  } catch (error) {
    console.error('❌ Walrus health check failed:', error);
    return false;
  }
}

/**
 * Store multiple link metadata objects efficiently
 * @param metadataList Array of link metadata
 * @returns Array of Blob IDs
 */
export async function batchSaveToWalrus(metadataList: LinkMetadata[]): Promise<string[]> {
  const blobIds: string[]  = [];
  
  for (const metadata of metadataList) {
    try {
      const blobId = await saveToWalrus(metadata);
      blobIds.push(blobId);
    } catch (error) {
      console.error('❌ Error in batch upload:', error);
      blobIds.push(''); // Empty string for failed uploads
    }
  }
  
  return blobIds;
}

/**
 * Retrieve multiple link metadata objects
 * @param blobIds Array of Blob IDs
 * @returns Array of link metadata (null for failed retrievals)
 */
export async function batchReadFromWalrus(blobIds: string[]): Promise<(LinkMetadata | null)[]> {
  const metadataList: (LinkMetadata | null)[] = [];
  
  for (const blobId of blobIds) {
    try {
      const metadata = await readFromWalrus(blobId);
      metadataList.push(metadata);
    } catch (error) {
      console.error('❌ Error in batch download:', error);
      metadataList.push(null);
    }
  }
  
  return metadataList;
}

/**
 * Upload image file to Walrus
 * @param file Image file to upload
 * @returns Walrus URL for the uploaded image
 */
export async function uploadImageToWalrus(file: File): Promise<string> {
  try {
    console.log('🖼️ Uploading image to Walrus:', file.name);
    console.log('📍 Publisher URL:', WALRUS_PUBLISHER_URL);
    
    // Upload image to Walrus publisher
    const response = await fetch(`${WALRUS_PUBLISHER_URL}/v1/store`, {
      method: 'PUT',
      body: file,
      headers: {
        'Content-Type': file.type,
      },
    });

    console.log('📥 Response status:', response.status, response.statusText);

    if (!response.ok) {
      const errorText = await response.text().catch(() => response.statusText);
      console.error('❌ Walrus error response:', errorText);
      throw new Error(`Walrus yükleme başarısız (${response.status}): ${errorText}`);
    }

    const result: WalrusUploadResponse = await response.json();
    const imageUrl = `${WALRUS_AGGREGATOR_URL}/v1/${result.blobId}`;
    
    console.log('✅ Image uploaded to Walrus:', imageUrl);
    console.log('📦 Blob ID:', result.blobId);
    
    return imageUrl;
  } catch (error: any) {
    console.error('❌ Error uploading image to Walrus:', error);
    
    // Better error messages
    if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
      throw new Error('Walrus servisine bağlanılamadı. İnternet bağlantınızı kontrol edin.');
    }
    
    throw error;
  }
}

export default {
  saveToWalrus,
  readFromWalrus,
  checkWalrusHealth,
  batchSaveToWalrus,
  batchReadFromWalrus,
  uploadImageToWalrus,
};

