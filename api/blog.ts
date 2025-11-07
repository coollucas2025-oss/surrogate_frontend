"use client";

const API_URL = process.env.NEXT_PUBLIC_API_URL || '';

/**
 * Get all blog posts with pagination and filtering
 */
export const getAllBlogPosts = async (params = {}) => {
  try {
    const queryParams = new URLSearchParams();
   
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined && value !== '') {
        queryParams.append(key, String(value));
      }
    });
    
    const queryString = queryParams.toString();
    const endpoint = queryString ? `/blog/posts?${queryString}` : '/blog/posts';
    
    const response = await fetch(`${API_URL}${endpoint}`, {
      credentials: 'include',
    });

    if (!response.ok) {
      throw new Error('Failed to fetch blog posts');
    }

    return await response.json();
  } catch (error) {
    console.error("Error fetching blog posts:", error);
    throw error;
  }
};

export const getPublishedBlogPosts = async (params = {}) => {
  try {
    const queryParams = new URLSearchParams();
    
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined && value !== '') {
        queryParams.append(key, String(value));
      }
    });
    
    const queryString = queryParams.toString();
    const endpoint = queryString ? `/blog/published?${queryString}` : '/blog/published';
    
    const response = await fetch(`${API_URL}${endpoint}`, {
      credentials: 'include',
    });

    if (!response.ok) {
      throw new Error('Failed to fetch published blog posts');
    }

    return await response.json();
  } catch (error) {
    console.error("Error fetching published blog posts:", error);
    throw error;
  }
};

/**
 * Get a single blog post by ID
 */
export const getBlogPostById = async (id) => {
  try {
    const response = await fetch(`${API_URL}/blog/posts/${id}`, {
      credentials: 'include',
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch blog post with ID ${id}`);
    }

    return await response.json();
  } catch (error) {
    console.error(`Error fetching blog post with ID ${id}:`, error);
    throw error;
  }
};

/**
 * Get a single blog post by slug (for public blog page)
 */
export const getBlogPostBySlug = async (slug) => {
  try {
    const response = await fetch(`${API_URL}/blog/posts/slug/${slug}`, {
      credentials: 'include',
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch blog post with slug ${slug}`);
    }

    return await response.json();
  } catch (error) {
    console.error(`Error fetching blog post with slug ${slug}:`, error);
    throw error;
  }
};

/**
 * Create a new blog post
 */
export const createBlogPost = async (blogData) => {
  try {
    const response = await fetch(`${API_URL}/blog/posts`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify(blogData),
    });

    if (!response.ok) {
      throw new Error('Failed to create blog post');
    }

    const result = await response.json();

    // After successful creation, trigger revalidation to ensure new content is visible
    try {
      const slug = result.post?.slug;
      
      if (slug) {
        // Call the revalidation endpoint to invalidate cache for this new blog post
        await fetch('/api/revalidate', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            path: `/blog/${slug}`,
            tag: `blog-${slug}`,
            secret: process.env.NEXT_PUBLIC_REVALIDATION_SECRET || 'your-secret-key'
          }),
        });
      }
    } catch (revalidationError) {
      // Log but don't fail the creation if revalidation fails
      console.warn('Revalidation failed, but blog post was created successfully:', revalidationError);
    }

    return result;
  } catch (error) {
    console.error("Error creating blog post:", error);
    throw error;
  }
};

/**
 * Update an existing blog post
 */
