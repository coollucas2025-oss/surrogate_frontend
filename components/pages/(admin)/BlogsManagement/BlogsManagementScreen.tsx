"use client";
import React, { useState, useEffect } from "react";
import { FaPlus, FaSearch, FaTags, FaFolderPlus, FaEdit, FaTrash, FaEye, FaFilter } from "react-icons/fa";
import BlogsManagementDataTable from "./BlogsManagementDataTable";
import ServerPagination from "@/components/Pagination/ServerPagination";
import AddBlogPostModal from "@/components/Modals/AddBlogPostModal";
import AddCategoryModal from "@/components/Modals/AddCategoryModal";
import AddTagModal from "@/components/Modals/AddTagModal";
import BlogPreviewModal from "@/components/Modals/BlogPreviewModal";
import { getAllBlogPosts, deleteBlogPost, getAllCategories, getAllTags } from "@/api/blog";
import { toast } from "react-hot-toast";
import { useRouter } from "next/navigation";

export default function BlogsManagementScreen({ filters }: { filters?: any }) {
  const router = useRouter();
  const [isAddBlogModalOpen, setIsAddBlogModalOpen] = useState(false);
  const [isAddCategoryModalOpen, setIsAddCategoryModalOpen] = useState(false);
  const [isAddTagModalOpen, setIsAddTagModalOpen] = useState(false);
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  const [previewBlogId, setPreviewBlogId] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [blogPosts, setBlogPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalPosts, setTotalPosts] = useState(0);
  const [editingPost, setEditingPost] = useState(null);
  const [categories, setCategories] = useState([]);
  const [tags, setTags] = useState([]);
  const [loadingFilters, setLoadingFilters] = useState(false);
  const [isFiltersVisible, setIsFiltersVisible] = useState(false);

  // Pagination and filtering
  // const currentPage = Number(filters?.page) || 1;
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const totalPages = Math.ceil(totalPosts / pageSize);
  // const pageSize = Number(filters?.pageSize) || 10;
  // const totalPages = Math.ceil(totalPosts / pageSize);
  const [categoryFilter, setCategoryFilter] = useState("");
  const [tagFilter, setTagFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  // Fetch blog posts with filters
  const fetchBlogPosts = async () => {
    setLoading(true);
    try {
      const params = {
        page: currentPage,
        limit: pageSize,
        query: searchTerm,
        category: categoryFilter,
        tag: tagFilter,
        status: statusFilter,
      };

      const response = await getAllBlogPosts(params);

      setBlogPosts(response.posts);
      setTotalPosts(response.total);
    } catch (error) {
      console.error("Error fetching blog posts:", error);
      toast.error("Failed to load blog posts");
    } finally {
      setLoading(false);
    }
  };

  // Fetch categories and tags for filters
  const fetchCategoriesAndTags = async () => {
    setLoadingFilters(true);
    try {
      const [categoriesResponse, tagsResponse] = await Promise.all([
        getAllCategories(),
        getAllTags(),
      ]);

      const categoryList = categoriesResponse?.categories || [];
      const tagList = tagsResponse?.tags || [];

      setCategories(categoryList);
      setTags(tagList);
    } catch (error) {
      console.error("Error fetching filter options:", error);
      // Use empty arrays if there's an error
      setCategories([]);
      setTags([]);
    } finally {
      setLoadingFilters(false);
    }
  };

  // Initial fetch and when filters change
  useEffect(() => {
    fetchBlogPosts();
  }, [currentPage, pageSize, categoryFilter, tagFilter, statusFilter]);

  // Fetch on initial load
  useEffect(() => {
    fetchCategoriesAndTags();
  }, []);

  // Handle search with debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchBlogPosts();
    }, 300);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Handle post deletion
  const handleDeletePost = async (id: number) => {
    try {
      await deleteBlogPost(id);
      toast.success("Blog post deleted successfully");
      fetchBlogPosts();
    } catch (error) {
      console.error("Error deleting blog post:", error);
      toast.error("Failed to delete blog post");
    }
  };

  // Handle edit post
  const handleEditPost = (post) => {
    router.push(`/admin/blogs-management/edit/${post.id}`);
  };

  // Handle view post
  const handleViewPost = (id: number) => {
    setPreviewBlogId(id);
    setIsPreviewModalOpen(true);
  };

  // Handle post creation/update completion
  const handlePostSaved = () => {
    setIsAddBlogModalOpen(false);
    setEditingPost(null);
    fetchBlogPosts();
  };

  // Refetch categories and tags when modals are closed
  const handleCategoryModalClose = () => {
    setIsAddCategoryModalOpen(false);
    fetchCategoriesAndTags();
  };

  const handleTagModalClose = () => {
    setIsAddTagModalOpen(false);
    fetchCategoriesAndTags();
  };

  const toggleFilters = () => {
    setIsFiltersVisible(!isFiltersVisible);
  };

  useEffect(() => {
    fetchBlogPosts();
  }, [currentPage, pageSize, categoryFilter, tagFilter, statusFilter]);

  return (
    <div className="bg-white p-3 sm:p-6 rounded-lg shadow-md">
      <h1 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6">Blogs Management</h1>

      {/* Search and Action Buttons */}
      <div className="flex flex-col space-y-4 mb-4 sm:mb-6">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
          <div className="relative w-full sm:w-1/3">
            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <FaSearch className="text-gray-400" />
            </div>
            <input
              type="text"
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md"
              placeholder="Search blogs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="flex flex-wrap gap-2 sm:gap-3">
            <button
              onClick={toggleFilters}
              className="md:hidden flex items-center gap-2 px-3 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300"
              aria-label="ui-toggle-filters"
            >
              <FaFilter /> {isFiltersVisible ? 'Hide Filters' : 'Filters'}
            </button>
            <button
              onClick={() => setIsAddCategoryModalOpen(true)}
              className="flex items-center gap-1 sm:gap-2 px-2 sm:px-4 py-2 bg-primary text-white rounded hover:bg-green-700 text-sm sm:text-base"
              aria-label="ui-add-category"
            >
              <FaFolderPlus /> <span className="hidden sm:inline">Add</span> Category
            </button>
            <button
              onClick={() => setIsAddTagModalOpen(true)}
              className="flex items-center gap-1 sm:gap-2 px-2 sm:px-4 py-2 bg-primary text-white rounded hover:bg-purple-700 text-sm sm:text-base"
              aria-label="ui-add-tag"
            >
              <FaTags /> <span className="hidden sm:inline">Add</span> Tag
            </button>
            <button
              onClick={() => router.push("/admin/blogs-management/add")}
              className="flex items-center gap-1 sm:gap-2 px-2 sm:px-4 py-2 bg-primary text-white rounded hover:bg-blue-600 text-sm sm:text-base"
              aria-label="ui-add-blog-post"
            >
              <FaPlus /> <span className="hidden sm:inline">Add</span> Blog Post
            </button>
          </div>
        </div>

        {/* Filter Options - Hidden on mobile by default but toggleable */}
        <div className={`flex flex-wrap gap-2 sm:gap-4 ${isFiltersVisible ? 'block' : 'hidden md:flex'}`}>
          <select
            className="px-3 py-2 border border-gray-300 rounded-md text-sm flex-1 min-w-[120px]"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            disabled={loadingFilters}
            aria-label="ui-filter-by-category"
          >
            <option value="">All Categories</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>

          <select
            className="px-3 py-2 border border-gray-300 rounded-md text-sm flex-1 min-w-[120px]"
            value={tagFilter}
            onChange={(e) => setTagFilter(e.target.value)}
            disabled={loadingFilters}
            aria-label="ui-filter-by-tag"
          >
            <option value="">All Tags</option>
            {tags && tags.length > 0 ? (
              tags.map((tag) => (
                <option key={tag.id} value={tag.id}>
                  {tag.name}
                </option>
              ))
            ) : (
              <option disabled>No tags available</option>
            )}
          </select>

          <select
            className="px-3 py-2 border border-gray-300 rounded-md text-sm flex-1 min-w-[120px]"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="ui-filter-by-status"
          >
            <option value="">All Statuses</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="scheduled">Scheduled</option>
          </select>
        </div>
      </div>

      {/* Blog Table - Now with overflow auto for horizontal scrolling */}
      <div className="overflow-x-auto -mx-3 sm:mx-0">
        <BlogsManagementDataTable
          blogs={blogPosts}
          loading={loading}
          onDelete={handleDeletePost}
          onEdit={handleEditPost}
          onView={handleViewPost}
        />
      </div>

      {/* Pagination */}
      <div className="mt-4 sm:mt-6">
        <ServerPagination
          currentPage={currentPage}
          totalPages={totalPages}
          pageSize={pageSize}
          baseUrl="/admin/blogs-management"
          onPageChange={(page) => setCurrentPage(page)}
          onPageSizeChange={(size) => {
            setPageSize(size);
            setCurrentPage(1); // reset to first page
          }}
          filters={{
            query: searchTerm,
            category: categoryFilter,
            tag: tagFilter,
            status: statusFilter,
          }}
          preserveParams={true}
        />
      </div>

      {/* Modals */}
      {isAddBlogModalOpen && (
        <AddBlogPostModal
          onCancel={() => {
            setIsAddBlogModalOpen(false);
            setEditingPost(null);
          }}
          onAddBlog={handlePostSaved}
          initialData={editingPost}
        />
      )}

      {isAddCategoryModalOpen && (
        <AddCategoryModal
          onCancel={handleCategoryModalClose}
          onAddCategory={() => {
            fetchCategoriesAndTags();
          }}
        />
      )}

      {isAddTagModalOpen && (
        <AddTagModal
          onCancel={handleTagModalClose}
          onAddTag={() => {
            fetchCategoriesAndTags();
          }}
        />
      )}

      {/* Blog Preview Modal */}
      {isPreviewModalOpen && previewBlogId && (
        <BlogPreviewModal
          blogId={previewBlogId}
          onClose={() => {
            setIsPreviewModalOpen(false);
            setPreviewBlogId(null);
          }}
        />
      )}
    </div>
  );
}
