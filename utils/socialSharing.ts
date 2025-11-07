// Social sharing image optimization utilities

const SITE_URL = process.env.NEXT_PUBLIC_API_URL || 'https://findsurrogate.com';
const DEFAULT_SOCIAL_IMAGE = `${SITE_URL}/images/social-banner.jpg`;

// Social media image requirements
export const SOCIAL_IMAGE_REQUIREMENTS = {
  facebook: {
    width: 1200,
    height: 630,
    minWidth: 600,
    minHeight: 315,
  },
  twitter: {
    width: 1200,
    height: 675, // 16:9 ratio for summary_large_image
    minWidth: 600,
    minHeight: 337,
  },
  linkedin: {
    width: 1200,
    height: 627,
    minWidth: 600,
    minHeight: 314,
  },
  whatsapp: {
    width: 1200,
    height: 630,
    minWidth: 300,
    minHeight: 157,
  },
};

// Default image dimensions for social sharing (Facebook recommended)
export const DEFAULT_SOCIAL_DIMENSIONS = {
  width: 1200,
  height: 630,
};

/**
 * Get absolute URL for an image
 * @param imageUrl - Relative or absolute image URL
 * @returns Absolute URL
 */
export function getAbsoluteImageUrl(imageUrl: string | null | undefined): string {
  if (!imageUrl) return DEFAULT_SOCIAL_IMAGE;
  
  // If already absolute URL, return as is
  if (imageUrl.startsWith('http')) return imageUrl;
  
  // Convert relative URL to absolute
  return `${SITE_URL}${imageUrl.startsWith('/') ? '' : '/'}${imageUrl}`;
}

/**
 * Generate optimized image URL for social sharing
 * This could be extended to use an image optimization service
 * @param imageUrl - Original image URL
 * @param platform - Social media platform
 * @returns Optimized image URL
 */
export function getOptimizedSocialImageUrl(
  imageUrl: string | null | undefined, 
  platform: 'facebook' | 'twitter' | 'linkedin' | 'whatsapp' = 'facebook'
): string {
  const absoluteUrl = getAbsoluteImageUrl(imageUrl);
  
  // If using default image, return as is
  if (absoluteUrl === DEFAULT_SOCIAL_IMAGE) {
    return absoluteUrl;
  }
  
  // TODO: Integrate with image optimization service (e.g., Cloudinary, ImageKit, or Next.js Image Optimization)
  // For now, return the absolute URL
  // Example with Cloudinary:
  // return `https://res.cloudinary.com/your-cloud/image/fetch/w_1200,h_630,c_fill,f_auto/${encodeURIComponent(absoluteUrl)}`;
  
  return absoluteUrl;
}

/**
 * Validate if image meets social media requirements
 * @param imageUrl - Image URL to validate
 * @param platform - Social media platform
 * @returns Validation result
 */
export function validateSocialImage(
  imageUrl: string | null | undefined,
  platform: keyof typeof SOCIAL_IMAGE_REQUIREMENTS = 'facebook'
): {
  isValid: boolean;
  requirements: typeof SOCIAL_IMAGE_REQUIREMENTS[typeof platform];
  issues: string[];
} {
  const requirements = SOCIAL_IMAGE_REQUIREMENTS[platform];
  const issues: string[] = [];
  
  if (!imageUrl) {
    issues.push('No image provided');
    return {
      isValid: issues.length === 0,
      requirements,
      issues,
    };
  }
  
  // TODO: Add actual image dimension validation
  // This would require fetching the image and checking its dimensions
  // For now, we assume all provided images are valid
  
  return {
    isValid: issues.length === 0,
    requirements,
    issues,
  };
}

/**
 * Generate fallback image URL for profiles without images
 * @param profileType - Type of profile (parent, surrogate, agency)
 * @param profileName - Name of the profile
 * @returns Fallback image URL
 */
export function generateFallbackImageUrl(
  profileType: 'parent' | 'surrogate' | 'agency',
  profileName: string
): string {
  // For now, return the default social image
  // TODO: Generate dynamic images with profile information using a service like:
  // - Canvas API
  // - Image generation service
  // - Pre-designed templates
  
  return DEFAULT_SOCIAL_IMAGE;
}

/**
 * Get social sharing image configuration for Next.js Image component
 * @param imageUrl - Image URL
 * @param alt - Alt text for the image
 * @returns Image configuration object
 */
export function getSocialImageConfig(imageUrl: string | null | undefined, alt: string) {
  return {
    src: getAbsoluteImageUrl(imageUrl),
    alt,
    width: DEFAULT_SOCIAL_DIMENSIONS.width,
    height: DEFAULT_SOCIAL_DIMENSIONS.height,
    priority: true, // Important for social sharing
  };
}

/**
 * Generate Open Graph image object for metadata
 * @param imageUrl - Image URL
 * @param alt - Alt text for the image
 * @returns Open Graph image object
 */
export function generateOpenGraphImage(imageUrl: string | null | undefined, alt: string) {
  return {
    url: getAbsoluteImageUrl(imageUrl),
    width: DEFAULT_SOCIAL_DIMENSIONS.width,
    height: DEFAULT_SOCIAL_DIMENSIONS.height,
    alt,
  };
}

/**
 * Generate Twitter Card image configuration
 * @param imageUrl - Image URL
 * @returns Twitter Card image configuration
 */
export function generateTwitterImage(imageUrl: string | null | undefined) {
  return getAbsoluteImageUrl(imageUrl);
}

// Constants for social sharing
export const SOCIAL_SHARING_CONSTANTS = {
  SITE_NAME: 'FindSurrogate',
  SITE_URL,
  DEFAULT_SOCIAL_IMAGE,
  DEFAULT_SOCIAL_DIMENSIONS,
  TWITTER_HANDLE: '@findsurro',
  FACEBOOK_APP_ID: process.env.NEXT_PUBLIC_FACEBOOK_APP_ID,
} as const;