export const updateBlogPost = async (id, blogData) => {
  try {
    const response = await fetch(`${API_URL}/blog/posts/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify(blogData),
    });

    if (!response.ok) {
      throw new Error(`Failed to update blog post with ID ${id}`);
    }

    const result = await response.json();

    // After successful update, trigger revalidation to ensure fresh content is visible
    try {
      // Use the slug from the update response instead of making another API call
      const slug = result.post?.slug || blogData.slug;
      
      if (slug) {
        // Call the revalidation endpoint to invalidate cache for this specific blog post
        await fetch('/api/revalidate', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            path: `/blog/${slug}`,
            tag: `blog-${slug}`,
            secret: process.env.NEXT_PUBLIC_REVALIDATION_SECRET || 'your-secret-key'
          }),
        });
      }
    } catch (revalidationError) {
      // Log but don't fail the update if revalidation fails
      console.warn('Revalidation failed, but blog post was updated successfully:', revalidationError);
    }

    return result;
  } catch (error) {
    console.error(`Error updating blog post with ID ${id}:`, error);
    throw error;
  }
};

/**
 * Delete a blog post
 */
export const deleteBlogPost = async (id) => {
  try {
    // Get the post details before deletion to extract the slug for revalidation
    let slug = null;
    try {
      const postResponse = await fetch(`${API_URL}/blog/posts/${id}`, {
        credentials: 'include',
      });
      
      if (postResponse.ok) {
        const postData = await postResponse.json();
        slug = postData.post?.slug;
      }
    } catch (error) {
      // If we can't get the slug, continue with deletion
      console.warn('Could not fetch post details before deletion:', error);
    }

    const response = await fetch(`${API_URL}/blog/posts/${id}`, {
      method: 'DELETE',
      credentials: 'include',
    });

    if (!response.ok) {
      throw new Error(`Failed to delete blog post with ID ${id}`);
    }

    const result = await response.json();

    // After successful deletion, trigger revalidation to ensure cache is updated
    if (slug) {
      try {
        await fetch('/api/revalidate', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            path: `/blog/${slug}`,
            tag: `blog-${slug}`,
            secret: process.env.NEXT_PUBLIC_REVALIDATION_SECRET || 'your-secret-key'
          }),
        });
      } catch (revalidationError) {
        // Log but don't fail the deletion if revalidation fails
        console.warn('Revalidation failed, but blog post was deleted successfully:', revalidationError);
      }
    }

    return result;
  } catch (error) {
    console.error(`Error deleting blog post with ID ${id}:`, error);
    throw error;
  }
};

/**
 * Upload a featured image
 */
export const uploadFeaturedImage = async (formData) => {
  try {
    const response = await fetch(`${API_URL}/blog/upload-image`, {
      method: 'POST',
      credentials: 'include',
      body: formData,
      // Note: Do not set Content-Type header for FormData
    });

    if (!response.ok) {
      throw new Error('Failed to upload featured image');
    }

    return await response.json();
  } catch (error) {
    console.error("Error uploading featured image:", error);
    throw error;
  }
};

/**
 * Get all blog categories
 */
export const getAllCategories = async () => {
  try {
    const response = await fetch(`${API_URL}/blog/categories`, {
      credentials: 'include',
    });

    if (!response.ok) {
      throw new Error('Failed to fetch blog categories');
    }

    return await response.json();
  } catch (error) {
    console.error("Error fetching blog categories:", error);
    return { categories: [] }; // Return default empty array on error
  }
};

/**
 * Create a new blog category
 */
export const createCategory = async (categoryData) => {
  try {
    const response = await fetch(`${API_URL}/blog/categories`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify(categoryData),
    });

    if (!response.ok) {
      throw new Error('Failed to create blog category');
    }

    return await response.json();
  } catch (error) {
    console.error("Error creating blog category:", error);
    throw error;
  }
};

/**
 * Update an existing blog category
 */
export const updateCategory = async (id, categoryData) => {
  try {
    const response = await fetch(`${API_URL}/blog/categories/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify(categoryData),
    });

    if (!response.ok) {
      throw new Error(`Failed to update blog category with ID ${id}`);
    }

    return await response.json();
  } catch (error) {
    console.error(`Error updating blog category with ID ${id}:`, error);
    throw error;
  }
};

/**
 * Delete a blog category
 */
export const deleteCategory = async (id) => {
  try {
    const response = await fetch(`${API_URL}/blog/categories/${id}`, {
      method: 'DELETE',
      credentials: 'include',
    });

    if (!response.ok) {
      throw new Error(`Failed to delete blog category with ID ${id}`);
    }

    return await response.json();
  } catch (error) {
    console.error(`Error deleting blog category with ID ${id}:`, error);
    throw error;
  }
};

/**
 * Get all blog tags
 */
export const getAllTags = async () => {
  try {
    const response = await fetch(`${API_URL}/blog/tags`, {
      credentials: 'include',
    });

    if (!response.ok) {
      throw new Error('Failed to fetch blog tags');
    }

    return await response.json();
  } catch (error) {
    console.error("Error fetching blog tags:", error);
    return { tags: [] }; // Return default empty array on error
  }
};

/**
 * Create a new blog tag
 */
export const createTag = async (tagData) => {
  try {
    const response = await fetch(`${API_URL}/blog/tags`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify(tagData),
    });

    if (!response.ok) {
      throw new Error('Failed to create blog tag');
    }

    return await response.json();
  } catch (error) {
    console.error("Error creating blog tag:", error);
    throw error;
  }
};

/**
 * Update an existing blog tag
 */
export const updateTag = async (id, tagData) => {
  try {
    const response = await fetch(`${API_URL}/blog/tags/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify(tagData),
    });

    if (!response.ok) {
      throw new Error(`Failed to update blog tag with ID ${id}`);
    }

    return await response.json();
  } catch (error) {
    console.error(`Error updating blog tag with ID ${id}:`, error);
    throw error;
  }
};

/**
 * Delete a blog tag
 */
export const deleteTag = async (id) => {
  try {
    const response = await fetch(`${API_URL}/blog/tags/${id}`, {
      method: 'DELETE',
      credentials: 'include',
    });

    if (!response.ok) {
      throw new Error(`Failed to delete blog tag with ID ${id}`);
    }

    return await response.json();
  } catch (error) {
    console.error(`Error deleting blog tag with ID ${id}:`, error);
    throw error;
  }
}; 