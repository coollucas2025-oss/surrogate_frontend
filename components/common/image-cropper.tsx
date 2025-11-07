"use client";

import { useEffect, useRef, useState } from "react";
import ReactCrop, { centerCrop, makeAspectCrop } from "react-image-crop";
import "react-image-crop/dist/ReactCrop.css";
import Button from "@/components/ui/button";
import { cn, dataURLToFile } from "@/lib/utils";
import { FiUpload } from "react-icons/fi";
import { Dialog, DialogPanel } from "@headlessui/react";
import Image from "next/image";
import { IoCameraOutline } from "react-icons/io5";
import { toast } from "sonner";
import { useCloudinaryUpload } from "@/hooks/useCloudinaryUpload";
import { X } from "lucide-react";

interface ImageCropperProps {
  initialImage?: string;
  onImageUploaded?: (url: string) => void;
  folder?: string;
  shape?: "square" | "circle";
  title?: string;
  description?: string;
  className?: string;
  maxSize?: number; // in MB
  aspect?: number;
  dropzoneText?: string;
  buttonText?: string;
  error?: string;
  onUploadStarted?: () => void;
}

export default function ImageCropper({
  initialImage,
  onImageUploaded,
  folder = "uploads",
  shape = "square",
  title,
  description,
  className,
  maxSize = 2,
  aspect = 1,
  dropzoneText = "Drop your image here, or browse",
  buttonText = "SAVE CROPPED IMAGE",
  error,
  onUploadStarted
}: ImageCropperProps) {
  const [file, setFile] = useState<File | null>(null);
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [croppedImage, setCroppedImage] = useState<string | null>(initialImage);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [fileError, setFileError] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement>(null);


  const { upload, uploading } = useCloudinaryUpload();

  const [crop, setCrop] = useState(null);
  const [completedCrop, setCompletedCrop] = useState(null);
  const imageRef = useRef(null);
  const canvasRef = useRef(null);

  const MIN_DIMENSION = 150;

  const [hasSelectedNewImage, setHasSelectedNewImage] = useState<boolean>(false);

  useEffect(() => {
    setCroppedImage(initialImage);
  }, [initialImage]);

  // Handle file selection
  const handleFileChange = (file: File) => {
    if (!file) {
      setFileError("Please select an image file");
      return;
    }

    // Get file size in MB for display
    const fileSizeMB = (file.size / (1024 * 1024)).toFixed(2);
    // console.log(`File size: ${fileSizeMB} MB, Max allowed: ${maxSize} MB`);

    // Check file size (convert maxSize from MB to bytes)
    if (file.size > maxSize * 1024 * 1024) {
      const errorMsg = `File is too large. Please select an image smaller than ${maxSize} MB. Current size: ${fileSizeMB} MB`;
      setFileError(errorMsg);
      toast.error(errorMsg);
      return;
    }

    // Clear any previous errors
    setFileError("");

    // Save the file for later use
    setFile(file);

    // Generate object URL for the modal
    setImageSrc(URL.createObjectURL(file));
    setHasSelectedNewImage(true);

    // Open the crop modal
    setIsModalOpen(true);
  };

  // Handle drag and drop events
  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) {
      handleFileChange(file);
    } else {
      setFileError("No file dropped");
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  const handleImageSelected = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    handleFileChange(file);
  };

  const handleUpload = async (croppedImageData: string) => {
    if (!croppedImageData) {
      toast.error("Please select and crop an image before uploading");
      return null;
    }

    try {
      // If onImageUploaded is provided with other components expecting cloud URLs
      if (onImageUploaded) {
        // Check if the caller expects a cloud URL (like in profile forms) or a direct data URL (like in listing forms)
        // We'll use the presence of folder param to determine if cloud upload is needed
        if (folder && folder !== "uploads") {
          // This is likely a profile form that expects a cloud URL
          const file = dataURLToFile(croppedImageData, "profile");

          // Check file size again before upload
          const fileSizeMB = (file.size / (1024 * 1024)).toFixed(2);
          // console.log(`Cropped file size: ${fileSizeMB} MB, Max allowed: ${maxSize} MB`);

          if (file.size > maxSize * 1024 * 1024) {
            const errorMsg = `Cropped image is too large. Please select an image smaller than ${maxSize} MB. Current size: ${fileSizeMB} MB`;
            toast.error(errorMsg);
            return null;
          }

          // console.log(`Uploading file to Cloudinary folder: ${folder}`);
          // Notify parent component that upload is starting
          onUploadStarted && onUploadStarted();

          const cloudinaryUrl = await upload(file, folder);

          if (cloudinaryUrl) {
            // console.log("Upload successful, URL:", cloudinaryUrl);
            onImageUploaded(cloudinaryUrl);
            toast.success("Image uploaded successfully");
            return cloudinaryUrl;
          } else {
            console.error("Upload failed: No URL returned from Cloudinary");
            toast.error("Upload failed. Please try again with a different image.");
            return null;
          }
        } else {
          // This is likely a listing form that expects a data URL
          onImageUploaded(croppedImageData);
          return croppedImageData;
        }
      }

      // Default case (no callback provided)
      onUploadStarted && onUploadStarted();
      const file = dataURLToFile(croppedImageData, "profile");
      const cloudinaryUrl = await upload(file, folder);
      toast.success("Image uploaded successfully");
      return cloudinaryUrl;
    } catch (error) {
      console.error("Upload failed:", error);
      let errorMessage = "Failed to upload image. ";

      if (error.response) {
        console.error("Server response:", error.response);
        if (error.response.data?.message) {
          errorMessage += error.response.data.message;
        } else if (error.response.status === 413) {
          errorMessage = "Image file is too large. Please select a smaller image.";
        } else if (error.response.status >= 500) {
          errorMessage = "Server error. Please try again in a few moments.";
        } else {
          errorMessage = "Upload failed. Please try again.";
        }
      } else if (error.message) {
        if (error.message.includes('network') || error.message.includes('fetch')) {
          errorMessage = "Network error. Please check your connection and try again.";
        } else if (error.message.includes('timeout')) {
          errorMessage = "Upload timed out. Please try with a smaller image.";
        } else {
          errorMessage += error.message;
        }
      } else {
        errorMessage = "Upload failed. Please try again with a different image.";
      }

      toast.error(errorMessage);
      return null;
    }
  };

  function onImageLoad(e) {
    const { naturalWidth: width, naturalHeight: height } = e.currentTarget;
    imageRef.current = e.currentTarget;

    // Calculate initial crop area (centered, respecting aspect ratio)
    const cropWidth = Math.min((MIN_DIMENSION / width) * 400, 200); // Limit to 80% of the image width

    const initialCrop = centerCrop(
      makeAspectCrop(
        {
          unit: "%",
          width: cropWidth,
        },
        aspect,
        width,
        height
      ),
      width,
      height
    );

    setCrop(initialCrop);
    setCompletedCrop(initialCrop);
  }

  // Check image dimensions
  const checkImageDimensions = (imageElement) => {
    return new Promise((resolve, reject) => {
      const minWidth = 150;
      const minHeight = 150;

      if (imageElement.naturalWidth < minWidth || imageElement.naturalHeight < minHeight) {
        reject({
          type: 'dimensions',
          message: `Your image is too small. Please select an image that is at least ${minWidth}x${minHeight} pixels.`,
          details: `Current size: ${imageElement.naturalWidth}x${imageElement.naturalHeight}px`
        });
      } else {
        resolve(true);
      }
    });
  };

  async function saveCroppedImage() {
    if (!hasSelectedNewImage) {
      setIsModalOpen(false);
      return;
    }

    if (!completedCrop || !imageRef.current || !canvasRef.current) {
      toast.error("Please select an area to crop from your image");
      return;
    }

    try {
      // Check image dimensions first
      await checkImageDimensions(imageRef.current);

      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");
      const image = imageRef.current;

      const scaleX = image.naturalWidth / image.width;
      const scaleY = image.naturalHeight / image.height;

      canvas.width = completedCrop.width * scaleX;
      canvas.height = completedCrop.height * scaleY;

      if (shape === "circle") {
        ctx.beginPath();
        ctx.arc(
          canvas.width / 2,
          canvas.height / 2,
          Math.min(canvas.width, canvas.height) / 2,
          0,
          2 * Math.PI
        );
        ctx.clip();
      }

      const pixelCrop = {
        x: completedCrop.x * scaleX,
        y: completedCrop.y * scaleY,
        width: completedCrop.width * scaleX,
        height: completedCrop.height * scaleY,
      };

      ctx.drawImage(
        image,
        pixelCrop.x,
        pixelCrop.y,
        pixelCrop.width,
        pixelCrop.height,
        0,
        0,
        canvas.width,
        canvas.height
      );

      const croppedImageData = canvas.toDataURL("image/png");
      setCroppedImage(croppedImageData);
      onImageUploaded && await handleUpload(croppedImageData);
      setHasSelectedNewImage(false);
      setIsModalOpen(false);
    } catch (error) {
      console.error("Error processing image:", error);

      // Handle different types of errors with user-friendly messages
      if (error.type === 'dimensions') {
        toast.error(error.message);
      } else if (error.message && error.message.includes('dimensions too small')) {
        // Fallback for old error format
        toast.error("Your image is too small. Please select an image that is at least 100x100 pixels.");
      } else if (error.message && error.message.includes('canvas')) {
        toast.error("Unable to process the image. Please try selecting a different image.");
      } else if (error.message && error.message.includes('drawImage')) {
        toast.error("Image processing failed. Please try with a different image or check the file format.");
      } else {
        toast.error("Failed to process image. Please try again with a different image.");
      }
    }
  }

  // Handle click on the dropzone
  const handleDropzoneClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  return (
    <div className={cn("flex flex-col gap-3 font-sat", className)}>
      <div className="flex flex-col gap-2 justify-center items-center">
        {title && <p className="text-sm font-bold">{title}</p>}
        {description && <p className="text-xs text-center text-gray-500">{description}</p>}

        <div className="flex flex-col items-center gap-4">
          {/* Circular Dropzone with Preview */}
          <div
            onClick={handleDropzoneClick}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            className={cn(
              "relative cursor-pointer w-[144px] h-[144px] rounded-full",
              "border-2 border-dashed border-coral-red flex items-center justify-center",
              "transition-all duration-300 hover:border-bright-turquoise",
              croppedImage ? "bg-transparent" : "bg-gray-50"
            )}
          >
            {croppedImage ? (
              <Image
                height={144}
                width={144}
                src={croppedImage}
                alt="preview"
                className={cn(
                  "h-full w-full object-cover rounded-full",
                  // shape === "circle" ? "rounded-full" : "rounded-md"
                )}
              />
            ) : (
              <div className="text-center flex items-center flex-col space-y-2 p-4">
                <IoCameraOutline size={32} className="text-coral-red" />
                <p className="text-coral-red font-medium text-xs text-center">
                  {dropzoneText}
                </p>
              </div>
            )}

            {/* Overlay on hover */}
            <div className={cn(
              "absolute inset-0 bg-black bg-opacity-30 rounded-full flex items-center justify-center",
              "opacity-0 hover:opacity-100 transition-opacity duration-300",
              !croppedImage && "hidden"
            )}>
              <p className="text-white text-xs font-medium">Change Image</p>
            </div>

            {/* Hidden file input */}
            <input
              type="file"
              accept="image/*"
              ref={fileInputRef}
              hidden
              onChange={handleImageSelected}
            />
          </div>

          {/* Error message */}
          {(fileError || error) && (
            <p className="text-sm text-coral-red">{fileError || error}</p>
          )}
        </div>
      </div>

      {/* Cropper Modal */}
      <Dialog
        open={isModalOpen}
        as="div"
        className="relative z-[100] focus:outline-none"
        onClose={() => setIsModalOpen(false)}
      >
        {/* Backdrop */}
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm z-[100]" aria-hidden="true" />

        {/* Modal container */}
        <div className="fixed inset-0 z-[100] w-screen overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4">
            <DialogPanel
              transition
              className="relative bg-white w-full max-w-md rounded-xl ui-shadow p-6 backdrop-blur-2xl duration-500 ease-out data-[closed]:transform-[scale(95%)] data-[closed]:opacity-0"
            >
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between">
                  <h6 className="font-cab text-[#002D40] text-[22px] font-bold leading-[120%] md:text-[32px] max-w-full">Edit your image</h6>

                  <button
                    onClick={() => setIsModalOpen(false)}
                    className=" text-gray-600 hover:text-gray-800 transition"
                  >
                    <X className="w-[24px] h-[24px] text-[#002D40] mt-1" />
                  </button>
                </div>

                {imageSrc ? (
                  <div className="flex flex-col gap-4">
                    <div className="max-h-[60vh] overflow-auto">
                      <ReactCrop
                        crop={crop}
                        onChange={(c) => setCrop(c)}
                        onComplete={(c) => setCompletedCrop(c)}
                        aspect={aspect}
                        keepSelection={true}
                        circularCrop={shape === "circle"}
                        className="rounded-md overflow-hidden w-full"
                      >
                        <Image
                          alt="cropped"
                          src={imageSrc}
                          onLoad={onImageLoad}
                          width={500}
                          height={500}
                          className="w-full max-w-full object-cover"
                        />
                      </ReactCrop>
                    </div>

                    <canvas ref={canvasRef} className="hidden-element" />

                    <div className="text-center">
                      <label className="cursor-pointer text-bright-turquoise inline-flex items-center gap-2 font-sat justify-center">
                        Change Photo <FiUpload />
                        <input
                          hidden
                          type="file"
                          accept="image/*"
                          onChange={handleImageSelected}
                        />
                      </label>
                    </div>

                    <Button
                      type="button"
                      variant="danger"
                      className="w-full shadow-md font-sat font-medium"
                      onClick={saveCroppedImage}
                      disabled={uploading}
                    >
                      {uploading ? "Saving..." : buttonText}
                    </Button>
                  </div>
                ) : (
                  <div className="w-full h-[250px] border rounded-md flex items-center justify-center">
                    <p className="text-gray-400">Select an image to crop</p>
                  </div>
                )}
              </div>
            </DialogPanel>
          </div>
        </div>
      </Dialog>
    </div>
  );
}