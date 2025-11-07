import { useState } from 'react';
import { uploadToCloudinary } from '@/utils/cloudinary';

interface UseCloudinaryUploadResult {
  uploading: boolean;
  imageUrl: string | null;
  error: Error | null;
  upload: (file: File, folder?: string) => Promise<string | null>;
}

/**
 * Custom hook for uploading images to Cloudinary
 */
export const useCloudinaryUpload = (): UseCloudinaryUploadResult => {
  const [uploading, setUploading] = useState<boolean>(false);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [error, setError] = useState<Error | null>(null);

  const upload = async (file: File, folder?: string): Promise<string | null> => {
    setUploading(true);
    setError(null);
    
    try {
      // Log file details to help with debugging
      // console.log(`Uploading file: ${file.name}, size: ${(file.size / (1024 * 1024)).toFixed(2)} MB, type: ${file.type}`);
      
      const url = await uploadToCloudinary(file, folder);
      setImageUrl(url);
      return url;
    } catch (err) {
      console.error("Cloudinary upload error:", err);
      
      // Check if it's a network error (could be due to large file)
      if (err.message && err.message.includes('network')) {
        console.error("Network error during upload - likely due to file size or connection issues");
      }
      
      // Check for server response
      if (err.response) {
        console.error("Server response:", err.response.status, err.response.data);
      }
      
      setError(err as Error);
      return null;
    } finally {
      setUploading(false);
    }
  };

  return {
    uploading,
    imageUrl,
    error,
    upload
  };
};