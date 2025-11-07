'use server';

import { revalidatePath, revalidateTag } from 'next/cache';

/**
 * Server Actions for cache management
 * These can be called from client components
 */

/**
 * Revalidates a specific path in the Next.js cache
 * @param path - The path to revalidate (e.g., '/blog/my-post')
 */
export async function invalidatePathAction(path: string) {
  try {
    revalidatePath(path);
    console.log(`✅ Cache invalidated for path: ${path}`);
    return { success: true, message: `Cache cleared for ${path}` };
  } catch (error) {
    console.error(`❌ Failed to invalidate path ${path}:`, error);
    return { success: false, message: `Failed to clear cache for ${path}` };
  }
}

/**
 * Revalidates a specific cache tag
 * @param tag - The cache tag to revalidate (e.g., 'blog-my-post')
 */
export async function invalidateTagAction(tag: string) {
  try {
    revalidateTag(tag);
    console.log(`✅ Cache invalidated for tag: ${tag}`);
    return { success: true, message: `Cache cleared for tag ${tag}` };
  } catch (error) {
    console.error(`❌ Failed to invalidate tag ${tag}:`, error);
    return { success: false, message: `Failed to clear cache for tag ${tag}` };
  }
}

/**
 * Revalidates both path and tag for a blog post
 * @param slug - The blog post slug
 */
export async function invalidateBlogPostAction(slug: string) {
  const path = `/blog/${slug}`;
  const tag = `blog-${slug}`;
  
  const pathResult = await invalidatePathAction(path);
  const tagResult = await invalidateTagAction(tag);
  
  const allSuccessful = pathResult.success && tagResult.success;
  
  return {
    success: allSuccessful,
    message: allSuccessful 
      ? `Blog post cache cleared successfully`
      : `Partial cache clearing - Path: ${pathResult.success ? '✅' : '❌'}, Tag: ${tagResult.success ? '✅' : '❌'}`,
    details: {
      path: pathResult,
      tag: tagResult
    }
  };
}

/**
 * Revalidates multiple paths at once
 * @param paths - Array of paths to revalidate
 */
export async function invalidateMultiplePathsAction(paths: string[]) {
  const results = await Promise.all(
    paths.map(async (path) => ({
      path,
      result: await invalidatePathAction(path)
    }))
  );
  
  const allSuccessful = results.every(r => r.result.success);
  
  return {
    success: allSuccessful,
    message: `Cache clearing completed - ${results.filter(r => r.result.success).length}/${results.length} successful`,
    details: results
  };
}

/**
 * Revalidates multiple tags at once
 * @param tags - Array of tags to revalidate
 */
export async function invalidateMultipleTagsAction(tags: string[]) {
  const results = await Promise.all(
    tags.map(async (tag) => ({
      tag,
      result: await invalidateTagAction(tag)
    }))
  );
  
  const allSuccessful = results.every(r => r.result.success);
  
  return {
    success: allSuccessful,
    message: `Cache clearing completed - ${results.filter(r => r.result.success).length}/${results.length} successful`,
    details: results
  };
}
