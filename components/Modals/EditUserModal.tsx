"use client";
import React, { useState, useEffect } from "react";
import { FaTimes, FaGlobeAmericas } from "react-icons/fa";
import { RiDeleteBinLine } from "react-icons/ri";
import {
  updateUser,
  updateUserMembership,
  verifySurrogate,
  getUserById,
  getUserGallery,
  uploadUserGallery,
  deleteUserGalleryFile,
} from "@/api/admin";
import { toast } from "sonner";
import Select, { components } from "react-select";
import moment from "moment";
import { State } from "country-state-city";
import CountryFlag from "@/components/common/country-flag";
import ImageCropper from "@/components/common/image-cropper";
import Image from "next/image";
import {
  relationshipOptions,
  surrogacyTypeOption,
  whetherOption,
  heightOptions,
  weightOptions,
  helpWillingnessOption,
  whenPlanOption,
  howMuchContactOptions,
  usCanadaCountryOptions,
  usCanadaWorldwideOptions,
  allCountryOptions,
  groupMap,
  journeyMap,
  journeyOption,
  matchingMap,
  matchingOption,
  membershipMap,
  membershipOption,
  operatingTimeMap,
  operatingTimeOption,
  roleOptions,
  serviceMap,
  serviceOption,
  whetherMap,
} from "@/data/data";

interface User {
  id: number;
  email: string;
  firstName?: string;
  lastName?: string;
  country?: string;
  state?: string;
  about?: string;
  membership?: string | string[]; // Allow both string and string array for agencies
  isVerified?: boolean;
  isBlocked?: boolean;
  phone?: string;
  registrationDate?: string;
  lastLogin?: string;
  role?: string;
  parentId?: number;
  surrogateId?: number;
  agencyId?: number;
  profile?: any; // For holding complete profile data

  // Common fields for all user types
  socialMedia?: any;

  // Fields for Surrogate
  dateOfBirth?: string;
  relationshipStatus?: string;
  height?: string;
  weight?: string;
  hasChildren?: boolean;
  smoke?: boolean;
  travelWillingness?: boolean;

  // Contact fields
  contactEmail?: string;
  facebook?: string;
  instagram?: string;
  website?: string;

  // Avatar/Profile picture
  avatar?: string;

  // Surrogate specific fields
  surrogacyType?: string;
  intendedParentsLocation?: string;
  helpWillingness?: string;
  isFirstSurrogacy?: boolean;
  isAgencyInvolved?: boolean;
  whenPlan?: string;
  carryingMultiples?: boolean;
  hasSupportSystem?: boolean;
  howMuchContact?: string;

  // Parent specific fields
  hasFrozenEmbryos?: boolean;
  surrogateLocation?: string;

  // Agency specific fields
  name?: string;
  group?: string;
  services?: string[];
  matching?: number;
  journey?: number;
  operatingTime?: number;
  workInternational?: boolean;
}

interface EditUserModalProps {
  user: User | null;
  onCancel: () => void;
  onSave: () => void;
}

