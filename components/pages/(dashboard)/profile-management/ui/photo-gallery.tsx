"use client";

import Loading from "@/app/loading";
import Aleart2 from "@/components/common/alerts/aleart-2";
import Button from "@/components/ui/button";
import useMembership from "@/hooks/state/useMembership";
import Image from "next/image";
import { useEffect, useId, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { RiDeleteBinLine } from "react-icons/ri";
import { toast } from "sonner";
import { apiClient, formDataClient, api } from "@/utils/api";
import { useAuth } from "@/app/authProvider";
import { useRouter } from "next/navigation";
import ConfirmationModal from "@/components/Modals/ConfirmationModal";
import { IoChevronBack, IoChevronForward } from "react-icons/io5";

export default function PhotoGallery() {
  const [files, setFiles] = useState([]);
  const [fileErrors, setFileErrors] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const [serverGallery, setServerGallery] = useState([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [fileToDelete, setFileToDelete] = useState(null);
  const [showCarouselModal, setShowCarouselModal] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const { user } = useAuth();
  const { isPremium, isVerified } = useMembership();
  const router = useRouter();

  const isSurrogate = user?.role === "SURROGATE";
  console.log((!isSurrogate && !isPremium), (isSurrogate && !isVerified))

  const {
    control,
    reset,
    setValue,
    handleSubmit,
    formState: { errors, isSubmitting, isSubmitSuccessful },
  } = useForm({
    defaultValues: {
      gallery: [],
    },
  });

  const fileId = useId();

  useEffect(() => {
    const fetchGallery = async () => {
      try {
        setIsLoaded(true);
        const result = await apiClient.get("/users/me/gallery");
        result.data.files ? setServerGallery(result.data.files) : toast.error("No files found.");
      } catch (error) {
        console.error("Error fetching gallery:", error);
        toast.error(error.message || "Failed to load gallery");
      } finally {
        setIsLoaded(false);
      }
    };

    fetchGallery();
  }, [isSubmitSuccessful]);

  const handleFilesChange = (selectedFiles) => {
    const validFiles = [];
    const errors = [];

    if (!selectedFiles || selectedFiles.length === 0) {
      errors.push("Please select at least one image");
      setFileErrors(errors);
      return;
    }

    if (selectedFiles.length + files.length > 5) {
      errors.push("You can only upload up to 5 images.");
    }

    for (const file of selectedFiles) {
      if (file.size > 2 * 1024 * 1024) {
        errors.push(`${file.name} exceeds 2 MB size`);
      } else {
        validFiles.push(file);
      }
    }

    setFileErrors(errors);

    if (validFiles.length > 0 && errors.length === 0) {
      const newFiles = new Set([...files, ...validFiles]);
      const filesArray = [...newFiles];
      setFiles(filesArray);
      setValue("gallery", filesArray, { shouldValidate: true });
    } else if (errors.length > 0) {
      setValue("gallery", [], { shouldValidate: true });
    }
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);

    if (event.dataTransfer.files && event.dataTransfer.files.length > 0) {
      handleFilesChange(event.dataTransfer.files);
    }
  };

  const handleRemoveFile = (index) => {
    const updatedFiles = [...files];
    updatedFiles.splice(index, 1);
    setFiles(updatedFiles);
    setValue("gallery", updatedFiles, { shouldValidate: true });
  };

  const handleVerify = async () => {
    try {
      const res = await api.users.verify();

      const result = res.data;

      window.location = result.url;
    } catch (error) {
      console.log(error);
      toast.error(isSurrogate && !isVerified ?
        "Failed to verify account" :
        !isSurrogate && !isPremium ?
          "Failed to upgrade to premium" :
          "Failed to process your request"
      );
    }
  };

  const onSubmit = async (data) => {
    // if (data.gallery.length === 0) {
    //   toast.error("Please select at least one image");
    //   return;
    // }

    if (isSurrogate && !isVerified) {
      setFiles([]);
      setValue("gallery", [], { shouldValidate: true });
      await handleVerify();
      return;
    }

    if (!isSurrogate && !isPremium) {
      setFiles([]);
      setValue("gallery", [], { shouldValidate: true });
      router.push("/memberships/parent");
      return;
    }

    const formData = new FormData();
    Array.from(data.gallery).forEach((file) => formData.append("files", file as Blob));

    try {
      const result = await formDataClient.post("/users/me/gallery", formData);
      toast.success(result.data?.message || "Files uploaded successfully");
      reset();
      setFiles([]);
    } catch (error) {
      console.error("Error uploading files:", error);
      toast.error(error.message || "Failed to upload files");
      setFiles([]);
      reset();
    }
  };

  const handleRemoveServerFile = async (id) => {
    setFileToDelete(id);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (!fileToDelete) return;

    try {
      const result = await apiClient.delete(`/users/me/gallery/${fileToDelete}`);
      const updatedFiles = serverGallery.filter((file) => file.id !== fileToDelete);
      setServerGallery(updatedFiles);
      toast.success(result.data?.message || "Image deleted successfully");
    } catch (error) {
      console.error("Error deleting image:", error);
      toast.error(error.message || "Failed to delete image");
    } finally {
      setShowDeleteModal(false);
      setFileToDelete(null);
    }
  };

  const cancelDelete = () => {
    setShowDeleteModal(false);
    setFileToDelete(null);
  };

  // Carousel functionality
  const openCarousel = (index) => {
    setCurrentImageIndex(index);
    setShowCarouselModal(true);
  };

  const closeCarousel = () => {
    setShowCarouselModal(false);
    setCurrentImageIndex(0);
  };

  const goToPrevious = () => {
    setCurrentImageIndex((prev) =>
      prev === 0 ? serverGallery.length - 1 : prev - 1
    );
  };

  const goToNext = () => {
    setCurrentImageIndex((prev) =>
      prev === serverGallery.length - 1 ? 0 : prev + 1
    );
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Escape') {
      closeCarousel();
    } else if (event.key === 'ArrowLeft') {
      goToPrevious();
    } else if (event.key === 'ArrowRight') {
      goToNext();
    }
  };

  useEffect(() => {
    if (showCarouselModal) {
      const modalElement = document.querySelector('[data-carousel-modal]') as HTMLElement;
      if (modalElement) {
        modalElement.focus();
      }
    }
  }, [showCarouselModal]);

  if (isLoaded) return <Loading />;

  return (
    <>
      <div className="space-y-10">
        {!isPremium && !isSurrogate && (
          <Aleart2
            title="Do you want to add a photo gallery on your profile?"
            message="Upgrade to Premium now to share more photos!"
          />
        )}

        {isSurrogate && !isVerified && (
          <Aleart2
            title="Do you want to add a photo gallery on your profile?"
            message="Verify your account to add a photo gallery."
          />
        )}

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="space-y-5">
            <div className="space-y-2">
              <label className="text-base md:text-lg text-dark-teal font-medium font-sat leading-[150%]">Photo Gallery</label>
              <label
                htmlFor={fileId}
                className={`border border-dashed h-[156px] grid place-items-center rounded-xl ${isDragging ? "bg-gray-200" : ""}`}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
              >
                <div className="text-center flex items-center flex-col space-y-2">
                  <Image height={42} width={42} src="/images/icons/icon-32.svg" alt="icon" />
                  <p className="text-coral-red font-medium text-sm truncate font-sat">
                    Drop your images here, or browse
                  </p>
                </div>
              </label>
              <Controller
                name="gallery"
                control={control}
                rules={{
                  validate: (value) => ((!isSurrogate && !isPremium) || (isSurrogate && !isVerified))
                    ? true
                    : value.length === 0
                      ? "Please select at least one image"
                      : true
                }}
                render={({ field: { onChange } }) => (
                  <input
                    id={fileId}
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={(e) => {
                      onChange(e.target.files);
                      handleFilesChange(e.target.files);
                    }}
                    className="hidden"
                  />
                )}
              />
              {fileErrors.length > 0 && (
                <div className="text-red-500 space-y-1">
                  {fileErrors.map((error, index) => (
                    <p key={index} className="text-sm">
                      {error}
                    </p>
                  ))}
                </div>
              )}
              {errors.gallery && <p className="text-red text-sm font-sat">{errors.gallery.message}</p>}
            </div>

            {/* selected files */}
            {files.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-base md:text-lg text-dark-teal font-medium font-sat leading-[150%]">Selected files:</h4>
                <div className="space-y-2">
                  {Array.from(files).map((file, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between py-[7px] px-3 bg-slate-200 rounded"
                    >
                      <span className="text-sm truncate font-sat text-dark-teal">
                        {file.name} ({(file.size / (1024 * 1024)).toFixed(2)} MB)
                      </span>
                      <button
                        aria-label="ui-delete-file"
                        type="button"
                        onClick={() => handleRemoveFile(index)}
                        className="text-coral-red font-medium font-sat"
                      >
                        <RiDeleteBinLine size={18} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="pt-3">
              <Button
                aria-label="ui-upload-files"
                type="submit"
                variant="danger"
                className="h-[48px] text-white font-sat font-medium flex justify-center items-center md:items-center w-full md:w-auto"
                disabled={isSubmitting}
              >
                {
                  isSubmitting ?
                    !isSurrogate && !isPremium || isSurrogate && !isVerified ?
                      "Processing..." :
                      "Uploading..." :
                    !isSurrogate && !isPremium ?
                      "UPGRADE TO PREMIUM" :
                      isSurrogate && !isVerified ?
                        "VERIFY YOUR ACCOUNT" :
                        "UPLOAD FILES"
                }
              </Button>
            </div>
          </div>
        </form>

        {/* server gallery */}
        {serverGallery.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-base md:text-lg text-dark-teal font-medium font-sat leading-[150%]">Your Gallery</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
              {serverGallery.map((file, index) => (
                <div key={file.id} className="border rounded-xl overflow-hidden relative group cursor-pointer">
                  <Image
                    src={file.url}
                    alt="gallery"
                    className="w-full h-full aspect-square object-cover"
                    width={300}
                    height={300}
                    quality={90}
                    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    onClick={() => openCarousel(index)}
                  />
                  {/* Click to enlarge indicator */}
                  <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all duration-200 flex items-center justify-center pointer-events-none">
                    <div className="bg-white bg-opacity-90 rounded-lg px-3 py-2 opacity-0 group-hover:opacity-100 transition-all duration-200 transform scale-95 group-hover:scale-100 shadow-lg">
                      <div className="flex items-center space-x-2 text-gray-800">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                        <span className="text-sm font-medium font-sat">Click to enlarge</span>
                      </div>
                    </div>
                  </div>
                  <button
                    aria-label="ui-delete-image"
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemoveServerFile(file.id);
                    }}
                    className="absolute top-2 right-2 bg-coral-red text-white p-1 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <RiDeleteBinLine size={18} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Confirmation Modal */}
      {showDeleteModal && (
        <ConfirmationModal
          title="Delete Image"
          description="Are you sure you want to delete this image? This action cannot be undone."
          confirmButtonText="Delete"
          cancelButtonText="Cancel"
          loadingText="Deleting..."
          onConfirm={confirmDelete}
          onCancel={cancelDelete}
        />
      )}

      {/* Carousel Modal */}
      {showCarouselModal && serverGallery.length > 0 && (
        <div
          className="fixed inset-0 bg-black bg-opacity-90 z-50 flex items-center justify-center p-4"
          onClick={closeCarousel}
          onKeyDown={handleKeyDown}
          tabIndex={0}
          data-carousel-modal
        >
          <div className="relative max-w-4xl max-h-full w-full h-full flex items-center justify-center">
            {/* Main Image */}
            <div className="relative w-full h-full flex items-center justify-center">
              <Image
                src={serverGallery[currentImageIndex].url}
                alt={`Gallery image ${currentImageIndex + 1}`}
                className="max-w-full max-h-full object-contain"
                width={800}
                height={600}
                quality={95}
                priority={true}
                sizes="(max-width: 768px) 100vw, (max-width: 1024px) 80vw, 60vw"
              />
            </div>

            {/* Navigation Arrows */}
            {serverGallery.length > 1 && (
              <>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    goToPrevious();
                  }}
                  className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-white bg-opacity-80 hover:bg-opacity-100 text-gray-800 p-3 rounded-full shadow-lg transition-all duration-200 hover:scale-110"
                  aria-label="Previous image"
                >
                  <IoChevronBack size={24} />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    goToNext();
                  }}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-white bg-opacity-80 hover:bg-opacity-100 text-gray-800 p-3 rounded-full shadow-lg transition-all duration-200 hover:scale-110"
                  aria-label="Next image"
                >
                  <IoChevronForward size={24} />
                </button>
              </>
            )}

            {/* Image Counter */}
            {serverGallery.length > 1 && (
              <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-black bg-opacity-50 text-white px-4 py-2 rounded-full">
                {currentImageIndex + 1} / {serverGallery.length}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
