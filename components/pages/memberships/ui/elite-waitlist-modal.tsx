"use client";
import { useState } from "react";
import { api } from "@/utils/api";
import { toast } from "sonner";

export default function EliteWaitlistModal({ onClose, planId }) {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.fullName || !formData.email) {
      toast.error("Please fill in all fields");
      return;
    }

    try {
      setIsSubmitting(true);

      // Call the API to join the waitlist
      const response = await api.elite.joinWaitlist({
        planId,
        fullName: formData.fullName,
        email: formData.email,
      });

      if (response.data.success) {
        setIsSuccess(true);
        toast.success("You've been added to the waitlist!");
      } else {
        toast.error(response.data.message || "Failed to join waitlist");
      }
    } catch (error) {
      console.error("Error joining waitlist:", error);
      toast.error(error.response?.data?.message || "Failed to join waitlist");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg max-w-md w-full relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
          aria-label="Close"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>

        <div className="p-6">
          <div className="flex flex-col items-center mb-6">
            <div className="w-20 h-20 bg-gray-100 rounded-full mb-4 flex items-center justify-center">
              {isSuccess ? (
                <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#FF3B4A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                  <polyline points="22 4 12 14.01 9 11.01"></polyline>
                </svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#FF3B4A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10"></circle>
                  <path d="M8 14s1.5 2 4 2 4-2 4-2"></path>
                  <line x1="9" y1="9" x2="9.01" y2="9"></line>
                  <line x1="15" y1="9" x2="15.01" y2="9"></line>
                </svg>
              )}
            </div>

            <h2 className="text-2xl font-bold text-center text-dark-teal">
              {isSuccess ? "We've added you to the waiting list" : "Join the waitlist now"}
            </h2>

            <p className="text-center text-gray-600 mt-2">
              {isSuccess
                ? "We'll let you know when a slot becomes available"
                : "Receive a notification once a slot becomes available"}
            </p>
          </div>

          {isSuccess ? (
            <button
            aria-label="Close"
              onClick={onClose}
              className="w-full py-3 bg-coral-red hover:bg-red-600 text-white font-semibold rounded-lg transition-colors"
            >
              CLOSE
            </button>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <div className="flex items-center border border-gray-300 rounded-lg px-4 py-2">
                  <svg  xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400 mr-2" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                  </svg>
                  <input
                    type="text"
                    name="fullName"
                    placeholder="Full Name"
                    value={formData.fullName}
                    onChange={handleChange}
                    className="flex-1 outline-none"
                    required
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center border border-gray-300 rounded-lg px-4 py-2">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400 mr-2" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
                    <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
                  </svg>
                  <input
                    type="email"
                    name="email"
                    placeholder="Email address"
                    value={formData.email}
                    onChange={handleChange}
                    className="flex-1 outline-none"
                    required
                  />
                </div>
              </div>

              <button
              aria-label="Join the waitlist"
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 bg-coral-red hover:bg-red-600 text-white font-semibold rounded-lg transition-colors disabled:opacity-75"
              >
                {isSubmitting ? "PROCESSING..." : "JOIN THE WAITLIST"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
} 