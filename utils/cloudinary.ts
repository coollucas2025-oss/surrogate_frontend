import { api } from './api';
import { apiClient } from './api';

/**
 * Uploads an image to Cloudinary via the backend
 * @param file - The file object to upload
 * @param folder - Optional folder name in Cloudinary
 * @returns Promise with the Cloudinary response containing the URL
 */
export const uploadToCloudinary = async (file: File, folder?: string): Promise<string> => {
  try {
    // Log file details before upload
    // console.log(`Preparing to upload: ${file.name}, size: ${(file.size / (1024 * 1024)).toFixed(2)} MB, type: ${file.type}`);
    
    const formData = new FormData();
    formData.append('file', file);

    if (folder) {
      formData.append('folder', folder);
    }

    // Configure axios for large file uploads
    const uploadConfig = {
      timeout: 60000, // 60 seconds timeout for large files
      onUploadProgress: (progressEvent) => {
        const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        // console.log(`Upload progress: ${percentCompleted}%`);
      }
    };

    // Use direct formDataClient post for more control over the request
    const response = await apiClient.uploadFormData("/users/me/photo", formData);

    // Return the cloudinary URL
    // console.log("Upload successful, received URL from server");
    return response.data.filePath;
  } catch (error) {
    console.error('Error uploading to Cloudinary:', error);
    
    // Add more specific error information
    if (error.response) {
      console.error(`Server responded with status: ${error.response.status}`);
      console.error('Response data:', error.response.data);
    } else if (error.request) {
      console.error('No response received from server');
    } else {
      console.error('Error setting up request:', error.message);
    }
    
    // Check for timeout
    if (error.code === 'ECONNABORTED') {
      throw new Error('Upload timed out. Please try a smaller file or check your connection.');
    }
    
    throw error;
  }
};