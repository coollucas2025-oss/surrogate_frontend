"use client";
import React, { useState, useRef, useEffect, useCallback } from "react";
import { FaTimes, FaUpload, FaImage, FaSpinner, FaTrash } from "react-icons/fa";
import dynamic from "next/dynamic";
import Image from "next/image";
import { toast } from "react-hot-toast";
import {
  createBlogPost,
  updateBlogPost,
  uploadFeaturedImage,
  getAllCategories,
  getAllTags,
} from "@/api/blog";

// Dynamically import the rich text editor with no SSR
const ReactQuill = dynamic(() => import("react-quill-new"), {
  ssr: false,
  loading: () => (
    <div className="h-64 w-full flex items-center justify-center bg-gray-100">
      <FaSpinner className="animate-spin text-gray-500" />
    </div>
  ),
});
import "react-quill-new/dist/quill.snow.css";

interface AddBlogPostModalProps {
  onCancel: () => void;
  onAddBlog: () => void;
  initialData?: any;
}

const AddBlogPostModal: React.FC<AddBlogPostModalProps> = ({
  onCancel,
  onAddBlog,
  initialData,
}) => {
  const [formData, setFormData] = useState({
    title: initialData?.title || "",
    excerpt: initialData?.excerpt || "",
    slug: initialData?.slug || "",
    content: initialData?.content || "",
    seoSchema: initialData?.seoSchema || "",
    featuredImage: initialData?.featuredImage || "",
    categories: initialData?.categories?.map((c) => c.id) || [],
    tags: initialData?.tags?.map((t) => t.id) || [],
    isDraft: initialData ? initialData.status === "Draft" : true,
    publishDate: initialData?.publishDate
      ? new Date(initialData.publishDate).toISOString().split("T")[0]
      : "",
  });

  const [previewImage, setPreviewImage] = useState<string | null>(
    initialData?.featuredImage || null
  );
  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [availableCategories, setAvailableCategories] = useState<any[]>([]);
  const [availableTags, setAvailableTags] = useState<any[]>([]);
  const [isLoadingOptions, setIsLoadingOptions] = useState(false);

  // Reference to Quill editor instance - we use this approach to avoid TypeScript errors
  const quillRef = useRef<any>(null);
  const quillEditorRef = useCallback((node: any) => {
    if (node !== null) {
      quillRef.current = node;
    }
  }, []);

  // Fix Quill dialogs positioning
  useEffect(() => {
    const style = document.createElement("style");
    style.textContent = `
      .ql-tooltip {
        z-index: 9999 !important;
        position: absolute !important;
      }
      .ql-editing .ql-tooltip {
        z-index: 10000 !important;
        position: absolute !important;
        left: 50% !important;
        transform: translateX(-50%) !important;
        top: 100% !important;
        margin-top: 10px !important;
      }
      .ql-tooltip input[type=text] {
        width: 250px !important;
      }
      #quill-editor .ql-container {
        position: relative !important;
      }
    `;
    document.head.appendChild(style);

    return () => {
      document.head.removeChild(style);
    };
  }, []);

  // Inside the component - Image upload handler
  const imageHandler = () => {
    const input = document.createElement("input");
    input.setAttribute("type", "file");
    input.setAttribute("accept", "image/*");
    input.click();

    input.onchange = async () => {
      try {
        if (input.files && input.files[0]) {
          const file = input.files[0];

          // Validate file size
          if (file.size > 5 * 1024 * 1024) {
            toast.error("Image size should be less than 5MB");
            return;
          }

          // Create FormData and upload
          const formData: any = new FormData();
          formData.append("file", file);

          const toastId = toast.loading("Uploading image...");
          const response = await uploadFeaturedImage(formData);

          // Get the image URL from response
          const imageUrl = response.imageUrl;

          // Access the Quill instance safely
          if (quillRef.current) {
            try {
              const editor = quillRef.current.getEditor();
              // Use a safe default if getSelection returns null
              const range = editor.getSelection() || { index: 0 };
              editor.insertEmbed(range.index, "image", imageUrl);
            } catch (error) {
              console.error("Error accessing Quill editor:", error);
              // Fallback - append to content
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

  // Generate slug from title if slug is empty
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

      // Safely access the arrays
      const categoryList = categoriesResponse?.categories || [];
      const tagList = tagsResponse?.tags || [];

      setAvailableCategories(categoryList);
      setAvailableTags(tagList);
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

    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleContentChange = (content: string) => {
    setFormData((prev) => ({ ...prev, content }));

    // Clear error for content field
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
    setFormData((prev: any) => ({ ...prev, isDraft: e.target.checked }));
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file size and type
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
      // Create a form data object
      const formData = new FormData();
      formData.append("file", file);

      // Upload the image
      const response = await uploadFeaturedImage(formData);

      // Set the image URL received from the server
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

    // Validate title
    if (!formData.title.trim()) {
      newErrors.title = "Title is required";
      toast.error("Title is required");
      isValid = false;
    }

    // Validate excerpt
    if (!formData.excerpt.trim()) {
      newErrors.excerpt = "Excerpt is required";
      toast.error("Excerpt is required");
      isValid = false;
    }

    // Validate slug
    if (!formData.slug.trim()) {
      newErrors.slug = "Slug is required";
      toast.error("Slug is required");
      isValid = false;
    } else if (!/^[a-z0-9-]+$/.test(formData.slug)) {
      newErrors.slug = "Slug should contain only lowercase letters, numbers, and hyphens";
      toast.error("Invalid slug format");
      isValid = false;
    }

    // Validate content
    if (!formData.content.trim()) {
      newErrors.content = "Content is required";
      toast.error("Content is required");
      isValid = false;
    }

    // Validate featured image
    if (!formData.featuredImage) {
      newErrors.featuredImage = "Featured image is required";
      toast.error("Featured image is required");
      isValid = false;
    }

    // Validate publish date for non-draft posts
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
      if (initialData?.id) {
        // Update existing blog post
        await updateBlogPost(initialData.id, formData);
        toast.success("Blog post updated successfully");
      } else {
        // Create new blog post
        await createBlogPost(formData);
        toast.success("Blog post created successfully");
      }

      // Call the callback to refresh the list
      onAddBlog();
    } catch (error: any) {
      console.error("Error saving blog post:", error);

      // Handle validation errors from the server
      if (error.response?.data?.error) {
        toast.error(error.response.data.error);
      } else {
        toast.error("Failed to save blog post. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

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

  // Add a debug log and correct initialization in useEffect
  useEffect(() => {
    if (initialData) {
      // Set correct draft status based on the post's status
      if (initialData.status === "Published" || initialData.status === "Scheduled") {
        setFormData((prev) => ({ ...prev, isDraft: false }));
      }
    }
  }, [initialData]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 overflow-y-auto">
      <div className="bg-white rounded-lg shadow-lg w-[800px] max-h-[90vh] overflow-y-auto p-6 m-4">
        <div className="flex justify-between items-center mb-4 sticky -top-7 bg-white z-10 py-4">
          <h2 className="text-xl font-semibold">
            {initialData ? "Edit Blog Post" : "Add New Blog Post"}
          </h2>
          <button
          aria-label="Close"
          onClick={onCancel} className="text-gray-500 hover:text-gray-700">
            <FaTimes size={20} />
          </button>
        </div>

        <div className="space-y-4">
          {/* Featured Image at the top */}
          <div>
            <label className="block font-semibold mb-2">Featured Image*</label>
            <div
              className={`border rounded-md p-4 bg-gray-50 ${
                errors.featuredImage ? "border-coral-red" : ""
              }`}
            >
              {previewImage ? (
                <div className="relative w-full h-[200px] mb-3 group">
                  <Image
                    src={previewImage}
                    alt="Featured image preview"
                    width={200}
                    height={200}
                    className="object-fit-contain w-full h-auto"
                  />
                  <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                    aria-label="Remove image"
                      onClick={handleDeleteImage}
                      className="p-2 bg-coral-red text-white rounded-full hover:bg-red-600"
                      title="Remove image"
                    >
                      <FaTrash />
                    </button>
                  </div>
                </div>
              ) : (
                <div
                  className="w-full h-[200px] flex items-center justify-center border-2 border-dashed border-gray-300 rounded mb-3 bg-gray-100 cursor-pointer hover:bg-gray-200 transition-colors"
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
                >
                  {isUploading ? <FaSpinner className="animate-spin" /> : <FaUpload />}
                  {isUploading ? "Uploading..." : previewImage ? "Change Image" : "Select Image"}
                </button>
                {previewImage && (
                  <button
                    type="button"
                    onClick={handleDeleteImage}
                    className="ml-2 px-4 py-2 bg-red-100 text-red-600 rounded flex items-center gap-2 hover:bg-red-200 transition"
                  >
                    <FaTrash /> Remove
                  </button>
                )}
              </div>
              {errors.featuredImage && (
                <p className="text-coral-red text-sm mt-1">Featured image is required</p>
              )}
            </div>
          </div>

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

          <div>
            <label className="block font-semibold">Content*</label>
            <div className={`border rounded-md ${errors.content ? "border-coral-red" : ""}`}>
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
            </div>
            {errors.content && <p className="text-coral-red text-sm mt-1">{errors.content}</p>}
          </div>

          <div className="mt-8">
            {" "}
            {/* Added top margin */}
            <label className="block font-semibold">SEO Schema (JSON-LD)</label>
            <textarea
              name="seoSchema"
              placeholder="Paste JSON-LD schema here"
              value={formData.seoSchema}
              onChange={handleInputChange}
              className="w-full p-2 border rounded-md font-mono text-sm"
              rows={4}
            />
            <p className="text-gray-500 text-xs mt-1">
              Add structured data to improve SEO (optional)
            </p>
          </div>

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
        </div>

        {/* Actions */}
        <div className="flex justify-end mt-6 space-x-3">
          <button
          aria-label="Cancel"
            onClick={onCancel}
            disabled={isSubmitting}
            className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-100 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
          aria-label="Save post"
            onClick={handleSubmit}
            disabled={isSubmitting || isUploading}
            className="px-4 py-2 bg-primary text-white rounded-md hover:bg-blue-600 disabled:opacity-50 flex items-center gap-2"
          >
            {isSubmitting && <FaSpinner className="animate-spin" />}
            {isSubmitting ? "Saving..." : initialData ? "Update Post" : "Publish Post"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddBlogPostModal;
