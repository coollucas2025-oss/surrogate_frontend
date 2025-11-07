"use client";
import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { getAllCategories, getPublishedBlogPosts } from "@/api/blog";
import { FaSearch } from "react-icons/fa";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { FaAngleRight } from "react-icons/fa6";

const CategorySkeleton = () => {
  return (
    <>
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="h-10 px-4">
          <Skeleton width={100} height={40} borderRadius={8} />
        </div>
      ))}
    </>
  );
};

const BlogCardSkeleton = () => {
  return (
    <div className="flex flex-col h-full rounded-lg overflow-hidden">
      <Skeleton height={240} className="mb-4" /> {/* Image skeleton */}
      <div className="p-4">
        <Skeleton height={24} width="80%" className="mb-2" /> {/* Title skeleton */}
        <Skeleton count={2} height={20} className="mb-4" /> {/* Excerpt skeleton */}
        <Skeleton width={100} height={20} /> {/* Read more skeleton */}
      </div>
    </div>
  );
};

const BlogListingClient = () => {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Fetch blog posts
  const fetchBlogs = async () => {
    setLoading(true);
    try {
      const params = {
        page,
        limit: 12,
        query: searchTerm,
        category: activeCategory !== "All" ? activeCategory : "",
      };

      const response = await getPublishedBlogPosts(params);
      setBlogs(response.posts || []);
      setTotalPages(response.totalPages || 1);
    } catch (error) {
      console.error("Error fetching blogs:", error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch categories for the filter tabs
  const fetchCategories = async () => {
    setCategoriesLoading(true);
    try {
      const categoriesResponse = await getAllCategories();
      setCategories(categoriesResponse.categories || []);
    } catch (error) {
      console.error("Error fetching categories:", error);
    } finally {
      setCategoriesLoading(false);
    }
  };

  // Initial data fetch
  useEffect(() => {
    fetchBlogs();
    fetchCategories();
  }, []);

  // Fetch when filters change
  useEffect(() => {
    fetchBlogs();
  }, [activeCategory, page, searchTerm]);

  // Handle search
  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchBlogs();
  };

  // Update the category click handler to reset page
  const handleCategoryClick = (categoryName) => {
    setActiveCategory(categoryName);
    setPage(1);
  };

  return (
    <div className="container mx-auto pt-7 pb-7 md:pt-5 md:pb-12 mt-[70px] md:mt-[120px]">
      <h1 className="text-center text-3xl md:text-5xl font-bold text-[#002D40] mb-4 md:mb-8 font-cab leading-[130%]">Blogs</h1>
      {/* Search Bar */}
      <div className="flex justify-center mb-4 md:mb-8">
        <form onSubmit={handleSearch} className="w-full max-w-md">
          <div className="relative">
            <input
              type="text"
              placeholder="Search by any keyword"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 py-3 bg-[#F4F4F4] font-sat border-none rounded-md focus:outline-none focus:ring-2 focus:ring-red-500 placeholder:text-[#002D40] font-normal leading-[150%] shadow-custom text-base"
            />
            <button
              aria-label="Search blogs"
              type="submit"
              className="absolute left-2 top-1/2 transform -translate-y-1/2 text-white p-2 rounded-full"
            >
              <FaSearch className="text-[#FF4854] text-xl" />
            </button>
          </div>
        </form>
      </div>

      {/* Filter Categories with Skeleton */}
      <div className="flex flex-wrap justify-center gap-2 mb-5 md:mb-10">
        {categoriesLoading ? (
          <CategorySkeleton />
        ) : (
          <>
            {blogs.length > 0 && (
              <button
                aria-label="All categories"
                onClick={() => handleCategoryClick("All")}
                className={`px-4 py-2 rounded-md font-sat ${activeCategory === "All"
                  ? "bg-coral-red text-white"
                  : "bg-white border border-coral-red text-coral-red"
                  }`}
              >
                All
              </button>
            )}
            {categories.map((category) => (
              <button
                key={category.id}
                aria-label={`${category.name} category`}
                onClick={() => handleCategoryClick(category.name)}
                className={`px-4 py-2 rounded-md font-sat ${activeCategory === category.name
                  ? "bg-coral-red text-white"
                  : "bg-white border border-coral-red text-coral-red"
                  }`}
              >
                {category.name}
              </button>
            ))}
          </>
        )}
      </div>

      {/* Blog Grid with Skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {loading ? (
          // Show 12 skeleton cards while loading
          [...Array(12)].map((_, index) => <BlogCardSkeleton key={index} />)
        ) : blogs.length > 0 ? (
          blogs.map((blog) => (
            <div key={blog.id} className="flex flex-col h-full rounded-lg overflow-hidden">
              <div className="relative h-60">
                <Link href={`/blog/${blog.slug}`}>
                  <Image
                    src={blog.featuredImage || "/images/blog-placeholder.jpg"}
                    alt={blog.alt}
                    width={400}
                    height={300}
                    className="image-fill-cover object-cover"
                  />
                </Link>
              </div>
              <div className="flex flex-col flex-grow pt-5 bg-white">
                <Link href={`/blog/${blog.slug}`}>
                  <h2 className="text-2xl font-semibold mb-2 text-deep-blue font-cab">{blog.title}</h2>
                </Link>
                <p className="text-deep-blue text-sm mb-4 flex-grow font-sat font-normal">
                  {blog.excerpt.length > 90 ? blog.excerpt.slice(0, 90) + "..." : blog.excerpt}
                </p>
                <Link
                  href={`/blog/${blog.slug}`}
                  className="text-coral-red flex items-center text-sm mt-auto font-sat font-medium"
                >
                  Read more
                  <span className="ml-1">
                    <FaAngleRight size={18} className="text-coral-red" />
                  </span>
                </Link>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-3 text-center py-10">
            <p className="text-deep-blue font-sat">
              No blog posts found. Try adjusting your search criteria.
            </p>
          </div>
        )}
      </div>

      {/* Pagination */}
      {!loading && totalPages > 1 && (
        <div className="flex justify-center mt-10">
          <div className="flex space-x-2">
            <button
              aria-label="Previous page"
              onClick={() => setPage(Math.max(1, page - 1))}
              disabled={page === 1}
              className="px-4 py-2 rounded font-sat bg-gray-200 disabled:opacity-50 hover:bg-gray-300"
            >
              Previous
            </button>
            {[...Array(totalPages)].map((_, i) => (
              <button
                key={i}
                aria-label={`Page ${i + 1}`}
                onClick={() => setPage(i + 1)}
                className={`px-4 py-2 rounded font-sat ${page === i + 1 ? "bg-coral-red text-white" : "bg-gray-200 hover:bg-gray-300"
                  }`}
              >
                {i + 1}
              </button>
            ))}
            <button
              aria-label="Next page"
              onClick={() => setPage(Math.min(totalPages, page + 1))}
              disabled={page === totalPages}
              className="px-4 py-2 rounded bg-gray-200 font-sat disabled:opacity-50 hover:bg-gray-300"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default BlogListingClient;