const EditUserModal: React.FC<EditUserModalProps> = ({ user, onCancel, onSave }) => {
  const [loading, setLoading] = useState(false);
  const [userData, setUserData] = useState<(User & { userId?: string | null }) | null>(null);
  const [membershipData, setMembershipData] = useState<{
    membershipType: string | string[];
    membershipStatus: string;
  }>({
    membershipType: "",
    membershipStatus: "",
  });
  const [fetchingDetails, setFetchingDetails] = useState(false);
  const [activeTab, setActiveTab] = useState("basic");
  const [states, setStates] = useState<any[]>([]);
  const [galleryImages, setGalleryImages] = useState<string[]>([]);

  // Gallery management state
  const [galleryFiles, setGalleryFiles] = useState<any[]>([]);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [fileErrors, setFileErrors] = useState<string[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [galleryLoading, setGalleryLoading] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);

  useEffect(() => {
    if (user) {
      setUserData(user);
      setMembershipData({
        membershipType: user.membership || "",
        membershipStatus: "ACTIVE",
      });

      // Fetch complete user data if we only have the basic data
      if (!user.profile && user.id) {
        fetchUserDetails(user.id);
      }
    }
  }, [user]);

  // Initialize states based on country when userData changes
  useEffect(() => {
    if (userData?.country) {
      // Find country object
      const countryOption = getCountryOptions().find((option) => option.value === userData.country);

      if (countryOption?.isoCode) {
        // Load states for the selected country
        const statesList = State.getStatesOfCountry(countryOption.isoCode);
        setStates(
          statesList.map((state) => ({
            value: state.name,
            label: state.name,
          }))
        );
      }
    }
  }, [userData?.country]);

  const fetchUserDetails = async (userId: number) => {
    try {
      setFetchingDetails(true);
      const response = await getUserById(userId);

      // Merge profile data with basic user data
      if (response.user) {
        const profileData = response.user.profile || {};

        setUserData((prevData) => ({
          ...prevData,
          ...profileData,
          profile: profileData,
          firstName: profileData.firstName || prevData?.firstName,
          lastName: profileData.lastName || prevData?.lastName,
          country: profileData.country || prevData?.country,
          state: profileData.state || prevData?.state,
          phone: profileData.phone || prevData?.phone,
          contactEmail: profileData.contactEmail || prevData?.contactEmail,
          about: profileData.about || prevData?.about,

          // Additional fields that might be in the profile
          dateOfBirth: profileData.dateOfBirth
            ? moment(profileData.dateOfBirth).format("YYYY-MM-DD")
            : "",
          relationshipStatus: profileData.relationshipStatus || "",
          height: profileData.height || "",
          weight: profileData.weight || "",
          hasChildren: profileData.hasChildren,
          smoke: profileData.smoke,
          travelWillingness: profileData.travelWillingness,

          // Contact fields (extracted from socialMedia JSON)
          facebook: profileData.socialMedia?.facebook || "",
          instagram: profileData.socialMedia?.instagram || "",
          website: profileData.socialMedia?.website || "",
          avatar: profileData.avatar || "",

          // Surrogate specific fields
          surrogacyType: profileData.surrogacyType || "",
          intendedParentsLocation: profileData.intendedParentsLocation || "",
          helpWillingness: profileData.helpWillingness || "",
          isFirstSurrogacy: profileData.isFirstSurrogacy,
          isAgencyInvolved: profileData.isAgencyInvolved,
          whenPlan: profileData.whenPlan || "",
          carryingMultiples: profileData.carryingMultiples,
          hasSupportSystem: profileData.hasSupportSystem,
          howMuchContact: profileData.howMuchContact || "",

          // Parent specific fields
          hasFrozenEmbryos: profileData.hasFrozenEmbryos,
          surrogateLocation: profileData.surrogateLocation || "",

          // Agency specific fields
          name: profileData.name || "",
          group: profileData.group || "",
          services: profileData.services || [],
          matching: profileData.matching || 0,
          journey: profileData.journey || 0,
          operatingTime: profileData.operatingTime || 0,
          workInternational: profileData.workInternational,
        }));
      }
    } catch (error) {
      console.error("Error fetching user details:", error);
      toast.error("Failed to load complete user data");
    } finally {
      setFetchingDetails(false);
    }
  };

  // Gallery management functions
  const fetchGallery = async () => {
    if (!userData?.id) return;

    try {
      setGalleryLoading(true);
      const response = await getUserGallery(userData.userId);
      setGalleryFiles(response.files || []);
    } catch (error) {
      console.error("Error fetching gallery:", error);
      toast.error("Failed to load gallery");
    } finally {
      setGalleryLoading(false);
    }
  };

  console.log("userData", userData);

  const handleFilesChange = (selectedFiles: FileList | null) => {
    if (!selectedFiles || selectedFiles.length === 0) {
      setFileErrors(["Please select at least one image"]);
      return;
    }

    const validFiles: File[] = [];
    const errors: string[] = [];

    if (selectedFiles.length + galleryFiles.length > 5) {
      errors.push("Maximum 5 images allowed. Please remove some existing images first.");
    }

    for (const file of Array.from(selectedFiles)) {
      if (file.size > 2 * 1024 * 1024) {
        errors.push(`${file.name} exceeds 2 MB size limit`);
      } else if (!file.type.startsWith("image/")) {
        errors.push(`${file.name} is not a valid image file`);
      } else {
        validFiles.push(file);
      }
    }

    setFileErrors(errors);

    if (validFiles.length > 0 && errors.length === 0) {
      setSelectedFiles(validFiles);
    } else {
      setSelectedFiles([]);
    }
  };

  const handleDrop = (event: React.DragEvent) => {
    event.preventDefault();
    setIsDragging(false);

    if (event.dataTransfer.files && event.dataTransfer.files.length > 0) {
      handleFilesChange(event.dataTransfer.files);
    }
  };

  const handleRemoveSelectedFile = (index: number) => {
    const updatedFiles = [...selectedFiles];
    updatedFiles.splice(index, 1);
    setSelectedFiles(updatedFiles);
  };

  const handleUploadGallery = async () => {
    if (!userData?.id || selectedFiles.length === 0) return;

    try {
      setUploadingGallery(true);
      await uploadUserGallery(userData.userId, selectedFiles);
      toast.success("Images uploaded successfully");
      setSelectedFiles([]);
      setFileErrors([]);
      fetchGallery(); // Refresh gallery
    } catch (error) {
      console.error("Error uploading gallery:", error);
      toast.error("Failed to upload images");
    } finally {
      setUploadingGallery(false);
    }
  };

  const handleRemoveGalleryFile = async (fileId: number) => {
    if (!userData?.id) return;

    if (confirm("Are you sure you want to delete this image?")) {
      try {
        await deleteUserGalleryFile(userData.userId, fileId);
        toast.success("Image deleted successfully");
        fetchGallery(); // Refresh gallery
      } catch (error) {
        console.error("Error deleting image:", error);
        toast.error("Failed to delete image");
      }
    }
  };

  // Fetch gallery when user data is loaded and gallery tab is active
  useEffect(() => {
    if (userData?.id && activeTab === "gallery") {
      fetchGallery();
    }
  }, [userData?.id, activeTab]);

  // Function to get appropriate country options based on user role
  const getCountryOptions = () => {
    if (!userData) return [];

    switch (userData.role) {
      case "SURROGATE":
      case "AGENCY":
        return usCanadaCountryOptions;
      case "PARENT":
      default:
        return allCountryOptions;
    }
  };

  // Function to handle country change and update states
  const handleCountryChange = (selectedCountry: any) => {
    if (selectedCountry && selectedCountry.isoCode) {
      const statesList = State.getStatesOfCountry(selectedCountry.isoCode);
      setStates(
        statesList.map((state) => ({
          value: state.name,
          label: state.name,
        }))
      );

      // Clear the state when country changes
      setUserData({
        ...userData!,
        country: selectedCountry.value,
        state: "",
      });
    }
  };

  if (!userData) return null;

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setUserData({
      ...userData,
      [name]: value,
    });
  };

  const handleSelectChange = (name: string, selectedOption: any) => {
    setUserData({
      ...userData,
      [name]: selectedOption ? selectedOption.value : "",
    });
  };

  const handleBooleanChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = e.target;
    setUserData({
      ...userData,
      [name]: checked,
    });
  };

  const handleMembershipChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const { name, value } = e.target;
    setMembershipData({
      ...membershipData,
      [name]: value,
    });
  };

  const handleAvatarUpload = (imageUrl: string) => {
    setUserData((prev) => ({ ...prev!, avatar: imageUrl }));
  };

  // const handleToggleVerification = async () => {
  //   if (!userData || userData.role !== "SURROGATE") return;

  //   try {
  //     setLoading(true);
  //     await verifySurrogate(userData.id, !userData.isVerified);
  //     setUserData({
  //       ...userData,
  //       isVerified: !userData.isVerified,
  //     });
  //     toast.success(userData.isVerified ? "Verification removed" : "User verified successfully");
  //   } catch (error) {
  //     console.error("Error updating verification status:", error);
  //     toast.error("Failed to update verification status");
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!userData) return;

    setLoading(true);

    try {
      // Create a copy of userData without email if it hasn't changed
      const userDataToUpdate = { ...userData };

      // If the email hasn't changed from the original, don't include it in the update
      if (user && user.email === userDataToUpdate.email) {
        delete userDataToUpdate.email;
      }

      // Make sure role is included
      if (user && user.role) {
        userDataToUpdate.role = user.role;
      }

      // Determine the correct user ID to use (not the profile ID)
      const targetId = userData?.userId || userData.id;

      // Update basic user data using the correct user ID
      await updateUser(targetId, userDataToUpdate);

      // Only update membership if changed and a valid membership type is selected

      console.log(
        "user?.membership",
        user?.membership,
        "membershipData.membershipType",
        membershipData.membershipType
      );
      if (user?.membership !== membershipData.membershipType && membershipData.membershipType) {
        console.log("updating membership");
        await updateUserMembership(targetId, membershipData);
      }

      toast.success("User updated successfully");
      onSave();
    } catch (error) {
      console.error("Error updating user:", error);
      toast.error("Failed to update user");
    } finally {
      setLoading(false);
    }
  };

  // Get the correct title based on user role
  const getUserTitle = () => {
    switch (userData.role) {
      case "SURROGATE":
        return "Edit Surrogate";
      case "PARENT":
        return "Edit Parent";
      case "AGENCY":
        return "Edit Agency";
      default:
        return "Edit User";
    }
  };

  // Function to find the corresponding option for select inputs
  const findOption = (options: any[], value: any) => {
    return options.find((option) => option.value === value) || null;
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-2 sm:p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[95vh] sm:max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white z-10">

          <div className="flex justify-between items-center p-4 sm:p-6 border-b">
            <h2 className="text-lg sm:text-xl font-semibold">{getUserTitle()}</h2>
            <button
              aria-label="Close"
              onClick={onCancel} className="text-gray-400 hover:text-gray-600 p-1">
              <FaTimes className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          </div>
          <div className="mb-6 border-b">
            <div className="flex overflow-x-auto scrollbar-hide space-x-1 sm:space-x-4 pb-2">
              <button
                type="button"
                className={`flex-shrink-0 px-2 sm:px-4 py-2 text-xs sm:text-sm font-medium transition-colors ${activeTab === "basic"
                  ? "border-b-2 border-primary text-primary"
                  : "text-gray-500 hover:text-gray-700"
                  }`}
                onClick={() => setActiveTab("basic")}
              >
                Basic Info
              </button>
              {userData.role !== "AGENCY" && (
                <button
                  aria-label="Profile details"
                  type="button"
                  className={`flex-shrink-0 px-2 sm:px-4 py-2 text-xs sm:text-sm font-medium transition-colors ${activeTab === "profile"
                    ? "border-b-2 border-primary text-primary"
                    : "text-gray-500 hover:text-gray-700"
                    }`}
                  onClick={() => setActiveTab("profile")}
                >
                  <span className="hidden sm:inline">Profile Details</span>
                  <span className="sm:hidden">Profile</span>
                </button>
              )}
              <button
                aria-label="Contact details"
                type="button"
                className={`flex-shrink-0 px-2 sm:px-4 py-2 text-xs sm:text-sm font-medium transition-colors ${activeTab === "contact"
                  ? "border-b-2 border-primary text-primary"
                  : "text-gray-500 hover:text-gray-700"
                  }`}
                onClick={() => setActiveTab("contact")}
              >
                <span className="hidden sm:inline">Contact Details</span>
                <span className="sm:hidden">Contact</span>
              </button>
              <button
                aria-label="Gallery"
                type="button"
                className={`flex-shrink-0 px-2 sm:px-4 py-2 text-xs sm:text-sm font-medium transition-colors ${activeTab === "gallery"
                  ? "border-b-2 border-primary text-primary"
                  : "text-gray-500 hover:text-gray-700"
                  }`}
                onClick={() => setActiveTab("gallery")}
              >
                Gallery
              </button>
              {userData.role === "SURROGATE" && (
                <button
                  aria-label="Surrogacy information"
                  type="button"
                  className={`flex-shrink-0 px-2 sm:px-4 py-2 text-xs sm:text-sm font-medium transition-colors ${activeTab === "surrogacy"
                    ? "border-b-2 border-primary text-primary"
                    : "text-gray-500 hover:text-gray-700"
                    }`}
                  onClick={() => setActiveTab("surrogacy")}
                >
                  <span className="hidden sm:inline">Surrogacy Information</span>
                  <span className="sm:hidden">Surrogacy</span>
                </button>
              )}
              {userData.role === "PARENT" && (
                <button
                  aria-label="Surrogacy information"
                  type="button"
                  className={`flex-shrink-0 px-2 sm:px-4 py-2 text-xs sm:text-sm font-medium transition-colors ${activeTab === "surrogacy"
                    ? "border-b-2 border-primary text-primary"
                    : "text-gray-500 hover:text-gray-700"
                    }`}
                  onClick={() => setActiveTab("surrogacy")}
                >
                  <span className="hidden sm:inline">Surrogacy Information</span>
                  <span className="sm:hidden">Surrogacy</span>
                </button>
              )}
              {userData.role === "AGENCY" && (
                <button
                  aria-label="Agency details"
                  type="button"
                  className={`flex-shrink-0 px-2 sm:px-4 py-2 text-xs sm:text-sm font-medium transition-colors ${activeTab === "agency"
                    ? "border-b-2 border-primary text-primary"
                    : "text-gray-500 hover:text-gray-700"
                    }`}
                  onClick={() => setActiveTab("agency")}
                >
                  <span className="hidden sm:inline">Agency Details</span>
                  <span className="sm:hidden">Agency</span>
                </button>
              )}

              {userData.role !== "SURROGATE" && (
                <button
                  aria-label="Membership"
                  type="button"
                  className={`flex-shrink-0 px-2 sm:px-4 py-2 text-xs sm:text-sm font-medium transition-colors ${activeTab === "membership"
                    ? "border-b-2 border-primary text-primary"
                    : "text-gray-500 hover:text-gray-700"
                    }`}
                  onClick={() => setActiveTab("membership")}
                >
                  Membership
                </button>
              )}
            </div>
          </div>
        </div>
        {fetchingDetails ? (
          <div className="p-4 sm:p-6 text-center">Loading user details...</div>
        ) : (
          <form onSubmit={handleSubmit} className="p-4 sm:p-6">
            {/* Tabs for different sections */}

            {/* Basic Info Tab */}
            {activeTab === "basic" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Profile Picture
                  </label>
                  <div className="border rounded-md p-4 bg-gray-50">
                    <ImageCropper
                      initialImage={userData.avatar || undefined}
                      onImageUploaded={handleAvatarUpload}
                      folder={`user_avatars/${userData.role?.toLowerCase()}`}
                      shape="square"
                      title=""
                      description="Upload and crop your profile picture"
                      maxSize={2}
                      aspect={1}
                      dropzoneText="Drop your image here, or browse"
                      buttonText="SAVE CROPPED IMAGE"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {userData.role === "AGENCY" ? "Agency Name" : "First Name"}
                  </label>
                  <input
                    aria-label="Agency name"
                    type="text"
                    name={userData.role === "AGENCY" ? "name" : "firstName"}
                    value={
                      userData.role === "AGENCY" ? userData.name || "" : userData.firstName || ""
                    }
                    onChange={handleChange}
                    className="w-full p-2 border border-gray-300 rounded"
                  />
                </div>
                {userData.role !== "AGENCY" && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Last Name
                    </label>
                    <input
                      aria-label="Last name"
                      type="text"
                      name="lastName"
                      value={userData.lastName || ""}
                      onChange={handleChange}
                      className="w-full p-2 border border-gray-300 rounded"
                    />
                  </div>
                )}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <input
                    aria-label="Email"
                    type="email"
                    name="email"
                    value={userData.email}
                    onChange={handleChange}
                    className="w-full p-2 border border-gray-300 rounded"
                  />
                </div>
                {/* <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                  <input
                  aria-label="Phone"
                    type="text"
                    name="phone"
                    value={userData.phone || ""}
                    onChange={handleChange}
                    className="w-full p-2 border border-gray-300 rounded"
                  />
                </div> */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Country</label>
                  <Select
                    aria-label="Country"
                    name="country"
                    value={
                      userData.country
                        ? getCountryOptions().find((option) => option.value === userData.country) ||
                        null
                        : null
                    }
                    onChange={(option) => {
                      if (option) {
                        handleCountryChange(option);
                      }
                    }}
                    options={getCountryOptions()}
                    placeholder="Select Country"
                    isSearchable
                    className="w-full"
                    classNamePrefix="react-select"
                    components={{
                      Option: ({ data, ...props }) => (
                        <components.Option {...props} data={data}>
                          <div className="flex items-center gap-2">
                            {data.value === "Worldwide" ? (
                              <FaGlobeAmericas size={16} />
                            ) : (
                              <CountryFlag countryCode={data.isoCode} />
                            )}
                            <span>{data.label}</span>
                          </div>
                        </components.Option>
                      ),
                      SingleValue: ({ data, ...props }) => (
                        <components.SingleValue {...props} data={data}>
                          <div className="flex items-center gap-2">
                            {data.value === "Worldwide" ? (
                              <FaGlobeAmericas size={16} />
                            ) : (
                              <CountryFlag countryCode={data.isoCode} />
                            )}
                            <span>{data.label}</span>
                          </div>
                        </components.SingleValue>
                      ),
                    }}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">State</label>
                  <Select
                    aria-label="State"
                    name="state"
                    value={
                      userData.state
                        ? states.find((option) => option.value === userData.state) || null
                        : null
                    }
                    onChange={(option) => {
                      if (option) {
                        setUserData({
                          ...userData!,
                          state: option.value,
                        });
                      }
                    }}
                    options={states}
                    placeholder="Select State"
                    isSearchable
                    className="w-full"
                    classNamePrefix="react-select"
                    isDisabled={!userData.country || states.length === 0}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">About</label>
                  <textarea
                    aria-label="About"
                    name="about"
                    value={userData.about || ""}
                    onChange={handleChange}
                    rows={4}
                    className="w-full p-2 border border-gray-300 rounded resize-none"
                  />
                </div>
              </div>
            )}

            {/* Profile Details Tab */}
            {activeTab === "profile" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                {userData.role !== "AGENCY" && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Date of Birth
                      </label>
                      <input
                        aria-label="Date of birth"
                        type="date"
                        name="dateOfBirth"
                        value={userData.dateOfBirth || ""}
                        onChange={handleChange}
                        className="w-full p-2 border border-gray-300 rounded"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Relationship Status
                      </label>
                      <select
                        aria-label="Relationship status"
                        name="relationshipStatus"
                        value={userData.relationshipStatus || ""}
                        onChange={handleChange}
                        className="w-full p-2 border border-gray-300 rounded"
                      >
                        <option value="">Select...</option>
                        {relationshipOptions.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    {userData.role === "SURROGATE" && (
                      <>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Height
                          </label>
                          <select
                            aria-label="Height"
                            name="height"
                            value={userData.height || ""}
                            onChange={handleChange}
                            className="w-full p-2 border border-gray-300 rounded"
                          >
                            <option value="">Select...</option>
                            {heightOptions.map((option) => (
                              <option key={option.value} value={option.value}>
                                {option.label}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Weight
                          </label>
                          <select
                            aria-label="Weight"
                            name="weight"
                            value={userData.weight || ""}
                            onChange={handleChange}
                            className="w-full p-2 border border-gray-300 rounded"
                          >
                            <option value="">Select...</option>
                            {weightOptions.map((option) => (
                              <option key={option.value} value={option.value}>
                                {option.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      </>
                    )}

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Has Children
                      </label>
                      <div className="mt-2">
                        <input
                          aria-label="Has children"
                          type="checkbox"
                          name="hasChildren"
                          checked={!!userData.hasChildren}
                          onChange={handleBooleanChange}
                          className="mr-2"
                        />
                        <span>Yes</span>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Willing to Travel
                      </label>
                      <div className="mt-2">
                        <input
                          aria-label="Willing to travel"
                          type="checkbox"
                          name="travelWillingness"
                          checked={!!userData.travelWillingness}
                          onChange={handleBooleanChange}
                          className="mr-2"
                        />
                        <span>Yes</span>
                      </div>
                    </div>

                    {userData.role === "SURROGATE" && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Smokes or Uses Tobacco
                        </label>
                        <div className="mt-2">
                          <input
                            aria-label="Smokes or uses tobacco"
                            type="checkbox"
                            name="smoke"
                            checked={!!userData.smoke}
                            onChange={handleBooleanChange}
                            className="mr-2"
                          />
                          <span>Yes</span>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}

            {/* Contact Details Tab */}
            {activeTab === "contact" && (
              <div className="grid grid-cols-1 gap-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                  <input
                    aria-label="Phone"
                    type="text"
                    name="phone"
                    value={userData.phone || ""}
                    onChange={handleChange}
                    className="w-full p-2 border border-gray-300 rounded"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Contact Email</label>
                  <input
                    aria-label="Contact Email"
                    type="email"
                    name="contactEmail"
                    value={userData.contactEmail || ""}
                    onChange={handleChange}
                    placeholder="contact@example.com"
                    className="w-full p-2 border border-gray-300 rounded"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Facebook</label>
                  <input
                    aria-label="Facebook"
                    type="url"
                    name="facebook"
                    value={userData.facebook || ""}
                    onChange={handleChange}
                    placeholder="https://facebook.com/profile"
                    className="w-full p-2 border border-gray-300 rounded"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Instagram</label>
                  <input
                    aria-label="Instagram"
                    type="url"
                    name="instagram"
                    value={userData.instagram || ""}
                    onChange={handleChange}
                    placeholder="https://instagram.com/profile"
                    className="w-full p-2 border border-gray-300 rounded"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Website</label>
                  <input
                    aria-label="Website"
                    type="url"
                    name="website"
                    value={userData.website || ""}
                    onChange={handleChange}
                    placeholder="https://example.com"
                    className="w-full p-2 border border-gray-300 rounded"
                  />
                </div>
              </div>
            )}

            {/* Gallery Tab */}
            {activeTab === "gallery" && (
              <div className="space-y-6 mb-6">
                {/* File Upload Section */}
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-base md:text-lg font-medium">User Photo Gallery</label>
                    <p className="text-sm text-gray-600">
                      Manage user&apos;s gallery images (Max 5 images, 1MB each)
                    </p>

                    <label
                      className={`border border-dashed h-[144px] grid place-items-center rounded-xl cursor-pointer ${isDragging ? "bg-gray-200" : "hover:bg-gray-50"
                        }`}
                      onDragOver={(e) => {
                        e.preventDefault();
                        setIsDragging(true);
                      }}
                      onDragLeave={() => setIsDragging(false)}
                      onDrop={handleDrop}
                    >
                      <div className="text-center flex items-center flex-col space-y-2">
                        <Image height={32} width={32} src="/images/icons/icon-32.svg" alt="icon" />
                        <p className="text-coral-red font-medium text-sm truncate">
                          Drop images here, or browse
                        </p>
                      </div>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={(e) => handleFilesChange(e.target.files)}
                        className="hidden"
                      />
                    </label>

                    {fileErrors.length > 0 && (
                      <div className="text-red-500 space-y-1">
                        {fileErrors.map((error, index) => (
                          <p key={index} className="text-sm">
                            {error}
                          </p>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Selected Files Preview */}
                  {selectedFiles.length > 0 && (
                    <div className="space-y-2">
                      <h4 className="text-base font-medium">Selected files:</h4>
                      <div className="space-y-2">
                        {selectedFiles.map((file, index) => (
                          <div
                            key={index}
                            className="flex items-center justify-between py-2 px-3 bg-slate-100 rounded"
                          >
                            <span className="text-sm truncate">
                              {file.name} ({(file.size / (1024 * 1024)).toFixed(2)} MB)
                            </span>
                            <button
                              aria-label="Delete file"
                              type="button"
                              onClick={() => handleRemoveSelectedFile(index)}
                              className="bg-coral-red hover:bg-coral-red/80 p-1 rounded"
                            >
                              <RiDeleteBinLine size={18} color="white" />
                            </button>
                          </div>
                        ))}
                      </div>

                      <button
                        aria-label="Upload images"
                        type="button"
                        onClick={handleUploadGallery}
                        disabled={uploadingGallery}
                        className="w-full sm:w-auto px-4 py-2 bg-coral-red text-white rounded font-medium hover:bg-red-600 disabled:opacity-50"
                      >
                        {uploadingGallery ? "Uploading..." : "Upload Images"}
                      </button>
                    </div>
                  )}
                </div>

                {/* Current Gallery */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-medium">User&apos;s Gallery</h3>
                    <span className="text-sm text-gray-500">{galleryFiles.length} / 5 images</span>
                  </div>

                  {galleryLoading ? (
                    <div className="text-center py-8">
                      <p className="text-gray-500">Loading gallery...</p>
                    </div>
                  ) : galleryFiles.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {galleryFiles.map((file) => (
                        <div
                          key={file.id}
                          className="border rounded overflow-hidden relative group"
                        >
                          <Image
                            src={file.url}
                            alt="gallery"
                            className="w-full h-full aspect-square object-cover"
                            width={200}
                            height={200}
                          />
                          <button
                            aria-label="Delete gallery image"
                            type="button"
                            onClick={() => handleRemoveGalleryFile(file.id)}
                            className="absolute top-2 right-2 bg-coral-red text-white p-1 rounded opacity-0 group-hover:opacity-100 transition-opacity hover:bg-coral-red/80"
                          >
                            <RiDeleteBinLine size={16} color="white" />
                          </button>
                          <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-50 text-white p-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <p className="text-xs truncate">Gallery Image</p>
                            <p className="text-xs">
                              {moment(file.createdAt).format("MMM DD, YYYY")}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 border-2 border-dashed border-gray-300 rounded-lg">
                      <p className="text-gray-500">No images in gallery</p>
                      <p className="text-sm text-gray-400 mt-1">
                        Upload some images to get started
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Surrogacy Information Tab for Surrogate */}
            {activeTab === "surrogacy" && userData.role === "SURROGATE" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Surrogacy Type
                  </label>
                  <select
                    aria-label="Surrogacy type"
                    name="surrogacyType"
                    value={userData.surrogacyType || ""}
                    onChange={handleChange}
                    className="w-full p-2 border border-gray-300 rounded"
                  >
                    <option value="">Select...</option>
                    {surrogacyTypeOption.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Intended Parents Location
                  </label>
                  <Select
                    aria-label="Intended parents location"
                    name="intendedParentsLocation"
                    value={
                      userData.intendedParentsLocation
                        ? usCanadaWorldwideOptions.find(
                          (option) => option.value === userData.intendedParentsLocation
                        ) || null
                        : null
                    }
                    onChange={(option) => {
                      if (option) {
                        setUserData({
                          ...userData!,
                          intendedParentsLocation: option.value,
                        });
                      }
                    }}
                    options={usCanadaWorldwideOptions}
                    placeholder="Select Intended Parents Location"
                    isSearchable
                    className="w-full"
                    classNamePrefix="react-select"
                    components={{
                      Option: ({ data, ...props }) => (
                        <components.Option {...props} data={data}>
                          <div className="flex items-center gap-2">
                            {data.value === "Worldwide" ? (
                              <FaGlobeAmericas size={16} />
                            ) : (
                              <CountryFlag countryCode={data.isoCode} />
                            )}
                            <span>{data.label}</span>
                          </div>
                        </components.Option>
                      ),
                      SingleValue: ({ data, ...props }) => (
                        <components.SingleValue {...props} data={data}>
                          <div className="flex items-center gap-2">
                            {data.value === "Worldwide" ? (
                              <FaGlobeAmericas size={16} />
                            ) : (
                              <CountryFlag countryCode={data.isoCode} />
                            )}
                            <span>{data.label}</span>
                          </div>
                        </components.SingleValue>
                      ),
                    }}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Help Willingness
                  </label>
                  <select
                    aria-label="Help willingness"
                    name="helpWillingness"
                    value={userData.helpWillingness || ""}
                    onChange={handleChange}
                    className="w-full p-2 border border-gray-300 rounded"
                  >
                    <option value="">Select...</option>
                    {helpWillingnessOption.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    First Surrogacy
                  </label>
                  <div className="mt-2">
                    <input
                      aria-label="First surrogacy"
                      type="checkbox"
                      name="isFirstSurrogacy"
                      checked={!!userData.isFirstSurrogacy}
                      onChange={handleBooleanChange}
                      className="mr-2"
                    />
                    <span>Yes</span>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Working with Agency
                  </label>
                  <div className="mt-2">
                    <input
                      aria-label="Working with agency"
                      type="checkbox"
                      name="isAgencyInvolved"
                      checked={!!userData.isAgencyInvolved}
                      onChange={handleBooleanChange}
                      className="mr-2"
                    />
                    <span>Yes</span>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    When Plan Journey
                  </label>
                  <select
                    aria-label="When plan journey"
                    name="whenPlan"
                    value={userData.whenPlan || ""}
                    onChange={handleChange}
                    className="w-full p-2 border border-gray-300 rounded"
                  >
                    <option value="">Select...</option>
                    {whenPlanOption.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Open to Carrying Multiples
                  </label>
                  <div className="mt-2">
                    <input
                      aria-label="Carrying multiples"
                      type="checkbox"
                      name="carryingMultiples"
                      checked={!!userData.carryingMultiples}
                      onChange={handleBooleanChange}
                      className="mr-2"
                    />
                    <span>Yes</span>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Has Support System
                  </label>
                  <div className="mt-2">
                    <input
                      aria-label="Has support system"
                      type="checkbox"
                      name="hasSupportSystem"
                      checked={!!userData.hasSupportSystem}
                      onChange={handleBooleanChange}
                      className="mr-2"
                    />
                    <span>Yes</span>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Contact with Parents
                  </label>
                  <select
                    aria-label="Contact with parents"
                    name="howMuchContact"
                    value={userData.howMuchContact || ""}
                    onChange={handleChange}
                    className="w-full p-2 border border-gray-300 rounded"
                  >
                    <option value="">Select...</option>
                    {howMuchContactOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {/* Surrogacy Information Tab for Parent */}
            {activeTab === "surrogacy" && userData.role === "PARENT" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Surrogacy Type
                  </label>
                  <select
                    aria-label="Surrogacy type"
                    name="surrogacyType"
                    value={userData.surrogacyType || ""}
                    onChange={handleChange}
                    className="w-full p-2 border border-gray-300 rounded"
                  >
                    <option value="">Select...</option>
                    {surrogacyTypeOption.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    First Surrogacy
                  </label>
                  <div className="mt-2">
                    <input
                      aria-label="First surrogacy"
                      type="checkbox"
                      name="isFirstSurrogacy"
                      checked={!!userData.isFirstSurrogacy}
                      onChange={handleBooleanChange}
                      className="mr-2"
                    />
                    <span>Yes</span>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Working with Agency
                  </label>
                  <div className="mt-2">
                    <input
                      aria-label="Working with agency"
                      type="checkbox"
                      name="isAgencyInvolved"
                      checked={!!userData.isAgencyInvolved}
                      onChange={handleBooleanChange}
                      className="mr-2"
                    />
                    <span>Yes</span>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Has Frozen Embryos
                  </label>
                  <div className="mt-2">
                    <input
                      aria-label="Has frozen embryos"
                      type="checkbox"
                      name="hasFrozenEmbryos"
                      checked={!!userData.hasFrozenEmbryos}
                      onChange={handleBooleanChange}
                      className="mr-2"
                    />
                    <span>Yes</span>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Surrogate Location
                  </label>
                  <Select
                    aria-label="Surrogate location"
                    name="surrogateLocation"
                    value={
                      userData.surrogateLocation
                        ? usCanadaWorldwideOptions.find(
                          (option) => option.value === userData.surrogateLocation
                        ) || null
                        : null
                    }
                    onChange={(option) => {
                      if (option) {
                        setUserData({
                          ...userData!,
                          surrogateLocation: option.value,
                        });
                      }
                    }}
                    options={usCanadaWorldwideOptions}
                    placeholder="Select Surrogate Location"
                    isSearchable
                    className="w-full"
                    classNamePrefix="react-select"
                    components={{
                      Option: ({ data, ...props }) => (
                        <components.Option {...props} data={data}>
                          <div className="flex items-center gap-2">
                            {data.value === "Worldwide" ? (
                              <FaGlobeAmericas size={16} />
                            ) : (
                              <CountryFlag countryCode={data.isoCode} />
                            )}
                            <span>{data.label}</span>
                          </div>
                        </components.Option>
                      ),
                      SingleValue: ({ data, ...props }) => (
                        <components.SingleValue {...props} data={data}>
                          <div className="flex items-center gap-2">
                            {data.value === "Worldwide" ? (
                              <FaGlobeAmericas size={16} />
                            ) : (
                              <CountryFlag countryCode={data.isoCode} />
                            )}
                            <span>{data.label}</span>
                          </div>
                        </components.SingleValue>
                      ),
                    }}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Contact with Surrogate
                  </label>
                  <select
                    aria-label="Contact with surrogate"
                    name="howMuchContact"
                    value={userData.howMuchContact || ""}
                    onChange={handleChange}
                    className="w-full p-2 border border-gray-300 rounded"
                  >
                    <option value="">Select...</option>
                    {howMuchContactOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {/* Agency Details Tab */}
            {activeTab === "agency" && userData.role === "AGENCY" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                {/* Assisted Groups */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Assisted Groups
                  </label>
                  <Select
                    aria-label="Assisted groups"
                    name="group"
                    value={
                      userData.group
                        ? roleOptions.find((option) => option.value === userData.group) || null
                        : null
                    }
                    onChange={(option) => {
                      if (option) {
                        handleSelectChange("group", option);
                      }
                    }}
                    options={roleOptions}
                    placeholder="Select an option"
                    className="w-full"
                    classNamePrefix="react-select"
                  />
                </div>

                {/* Average journey length */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Average journey length
                  </label>
                  <Select
                    aria-label="Average journey length"
                    name="journey"
                    value={
                      userData.journey
                        ? journeyOption.find((option) => option.value === userData.journey) || null
                        : null
                    }
                    onChange={(option) => {
                      if (option) {
                        handleSelectChange("journey", option);
                      }
                    }}
                    options={journeyOption}
                    placeholder="Select an option"
                    className="w-full"
                    classNamePrefix="react-select"
                  />
                </div>

                {/* Average Surrogate Matching */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Average Surrogate Matching
                  </label>
                  <Select
                    aria-label="Average surrogate matching"
                    name="matching"
                    value={
                      userData.matching
                        ? matchingOption.find((option) => option.value === userData.matching) ||
                        null
                        : null
                    }
                    onChange={(option) => {
                      if (option) {
                        handleSelectChange("matching", option);
                      }
                    }}
                    options={matchingOption}
                    placeholder="Select an option"
                    className="w-full"
                    classNamePrefix="react-select"
                  />
                </div>

                {/* Services */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Services</label>
                  <Select
                    aria-label="Services"
                    name="services"
                    value={
                      Array.isArray(userData.services)
                        ? userData.services.map((service) => ({
                          value: service,
                          label: serviceMap[service] || service,
                        }))
                        : []
                    }
                    onChange={(selectedOptions) => {
                      const services = selectedOptions
                        ? selectedOptions.map((option: any) => option.value)
                        : [];
                      setUserData({
                        ...userData,
                        services: services,
                      });
                    }}
                    options={serviceOption}
                    placeholder="Select your services"
                    isMulti
                    className="w-full"
                    classNamePrefix="react-select"
                  />
                </div>

                {/* Memberships & Affiliations */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Memberships & Affiliations
                  </label>
                  <Select
                    aria-label="Memberships & affiliations"
                    name="membership"
                    value={
                      Array.isArray(userData.membership)
                        ? userData.membership.map((membership) => ({
                          value: membership,
                          label: membershipMap[membership] || membership,
                        }))
                        : []
                    }
                    onChange={(selectedOptions) => {
                      const memberships = selectedOptions
                        ? selectedOptions.map((option) => option.value)
                        : [];
                      setUserData({
                        ...userData,
                        membership: memberships,
                      });
                    }}
                    options={membershipOption}
                    placeholder="Select your memberships"
                    isMulti
                    className="w-full"
                    classNamePrefix="react-select"

                    // ✅ Fix dropdown visibility issues
                    menuPortalTarget={document.body}
                    styles={{
                      menuPortal: (base) => ({ ...base, zIndex: 9999 }),
                    }}
                    menuPosition="fixed" 
                    menuPlacement="auto"      
                  />
                </div>

                {/* How long has your agency been operating? */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    How long has your agency been operating?
                  </label>
                  <Select
                    name="operatingTime"
                    value={
                      userData.operatingTime
                        ? operatingTimeOption.find(
                          (option) => option.value === userData.operatingTime
                        ) || null
                        : null
                    }
                    onChange={(option) => {
                      if (option) {
                        handleSelectChange("operatingTime", option);
                      }
                    }}
                    options={operatingTimeOption}
                    placeholder="Select an option"
                    className="w-full"
                    classNamePrefix="react-select"
                  />
                </div>

                {/* Do you work with international clients? */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Do you work with international clients?
                  </label>
                  <Select
                    name="workInternational"
                    value={
                      userData.workInternational !== undefined &&
                        userData.workInternational !== null
                        ? whetherOption.find(
                          (option) => option.value === userData.workInternational
                        ) || null
                        : null
                    }
                    onChange={(option) => {
                      if (option) {
                        handleSelectChange("workInternational", option);
                      }
                    }}
                    options={whetherOption}
                    placeholder="Select an option"
                    className="w-full"
                    classNamePrefix="react-select"
                  />
                </div>
              </div>
            )}

            {/* Membership Tab */}
            {activeTab === "membership" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Membership Type
                  </label>
                  <select
                    name="membershipType"
                    value={membershipData.membershipType}
                    onChange={handleMembershipChange}
                    className="w-full p-2 border border-gray-300 rounded"
                  >
                    {userData.role === "AGENCY" ? (
                      <>
                        <option value="FREE">Free</option>
                        <option value="PREMIUM">Premium</option>
                        <option value="ELITE">Elite</option>
                      </>
                    ) : (
                      <>
                        <option value="FREE">Free</option>
                        <option value="PREMIUM">Premium</option>
                        {/* <option value="ELITE">Elite</option> */}
                      </>
                    )}
                  </select>
                </div>
                {/* <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Membership Status
                  </label>
                  <select
                    name="membershipStatus"
                    value={membershipData.membershipStatus}
                    onChange={handleMembershipChange}
                    className="w-full p-2 border border-gray-300 rounded"
                  >
                    <option value="ACTIVE">Active</option>
                    <option value="TRIALING">Trialing</option>
                    <option value="PAST_DUE">Past Due</option>
                    <option value="CANCELED">Canceled</option>
                  </select>
                </div> */}

                {/* {userData.role === 'SURROGATE' && (
                  <div>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={!!userData.isVerified}
                        onChange={handleToggleVerification}
                        className="mr-2 h-4 w-4"
                      />
                      <span className="text-sm font-medium text-gray-700">
                        Verified Surrogate
                      </span>
                    </label>
                  </div>
                )} */}
              </div>
            )}

            <div className="flex flex-col sm:flex-row justify-end gap-3 mt-6">
              <button
                type="button"
                onClick={onCancel}
                className="px-4 py-2 border border-gray-300 rounded shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 order-2 sm:order-1"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 border border-transparent rounded shadow-sm text-sm font-medium text-white bg-primary hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary order-1 sm:order-2"
              >
                {loading ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>

  );
};

export default EditUserModal;
