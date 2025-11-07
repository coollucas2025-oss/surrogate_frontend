"use client";

import { toast } from "sonner";
import React, { useState, useEffect } from "react";
import Button from "@/components/ui/button";
import Checkbox from "@/components/ui/checkbox";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/utils/api";

// API function to get notification preferences
const getNotificationPreferences = async () => {
  return apiClient.get(`/notifications/preferences`);
};

// API function to update notification preferences
const updateNotificationPreferences = async (preferences) => {
  return apiClient.put(`/notifications/preferences`, preferences);
};

export default function NotificationSettings() {
  const queryClient = useQueryClient();

  // Fetch current notification preferences
  const { data: preferences, isLoading, error } = useQuery({
    queryKey: ['notificationPreferences'],
    queryFn: getNotificationPreferences,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // States for preferences
  const [emailOnNewMessage, setEmailOnNewMessage] = useState(false);
  const [emailOnProfileView, setEmailOnProfileView] = useState(false);

  // Update states when data is loaded
  useEffect(() => {
    if (preferences) {
      setEmailOnNewMessage(preferences.data.emailOnNewMessage);
      setEmailOnProfileView(preferences.data.emailOnProfileView);
    }
  }, [preferences]);

  // Mutation for updating preferences
  const { mutate, isPending: isSaving } = useMutation({
    mutationFn: updateNotificationPreferences,
    onSuccess: () => {
      toast.success("Notification preferences saved successfully");
      queryClient.invalidateQueries({ queryKey: ['notificationPreferences'] });
    },
    onError: (error) => {
      toast.error("Failed to save notification preferences");
      console.error("Error saving preferences:", error);
    }
  });

  const handleSaveChanges = () => {
    mutate({
      emailOnNewMessage,
      emailOnProfileView
    });
  };

  if (isLoading) {
    return <div>Loading preferences...</div>;
  }

  if (error) {
    return <div>Error loading preferences. Please try again.</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start gap-3 select-none">
        <Checkbox
          variant="secondary"
          className="flex-shrink-0"
          checked={emailOnNewMessage}
          onChange={(e) => setEmailOnNewMessage(e.target.checked)}
        />
        <div className="space-y-1 -mt-2">
          <h6 className="text-lg font-medium">Messages & Likes</h6>
          <p className="text-sm font-medium">
            Receive an email every time a new message arrives in your FindSurrogate mailbox or when
            a member favorites your profile.
          </p>
        </div>
      </div>

      <div className="flex items-start gap-3 select-none">
        <Checkbox
          variant="secondary"
          className="flex-shrink-0"
          checked={emailOnProfileView}
          onChange={(e) => setEmailOnProfileView(e.target.checked)}
        />
        <div className="space-y-1 -mt-2">
          <h6 className="text-lg font-medium">Promotions</h6>
          <p className="text-sm font-medium">
            Receive promotional emails from FindSurrogate, such as our highlighted surrogate or
            intended parent of the week.
          </p>
        </div>
      </div>
      <div className="flex items-start gap-3 select-none">
        <Button
          variant="danger-outline"
          className="px-6"
          onClick={handleSaveChanges}
          disabled={isSaving}
          aria-label="ui-save-changes"
        >
          {isSaving ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </div>
  );
}
