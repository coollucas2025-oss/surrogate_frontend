"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  FaTimes,
  FaUpload,
  FaImage,
  FaSpinner,
  FaTrash,
  FaArrowLeft,
  FaEye,
  FaCode,
} from "react-icons/fa";
import dynamic from "next/dynamic";
import Image from "next/image";
import { toast } from "react-hot-toast";
import DOMPurify from "dompurify";
import { invalidateBlogPostAction } from "@/lib/cacheActions";
import {
  createBlogPost,
  updateBlogPost,
  uploadFeaturedImage,
  getAllCategories,
  getAllTags,
  getBlogPostById,
} from "@/api/blog";


interface AddEditBlogScreenProps {
  blogId?: string;
}

const AddEditBlogScreen: React.FC<AddEditBlogScreenProps> = ({ blogId }) => {
  const router = useRouter();
  const [formData, setFormData] = useState({
    title: "",
    alt:"",
    excerpt: "",
    slug: "",
    content: "",
    seoSchema: "",
    featuredImage: "",
    categories: [],
    tags: [],
    isDraft: true,
    publishDate: "",
  });

  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [availableCategories, setAvailableCategories] = useState<any[]>([]);
  const [availableTags, setAvailableTags] = useState<any[]>([]);
  const [isLoadingOptions, setIsLoadingOptions] = useState(false);
  // Always use HTML mode since we've removed the Rich Text option
  const [editorMode, setEditorMode] = useState<"rich" | "html">("html");
  const [showPreview, setShowPreview] = useState(false);
  const [showSEOHelp, setShowSEOHelp] = useState(false);

  // Comment out Quill editor references since we're not using them
  /*
  // Reference to Quill editor instance
  const quillRef = useRef<any>(null);
  const quillEditorRef = useCallback((node: any) => {
    if (node !== null) {
      quillRef.current = node;
    }
  }, []);
  */

  useEffect(() => {
    const fetchBlogData = async () => {
      if (!blogId) return;

      setIsLoading(true);
      try {
        const response = await getBlogPostById(blogId);
        const post = response.post;

        setFormData({
          title: post.title,
          alt: post.alt,
          excerpt: post.excerpt,
          slug: post.slug,
          content: post.content,
          seoSchema: post.seoSchema || "",
          featuredImage: post.featuredImage,
          categories: post.categories?.map((c) => c.id) || [],
          tags: post.tags?.map((t) => t.id) || [],
          isDraft: post.status === "Draft",
          publishDate: post.publishDate
            ? new Date(post.publishDate).toISOString().split("T")[0]
            : "",
        });

        setPreviewImage(post.featuredImage);
      } catch (error) {
        console.error("Error fetching blog post:", error);
        toast.error("Failed to load blog post");
      } finally {
        setIsLoading(false);
      }
    };

    fetchBlogData();
  }, [blogId]);

  // Inside the component - Image upload handler
  /* Comment out the image handler for Rich Text editor
  const imageHandler = () => {
    const input = document.createElement("input");
    input.setAttribute("type", "file");
    input.setAttribute("accept", "image/*");
    input.click();

    input.onchange = async () => {
      try {
        if (input.files && input.files[0]) {
          const file = input.files[0];

          if (file.size > 5 * 1024 * 1024) {
            toast.error("Image size should be less than 5MB");
            return;
          }

          const formData: any = new FormData();
          formData.append("file", file);

          const toastId = toast.loading("Uploading image...");
          const response = await uploadFeaturedImage(formData);
          const imageUrl = response.imageUrl;

          if (quillRef.current) {
            try {
              const editor = quillRef.current.getEditor();
              const range = editor.getSelection() || { index: 0 };
              editor.insertEmbed(range.index, "image", imageUrl);
            } catch (error) {
              console.error("Error accessing Quill editor:", error);
              const newContent =
                formData?.content + `<img src="${imageUrl}" alt="Uploaded image" />`;
              setFormData((prev) => ({ ...prev, content: newContent }));
            }
          }

          toast.dismiss(toastId);
          toast.success("Image uploaded successfully");
        }
      } catch (error) {
        console.error("Error uploading image:", error);
        toast.error("Failed to upload image");
      }
    };
  };
  */

  // Generate slug from title
  useEffect(() => {
    if (!formData.slug && formData.title) {
      const slug = formData.title
        .toLowerCase()
        .replace(/[^\w\s]/gi, "")
        .replace(/\s+/g, "-");
      setFormData((prev) => ({ ...prev, slug }));
    }
  }, [formData.title]);

  // Fetch categories and tags
  useEffect(() => {
    fetchCategoriesAndTags();
  }, []);

  const fetchCategoriesAndTags = async () => {
    setIsLoadingOptions(true);
    try {
      const [categoriesResponse, tagsResponse] = await Promise.all([
        getAllCategories(),
        getAllTags(),
      ]);

      setAvailableCategories(categoriesResponse?.categories || []);
      setAvailableTags(tagsResponse?.tags || []);
    } catch (error) {
      console.error("Error fetching categories and tags:", error);
      setAvailableCategories([]);
      setAvailableTags([]);
      toast.error("Failed to load categories and tags");
    } finally {
      setIsLoadingOptions(false);
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleContentChange = (content: string) => {
    setFormData((prev) => ({ ...prev, content }));
    if (errors.content) {
      setErrors((prev) => ({ ...prev, content: "" }));
    }
  };

  const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedOptions = Array.from(e.target.selectedOptions, (option) => Number(option.value));
    setFormData((prev) => ({ ...prev, categories: selectedOptions }));
  };

  const handleTagChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedOptions = Array.from(e.target.selectedOptions, (option) => Number(option.value));
    setFormData((prev) => ({ ...prev, tags: selectedOptions }));
  };

  const handleDraftChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, isDraft: e.target.checked }));
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size should be less than 5MB");
      return;
    }

    if (!file.type.match(/image\/(jpeg|jpg|png|gif|webp)/)) {
      toast.error("Unsupported file type. Please upload an image file.");
      return;
    }

    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);
      const response = await uploadFeaturedImage(formData);
      const imageUrl = response.imageUrl;
      setPreviewImage(imageUrl);
      setFormData((prev) => ({ ...prev, featuredImage: imageUrl }));
      toast.success("Image uploaded successfully");
    } catch (error) {
      console.error("Error uploading image:", error);
      toast.error("Failed to upload image. Please try again.");
    } finally {
      setIsUploading(false);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const handleDeleteImage = () => {
    setPreviewImage(null);
    setFormData((prev) => ({ ...prev, featuredImage: "" }));
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    toast.success("Image removed");
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    let isValid = true;

    if (!formData.title.trim()) {
      newErrors.title = "Title is required";
      toast.error("Title is required");
      isValid = false;
    }
      if (!formData.alt.trim()) {
      newErrors.alt = "ALT is required";
      toast.error("ALT is required");
      isValid = false;
    }

    if (!formData.excerpt.trim()) {
      newErrors.excerpt = "Excerpt is required";
      toast.error("Excerpt is required");
      isValid = false;
    }

    if (!formData.slug.trim()) {
      newErrors.slug = "Slug is required";
      toast.error("Slug is required");
      isValid = false;
    } else if (!/^[a-z0-9-]+$/.test(formData.slug)) {
      newErrors.slug = "Slug should contain only lowercase letters, numbers, and hyphens";
      toast.error("Invalid slug format");
      isValid = false;
    }

    if (!formData.content.trim()) {
      newErrors.content = "Content is required";
      toast.error("Content is required");
      isValid = false;
    }

    if (!formData.featuredImage) {
      newErrors.featuredImage = "Featured image is required";
      toast.error("Featured image is required");
      isValid = false;
    }

    if (!formData.isDraft && !formData.publishDate) {
      newErrors.publishDate = "Publish date is required for scheduled posts";
      toast.error("Publish date is required for scheduled posts");
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      if (blogId) {
        await updateBlogPost(blogId, formData);
        toast.success("Blog post updated successfully");
        
        // Automatically invalidate cache after successful update
        if (formData.slug) {
          const cacheResult = await invalidateBlogPostAction(formData.slug);
          if (cacheResult.success) {
            console.log("✅ Cache automatically cleared after blog update");
          }
        }
      } else {
        await createBlogPost(formData);
        toast.success("Blog post created successfully");
        
        // Automatically invalidate cache after successful creation
        if (formData.slug) {
          const cacheResult = await invalidateBlogPostAction(formData.slug);
          if (cacheResult.success) {
            console.log("✅ Cache automatically cleared after blog creation");
          }
        }
      }

      router.push("/admin/blogs-management");
    } catch (error: any) {
      console.error("Error saving blog post:", error);

      if (error.response?.data?.error) {
        toast.error(error.response.data.error);
      } else {
        toast.error("Failed to save blog post. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Manual cache revalidation function
  const handleManualRevalidation = async () => {
    if (!formData.slug) {
      toast.error("Cannot revalidate cache without blog slug");
      return;
    }

    try {
      const result = await invalidateBlogPostAction(formData.slug);
      
      if (result.success) {
        toast.success("Cache cleared successfully! Blog post should now show updated content.");
      } else {
        toast.error(`Failed to clear cache: ${result.message}`);
      }
      
      console.log('Cache revalidation result:', result);
    } catch (error) {
      console.error("Error revalidating cache:", error);
      toast.error("Error clearing cache. Please check console for details.");
    }
  };

  // Comment out Quill editor configuration
  /* 
  const modules = {
    toolbar: {
      container: [
        [{ header: [1, 2, 3, false] }],
        ["bold", "italic", "underline", "strike"],
        [{ list: "ordered" }, { list: "bullet" }],
        ["link", "image", "formula"],
        ["clean"],
        ["script", "code-block"],
      ],
      handlers: {
        image: imageHandler,
      },
    },
  };

  const formats = [
    "header",
    "font",
    "size",
    "bold",
    "italic",
    "underline",
    "strike",
    "blockquote",
    "list",
    "bullet",
    "indent",
    "link",
    "image",
    "video",
    "align",
    "color",
    "background",
    "script",
    "code-block",
  ];
  */

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <FaSpinner className="animate-spin text-4xl text-primary" />
      </div>
    );
  }

  return (
    <div className="bg-white p-4 sm:p-6 rounded-lg shadow-md  max-w-[1200px] mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 sticky -top-10 bg-white z-10 py-4 shadow-sm">
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.push("/admin/blogs-management")}
            className="text-gray-600 hover:text-gray-800 transition-colors"
            aria-label="ui-back-to-blogs"
          >
            <FaArrowLeft size={20} />
          </button>
          <h1 className="text-2xl font-bold">
            {blogId ? "Edit Blog Post" : "Create New Blog Post"}
          </h1>
        </div>

        {/* Manual cache revalidation button for editing mode */}
        {blogId && formData.slug && (
          <button
            onClick={handleManualRevalidation}
            className="px-4 py-2 bg-blue text-white rounded-md hover:bg-blue-700 transition-colors text-sm"
            title="Clear cache to immediately show updated content"
          >
            Clear Cache
          </button>
        )}
      </div>

      <div className="space-y-6">
        {/* Featured Image */}
        <div>
          <label className="block font-semibold mb-2">Featured Image*</label>
          <div
            className={`border rounded-md p-4 bg-gray-50 ${errors.featuredImage ? "border-coral-red" : ""
              }`}
          >
            {previewImage ? (
              <div className="relative w-full mb-3 group">
                <Image
                  src={previewImage}
                  alt="Featured image preview"
                  width={1200}
                  height={630}
                  className="object-cover w-full h-auto max-h-[400px] rounded-md"
                  priority
                />
                <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={handleDeleteImage}
                    className="p-2 bg-coral-red text-white rounded-full hover:bg-red-600"
                    title="Remove image"
                    aria-label="ui-remove-featured-image"
                  >
                    <FaTrash />
                  </button>
                </div>
              </div>
            ) : (
              <div
                className="w-full h-[400px] flex items-center justify-center border-2 border-dashed border-gray-300 rounded mb-3 bg-gray-100 cursor-pointer hover:bg-gray-200 transition-colors"
                onClick={triggerFileInput}
              >
                <div className="text-center text-gray-500">
                  <FaImage className="mx-auto mb-2" size={40} />
                  <p>Click to select an image</p>
                  <p className="text-xs mt-1">Recommended: 1200 x 630px (16:9 ratio)</p>
                </div>
              </div>
            )}

            <div className="flex justify-center">
              <input
                type="file"
                ref={fileInputRef}
                accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
                onChange={handleImageUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={triggerFileInput}
                disabled={isUploading}
                className="px-4 py-2 bg-blue-100 text-blue-600 rounded flex items-center gap-2 hover:bg-blue-200 disabled:opacity-50 transition"
                aria-label={isUploading ? "ui-uploading-image" : previewImage ? "ui-change-image" : "ui-select-image"}
              >
                {isUploading ? <FaSpinner className="animate-spin" /> : <FaUpload />}
                {isUploading ? "Uploading..." : previewImage ? "Change Image" : "Select Image"}
              </button>
              {previewImage && (
                <button
                  type="button"
                  onClick={handleDeleteImage}
                  className="ml-2 px-4 py-2 bg-red-100 text-red-600 rounded flex items-center gap-2 hover:bg-red-200 transition"
                  aria-label="ui-remove-image"
                >
                  <FaTrash /> Remove
                </button>
              )}
            </div>
            {errors.featuredImage && (
              <p className="text-coral-red text-sm mt-1">{errors.featuredImage}</p>
            )}
          </div>
        </div>

        {/* Title */}
        <div>
          <label className="block font-semibold">Title*</label>
          <input
            type="text"
            name="title"
            placeholder="Enter blog title"
            value={formData.title}
            onChange={handleInputChange}
            className={`w-full p-2 border rounded-md ${errors.title ? "border-coral-red" : ""}`}
          />
          {errors.title && <p className="text-coral-red text-sm mt-1">{errors.title}</p>}
        </div>

        <div>
          <label className="block font-semibold">Alt Text for Image SEO*</label>
          <input
            type="text"
            name="alt"
            placeholder="Enter alt text for image SEO"
            value={formData.alt}
            onChange={handleInputChange}
            className={`w-full p-2 border rounded-md ${errors.alt ? "border-coral-red" : ""}`}
          />
          {errors.alt && <p className="text-coral-red text-sm mt-1">{errors.alt}</p>}
        </div>

        {/* Excerpt */}
        <div>
          <label className="block font-semibold">Excerpt (Short Summary)*</label>
          <textarea
            name="excerpt"
            placeholder="Enter a short summary of the blog post"
            value={formData.excerpt}
            onChange={handleInputChange}
            className={`w-full p-2 border rounded-md ${errors.excerpt ? "border-coral-red" : ""}`}
            rows={3}
          />
          {errors.excerpt && <p className="text-coral-red text-sm mt-1">{errors.excerpt}</p>}
        </div>

        {/* Slug */}
        <div>
          <label className="block font-semibold">Slug* (for SEO friendly URL)</label>
          <input
            type="text"
            name="slug"
            placeholder="e.g., introduction-to-surrogacy"
            value={formData.slug}
            onChange={handleInputChange}
            className={`w-full p-2 border rounded-md ${errors.slug ? "border-coral-red" : ""}`}
          />
          {errors.slug && <p className="text-coral-red text-sm mt-1">{errors.slug}</p>}
          <p className="text-gray-500 text-xs mt-1">
            Use lowercase letters, numbers, and hyphens only
          </p>
        </div>

        {/* Categories and Tags */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block font-semibold">Categories</label>
            {isLoadingOptions ? (
              <div className="flex items-center justify-center h-32 border rounded-md">
                <FaSpinner className="animate-spin text-gray-500" />
              </div>
            ) : (
              <>
                <select
                  multiple
                  className="w-full p-2 border rounded-md h-32"
                  value={formData.categories.map(String)}
                  onChange={handleCategoryChange}
                >
                  {availableCategories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-gray-500 mt-1">Hold Ctrl/Cmd to select multiple</p>
              </>
            )}
          </div>

          <div>
            <label className="block font-semibold">Tags</label>
            {isLoadingOptions ? (
              <div className="flex items-center justify-center h-32 border rounded-md">
                <FaSpinner className="animate-spin text-gray-500" />
              </div>
            ) : (
              <>
                <select
                  multiple
                  className="w-full p-2 border rounded-md h-32"
                  value={formData.tags.map(String)}
                  onChange={handleTagChange}
                >
                  {availableTags.map((tag) => (
                    <option key={tag.id} value={tag.id}>
                      {tag.name}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-gray-500 mt-1">Hold Ctrl/Cmd to select multiple</p>
              </>
            )}
          </div>
        </div>

        {/* Content */}
        <div>
          <div className="flex justify-between items-center mb-2">
            <label className="block font-semibold">Content*</label>
            {/* Comment out the editor mode toggle buttons
            <div className="flex bg-gray-100 rounded-lg p-1">
              <button
                type="button"
                onClick={() => setEditorMode("rich")}
                className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                  editorMode === "rich"
                    ? "bg-white text-blue-600 shadow"
                    : "text-gray-600 hover:text-gray-800"
                }`}
              >
                Rich Text
              </button>
              <button
                type="button"
                onClick={() => setEditorMode("html")}
                className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                  editorMode === "html"
                    ? "bg-white text-blue-600 shadow"
                    : "text-gray-600 hover:text-gray-800"
                }`}
              >
                HTML/CSS
              </button>
            </div>
            */}
          </div>

          <div className={`border rounded-md ${errors.content ? "border-coral-red" : ""}`}>
            {/* Comment out the Rich Text editor option
            {editorMode === "rich" ? (
              <div id="quill-editor" className="relative">
                <ReactQuill
                  theme="snow"
                  value={formData.content}
                  onChange={handleContentChange}
                  modules={modules}
                  formats={formats}
                  className="h-[350px] mb-[50px]"
                  // @ts-ignore - React-Quill doesn't properly expose ref in types
                  ref={quillEditorRef}
                />
              </div>
            ) : (
            */}
            <div className="relative">
              <div className="bg-gray-50 px-3 py-2 border-b flex justify-between items-center">
                <span className="text-xs text-gray-600 font-mono">
                  HTML/CSS Editor - You can include &lt;style&gt; tags, custom HTML
                </span>
                <button
                  type="button"
                  onClick={() => setShowPreview(!showPreview)}
                  className="flex items-center gap-1 px-2 py-1 text-xs bg-blue-100 text-blue-600 rounded hover:bg-blue-200 transition-colors"
                  aria-label={showPreview ? "ui-show-code" : "ui-preview-content"}
                >
                  {showPreview ? <FaCode /> : <FaEye />}
                  {showPreview ? "Show Code" : "Preview"}
                </button>
              </div>

              {showPreview ? (
                <div className="w-full h-[400px] p-4 overflow-auto bg-white border-l-4 border-green-400">
                  <div className="mb-2 text-xs text-green-600 font-semibold">LIVE PREVIEW:</div>
                  <div
                    dangerouslySetInnerHTML={{
                      __html: DOMPurify.sanitize(formData.content, {
                        ADD_ATTR: ["target", "style", "class", "id", "data-*"],
                        ADD_TAGS: ["iframe", "style", "script"],
                        ALLOW_UNKNOWN_PROTOCOLS: true,
                      }),
                    }}
                  />
                </div>
              ) : (
                <textarea
                  value={formData.content}
                  onChange={(e) => handleContentChange(e.target.value)}
                  placeholder="<div>
  <style>
    .custom-style {
      color: #ff6b6b;
      font-weight: bold;
      padding: 20px;
      background: linear-gradient(45deg, #f0f0f0, #e0e0e0);
      border-radius: 10px;
      text-align: center;
    }
    .highlight {
      background-color: yellow;
      padding: 5px;
    }
  </style>
  
  <h2 class='custom-style'>Your Custom HTML Content!</h2>
  <p>You can include any HTML, CSS, and JavaScript directly.</p>
  <p class='highlight'>This text has custom styling!</p>
  
  <script>
    console.log('Custom JavaScript is working!');
  </script>
</div>"
                  className="w-full h-[400px] p-4 font-mono text-sm resize-none border-0 
                    outline-none bg-gray-50 font-code leading-relaxed"
                />
              )}

              <div className="bg-gray-50 px-3 py-2 border-t text-xs text-gray-500">
                💡 Tip: Use &lt;style&gt; tags for CSS, standard HTML elements
              </div>
            </div>
            {/* Comment out the closing part of the Rich Text editor condition
            )}
            */}
          </div>
          {errors.content && <p className="text-coral-red text-sm mt-1">{errors.content}</p>}

          {/* {editorMode === "html" && (
            <div className="mt-2 p-3 bg-blue-50 border border-blue-200 rounded-md">
              <div className="flex items-start gap-2">
                <div className="text-blue-500 font-bold text-sm">ℹ️</div>
                <div className="text-blue-700 text-sm">
                  <strong>HTML/CSS Mode:</strong> You can now embed custom HTML, CSS styles.
                  <br />
                  <strong>Examples:</strong> Custom styling with &lt;style&gt; tags, embedded
                  videos, interactive elements, etc.
                </div>
              </div>
            </div>
          )} */}
        </div>

        {/* SEO Schema */}
        <div>
          <div className="flex justify-between items-center mb-2">
            <label className="block font-semibold">SEO Schema (JSON-LD & Meta Tags)</label>
            <button
              type="button"
              onClick={() => setShowSEOHelp(!showSEOHelp)}
              className="text-blue-600 hover:text-blue-800 text-sm underline"
              aria-label={showSEOHelp ? "ui-hide-seo-help" : "ui-show-seo-help"}
            >
              {showSEOHelp ? 'Hide Help' : 'Show Help & Example'}
            </button>
          </div>

          {showSEOHelp && (
            <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg text-sm">
              <h4 className="font-semibold text-blue-800 mb-2">✅ Supported Elements:</h4>
              <ul className="list-disc list-inside space-y-1 text-blue-700 mb-3">
                <li><strong>Meta Tags:</strong> title, description, keywords, robots, canonical</li>
                <li><strong>JSON-LD:</strong> Full schema.org structured data support</li>
                <li><strong>Open Graph:</strong> og:title, og:description, og:type, etc.</li>
                <li><strong>Google Analytics:</strong> gtag and GTM scripts</li>
              </ul>

              <details className="mb-2">
                <summary className="cursor-pointer font-medium text-blue-800">Click to see example format:</summary>
                <pre className="mt-2 p-2 bg-white border rounded text-xs overflow-x-auto">
                  {`<!-- Title & Meta Tags -->
<title>Your Blog Post Title</title>
<meta name="description" content="Your SEO description here" />
<meta name="keywords" content="keyword1, keyword2, keyword3" />
<meta name="robots" content="index, follow" />
<link rel="canonical" href="https://findsurrogate.com/your-slug" />

<!-- Multiple JSON-LD Structured Data (All will be detected!) -->
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "BlogPosting",
  "headline": "Your Blog Post Title",
  "description": "Your description",
  "author": {
    "@type": "Person",
    "name": "Author Name"
  },
  "datePublished": "2025-01-01",
  "keywords": ["keyword1", "keyword2"]
}
</script>

<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Person",
  "name": "Author Name",
  "url": "https://findsurrogate.com/about"
}
</script>

<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Organization",
  "name": "FindSurrogate.com",
  "url": "https://findsurrogate.com"
}
</script>

<!-- Google Analytics (Optional) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=GA_ID"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'GA_ID');
</script>`}
                </pre>
              </details>

              <p className="text-xs text-blue-600">
                💡 <strong>Pro Tip:</strong> This content will be parsed and injected into the page head for optimal SEO. Leave blank to use default meta tags.
              </p>
            </div>
          )}

          <textarea
            name="seoSchema"
            placeholder="Paste your custom SEO schema here (HTML meta tags, JSON-LD, etc.)"
            value={formData.seoSchema}
            onChange={handleInputChange}
            className="w-full p-2 border rounded-md font-mono text-sm"
            rows={6}
          />
          <p className="text-gray-500 text-xs mt-1">
            Add custom meta tags, JSON-LD structured data, and approved scripts for enhanced SEO.
            <strong>Multiple JSON-LD schemas are supported and will all be detected by search engines.</strong>
          </p>
        </div>

        {/* Publishing Options */}
        <div className="flex items-center gap-4">
          <div className="flex items-center">
            <input
              type="checkbox"
              id="isDraft"
              checked={formData.isDraft}
              onChange={handleDraftChange}
              className="mr-2"
            />
            <label htmlFor="isDraft">Save as Draft</label>
          </div>

          <div>
            <label className="mr-2">Publish Date:</label>
            <input
              type="date"
              name="publishDate"
              value={formData.publishDate}
              onChange={handleInputChange}
              disabled={formData.isDraft}
              className={`p-2 border rounded-md ${errors.publishDate ? "border-coral-red" : ""}`}
            />
            {errors.publishDate && (
              <p className="text-coral-red text-sm mt-1">{errors.publishDate}</p>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-6 border-t">
          <button
            onClick={() => router.push("/admin/blogs-management")}
            className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-100 disabled:opacity-50"
            aria-label="ui-cancel-blog-edit"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={isSubmitting || isUploading}
            className="px-6 py-2 bg-primary text-white rounded-md hover:bg-blue-600 disabled:opacity-50 flex items-center gap-2"
            aria-label={isSubmitting ? "ui-saving-blog" : blogId ? "ui-update-blog-post" : "ui-create-blog-post"}
          >
            {isSubmitting && <FaSpinner className="animate-spin" />}
            {isSubmitting ? "Saving..." : blogId ? "Update Post" : "Create Post"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddEditBlogScreen;
