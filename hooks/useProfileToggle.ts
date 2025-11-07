import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { useAuth } from '@/app/authProvider';
import { useUpdateProfile } from '@/api';

interface UseProfileToggleProps {
  initialState?: boolean;
  onSuccess?: (isHidden: boolean) => void;
  onError?: (error: any) => void;
}

interface UseProfileToggleReturn {
  enabled: boolean;
  isUpdating: boolean;
  toggleProfile: () => Promise<void>;
}

/**
 * Custom hook for toggling profile visibility
 * Uses React Query for optimistic updates and server synchronization
 */
const useProfileToggle = ({
  initialState,
  onSuccess,
  onError
}: UseProfileToggleProps = {}): UseProfileToggleReturn => {
  const { user } = useAuth();
  const updateProfile = useUpdateProfile();
  const [enabled, setEnabled] = useState(initialState ?? false);
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    if (user?.isHidden !== undefined) {
      setEnabled(user.isHidden);
    }
  }, [user?.isHidden]);

  const toggleProfile = async () => {
    if (!user) {
      toast.error("You must be logged in to toggle profile visibility");
      return;
    }

    if (user?.subscription && user?.subscription.status === "ACTIVE") {
      try {
        setIsUpdating(true);

        const newState = !enabled;
        setEnabled(newState);

        await updateProfile.mutateAsync({
          isHidden: newState,
        });

        if (onSuccess) {
          onSuccess(newState);
        }
      } catch (error) {
        setEnabled(enabled);
        console.error("Profile toggle error:", error);

        toast.error(
          error.response?.data?.message || "Something went wrong, please try again later."
        );

        if (onError) {
          onError(error);
        }
      } finally {
        setIsUpdating(false);
      }
    } else {
      toast.error("You need to have an active subscription to hide your profile.");
    }
  };

  return {
    enabled,
    isUpdating,
    toggleProfile
  };
};

export default useProfileToggle; 