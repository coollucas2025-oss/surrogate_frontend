"use client";
import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "sonner";
import YesNoSwitch from "./yesno-switch";
import { usCanadaCountryOptions } from "@/data/data";

// Main Component
const EliteBenefits: React.FC = () => {
  const [newSurrogatesNotifications, setNewSurrogatesNotifications] = useState(true);
  const [selectedCountry, setSelectedCountry] = useState("");
  const [surrogacyType, setSurrogacyType] = useState("Gestational and Traditional");
  const [automatedIntroMessage, setAutomatedIntroMessage] = useState(false);
  const [templateMessage, setTemplateMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [dataLoaded, setDataLoaded] = useState(false);

  // Fetch settings on component mount
  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      setProfileError(null);
      const response = await axios.get("/api/agencies/elite-settings");

      // Validate that we received a proper response
      if (!response || !response.data) {
        throw new Error("Invalid response from server");
      }

      const settings = response.data.data;

      if (settings) {
        console.log("Received settings:", settings);

        // Update state with fetched settings with proper fallbacks
        setNewSurrogatesNotifications(
          settings.receiveNotifications !== undefined ? settings.receiveNotifications : true
        );
        setAutomatedIntroMessage(
          settings.sendAutoMessage !== undefined ? settings.sendAutoMessage : false
        );

        // Convert countries array to single selected country (for now we just support one)
        if (
          settings.countries &&
          Array.isArray(settings.countries) &&
          settings.countries.length > 0
        ) {
          const countryName = settings.countries[0];
          setSelectedCountry(countryName);
        } else {
          setSelectedCountry("");
        }

        // Convert surrogacyTypes array to single selected type with proper fallback
        if (
          settings.surrogacyTypes &&
          Array.isArray(settings.surrogacyTypes) &&
          settings.surrogacyTypes.length > 0
        ) {
          // Map the surrogacy types array back to the UI state using the same logic as save
          if (settings.surrogacyTypes.includes("GESTATIONAL") && settings.surrogacyTypes.includes("TRADITIONAL") && settings.surrogacyTypes.includes("BOTH")) {
            setSurrogacyType("Gestational and Traditional");
          } else if (settings.surrogacyTypes.includes("GESTATIONAL") && settings.surrogacyTypes.includes("BOTH")) {
            setSurrogacyType("Gestational");
          } else if (settings.surrogacyTypes.includes("TRADITIONAL") && settings.surrogacyTypes.includes("BOTH")) {
            setSurrogacyType("Traditional");
          } else {
            setSurrogacyType("Gestational and Traditional"); // Default fallback
          }
        } else {
          // Default if no surrogacy type is provided
          setSurrogacyType("Gestational and Traditional");
        }

        setTemplateMessage(settings.introMessage || "");
        setDataLoaded(true);
      } else {
        // Handle case where settings object is missing
        console.warn("No settings data found in API response");
        setDataLoaded(true); // Still mark as loaded to show the form with defaults
      }
    } catch (error) {
      console.error("Error fetching elite settings:", error);

      // Handle specific error cases
      if (error.response) {
        if (error.response.status === 401 || error.response.status === 403) {
          toast.error("Authentication error. Please log in again.");
        } else if (error.response.status === 404) {
          setProfileError("Agency profile not found. Please complete your profile setup first.");
          toast.error("Agency profile not found. Please complete your profile setup first.");
        } else if (
          error.response.status === 400 &&
          error.response.data?.error?.includes("profile")
        ) {
          setProfileError(
            "Your agency profile could not be found. Please complete your profile setup first."
          );
          toast.error(
            "Your agency profile could not be found. Please complete your profile setup first."
          );
        } else {
          toast.error(
            error.response.data?.error || "Failed to load your settings. Please refresh the page."
          );
        }
      } else if (error.request) {
        toast.error("Server not responding. Please check your connection and try again.");
      } else {
        toast.error("Failed to load your settings. Please refresh the page.");
      }

      // Even on error, mark as loaded to show the form with defaults
      setDataLoaded(true);
    } finally {
      setLoading(false);
    }
  };

  const handleCountryChange = (e) => {
    const countryName = e.target.value;
    setSelectedCountry(countryName);
  };

  const handleSaveChanges = async () => {
    try {
      setSaving(true);
      setProfileError(null);

      // Convert surrogacy type to array format for API with inclusive logic
      let surrogacyTypes: string[] = [];
      if (surrogacyType === "Gestational") {
        // If agency selects "Gestational", they want notifications for GESTATIONAL and BOTH
        surrogacyTypes = ["GESTATIONAL", "BOTH"];
      } else if (surrogacyType === "Traditional") {
        // If agency selects "Traditional", they want notifications for TRADITIONAL and BOTH
        surrogacyTypes = ["TRADITIONAL", "BOTH"];
      } else if (surrogacyType === "Gestational and Traditional") {
        // If agency selects "BOTH", they want notifications for GESTATIONAL, TRADITIONAL, and BOTH
        surrogacyTypes = ["GESTATIONAL", "TRADITIONAL", "BOTH"];
      }

      // Prepare data for API
      const data = {
        receiveNotifications: newSurrogatesNotifications,
        sendAutoMessage: automatedIntroMessage,
        countries: selectedCountry ? [selectedCountry] : [],
        surrogacyTypes,
        introMessage: templateMessage,
      };

      console.log("Sending data to API:", JSON.stringify(data));

      // Use axios with timeout
      const response = await axios.put("/api/agencies/elite-settings", data, {
        timeout: 15000, // 15 seconds timeout
      });

      // Update local state to match what was saved
      setNewSurrogatesNotifications(data.receiveNotifications);
      setAutomatedIntroMessage(data.sendAutoMessage);
      setSelectedCountry(data.countries[0] || "");

      // Map the surrogacy types array back to the UI state
      if (surrogacyTypes.includes("GESTATIONAL") && surrogacyTypes.includes("TRADITIONAL") && surrogacyTypes.includes("BOTH")) {
        setSurrogacyType("Gestational and Traditional");
      } else if (surrogacyTypes.includes("GESTATIONAL") && surrogacyTypes.includes("BOTH")) {
        setSurrogacyType("Gestational");
      } else if (surrogacyTypes.includes("TRADITIONAL") && surrogacyTypes.includes("BOTH")) {
        setSurrogacyType("Traditional");
      } else {
        setSurrogacyType("Gestational and Traditional"); // Default fallback
      }

      setTemplateMessage(data.introMessage);
      setDataLoaded(true);

      toast.success("Settings saved successfully!");
    } catch (error) {
      console.error("Error saving elite settings:", error);

      // More detailed error logging
      if (error.response) {
        // The request was made and the server responded with a status code
        // that falls out of the range of 2xx
        console.error("Error response data:", error.response.data);
        console.error("Error response status:", error.response.status);
        console.error("Error response headers:", error.response.headers);

        // Show more specific error messages based on status code
        if (error.response.status === 401 || error.response.status === 403) {
          toast.error("Authentication error. Please log in again.");
        } else if (error.response.status === 404) {
          setProfileError("Agency profile not found. Please complete your profile setup first.");
          toast.error("Agency profile not found. Please complete your profile setup first.");
        } else if (
          error.response.status === 400 &&
          error.response.data?.error?.includes("profile")
        ) {
          setProfileError(
            "Your agency profile could not be found. Please complete your profile setup first."
          );
          toast.error(
            "Your agency profile could not be found. Please complete your profile setup first."
          );
        } else if (error.response.status === 400) {
          toast.error(
            error.response.data?.error || "Invalid data format. Please check your inputs."
          );
        } else {
          toast.error(
            error.response.data?.error || "Failed to save your settings. Please try again."
          );
        }
      } else if (error.request) {
        // The request was made but no response was received
        console.error("No response received:", error.request);
        toast.error("Server not responding. Please check your connection and try again.");
      } else {
        // Something happened in setting up the request that triggered an Error
        console.error("Error setting up request:", error.message);
        toast.error("Failed to save your settings. Please try again.");
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto p-6 bg-white">
        <div className="flex flex-col justify-center items-center p-10">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-coral-red"></div>
          <span className="mt-4 text-gray-700 font-medium font-sat">Loading your settings...</span>
        </div>
      </div>
    );
  }

  if (profileError) {
    return (
      <div className="max-w-5xl mx-auto p-6 bg-white">
        <div className="flex flex-col items-center justify-center p-10 text-center">
          <div className="text-red-500 text-xl mb-4 font-sat">⚠️ Profile Error</div>
          <p className="text-gray-700 mb-6 font-sat">{profileError}</p>
          <p className="text-gray-600 font-sat">
            Please complete your agency profile setup before accessing Elite benefits.
          </p>
        </div>
      </div>
    );
  }

  // Only render the form when data is loaded
  if (!dataLoaded) {
    return (
      <div className="max-w-5xl mx-auto p-6 bg-white font-sat">
        <div className="flex flex-col justify-center items-center p-10">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-coral-red"></div>
          <span className="mt-4 text-gray-700 font-medium">Preparing form...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto sm:p-6 bg-white">
      <h1 className="text-2xl font-semibold text-gray-900 mb-4 sm:mb-6 font-sat">Benefits & Preferences</h1>

      <div className="space-y-6 sm:space-y-8">
        {/* New Surrogates Notifications */}
        <div className="flex items-center justify-between font-sat">
          <div>
            <h3 className="text-base font-medium text-dark-teal font-sat">New Surrogates Notifications</h3>
            <p className="text-sm text-gray-500 mt-1 font-sat">
              Get notified when new surrogates join the platform
            </p>
          </div>
          <YesNoSwitch
            value={newSurrogatesNotifications}
            onValueChange={setNewSurrogatesNotifications}
          />
        </div>

        {/* Select Countries */}
        <div>
          <label className="block text-base font-medium text-gray-900 mb-3 font-sat">Select Countries</label>
          <select
            value={selectedCountry}
            onChange={handleCountryChange}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2
             focus:ring-coral-red focus:border-transparent text-gray-500 font-sat"
          >
            <option value="">Please Select Country</option>
            {usCanadaCountryOptions.map((country) => (
              <option key={country.isoCode} value={country.value}>
                {country.label}
              </option>
            ))}
          </select>
        </div>

        {/* Type of Surrogacy */}
        <div className="w-full">
          <label className="block text-base font-medium text-gray-900 mb-3 font-sat">
            Type of Surrogacy
          </label>
          <div className="flex gap-1 sm:gap-2 w-full">
            <button
              onClick={() => setSurrogacyType("Gestational")}
              className={`flex-1 text-sm sm:text-base py-2 font-sat rounded-lg font-medium transition-colors text-center sm:text-start sm:pl-4 ${surrogacyType === "Gestational"
                ? "bg-coral-red text-white"
                : "bg-white text-gray-700 hover:bg-gray-200 border-2 border-gray-300"
                }`}
              aria-label="Select gestational surrogacy type"
            >
              Gestational
            </button>
            <button
              onClick={() => setSurrogacyType("Traditional")}
              className={`flex-1 text-sm sm:text-base py-2 font-sat rounded-lg font-medium transition-colors text-center sm:text-start sm:pl-4 ${surrogacyType === "Traditional"
                ? "bg-coral-red text-white"
                : "bg-white text-gray-700 hover:bg-gray-200 border-2 border-gray-300"
                }`}
              aria-label="Select traditional surrogacy type"
            >
              Traditional
            </button>
            <button
              onClick={() => setSurrogacyType("Gestational and Traditional")}
              className={`flex-1 text-sm sm:text-base py-2 font-sat rounded-lg font-medium transition-colors text-center sm:text-start sm:pl-4 ${surrogacyType === "Gestational and Traditional"
                ? "bg-coral-red text-white"
                : "bg-white text-gray-700 hover:bg-gray-200 border-2 border-gray-300"
                }`}
              aria-label="Select both gestational and traditional surrogacy types"
            >
              Gestational and Traditional
            </button>
          </div>
        </div>

        {/* Automated Introductory Message */}
        <div className="flex items-center justify-between">
          <div className="w-5/6">
            <h3 className="text-base font-bold text-gray-900 font-sat">Automated Introductory Message</h3>
            <p className="text-sm text-gray-500 mt-1  font-sat">
              Send an automated introductory message to new surrogates
            </p>
          </div>
          <YesNoSwitch value={automatedIntroMessage} onValueChange={setAutomatedIntroMessage} />
        </div>

        {/* Template Message */}
        <div>
          <label className="block text-base font-medium text-gray-900 mb-3 font-sat">Template Message</label>
          <textarea
            value={templateMessage}
            onChange={(e) => setTemplateMessage(e.target.value)}
            placeholder="Type the Introductory Message..."
            rows={6}
            className="w-full px-3 sm:px-4 py-2 font-sat sm:py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-coral-red focus:border-transparent resize-none"
          />
        </div>

        {/* Save Changes Button */}
        <div className="pt-3">
          <button
            onClick={handleSaveChanges}
            disabled={saving}
            className={`px-8 py-3 bg-coral-red font-sat text-white flex justify-center items-center md:items-center w-full md:w-auto font-medium rounded-lg hover:bg-[#e6373f] transition-colors  ${saving ? "opacity-70 cursor-not-allowed" : ""
              }`}
            aria-label="Save elite benefits settings"
          >
            {saving ? "SAVING..." : "SAVE CHANGES"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default EliteBenefits;