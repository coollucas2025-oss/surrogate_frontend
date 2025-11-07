'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/app/authProvider';
import { toast } from 'sonner';
import TrialModal from './trial1';
import Trial2Modal from './trial2';
import Trial3Modal from './trial3';
import Trial4Modal from './trial4';
import Trial5Modal from './trial5';
import { freeTrialApi } from '@/api/freeTrial';

export default function FreeTrialFlow() {
  const router = useRouter();
  const { user } = useAuth();
  const [currentModal, setCurrentModal] = useState<number | null>(null);
  const [trialData, setTrialData] = useState({
    postType: '',
    link: '',
    platform: '',
  });
  const [profileLinkCopied, setProfileLinkCopied] = useState(false);

  // Open the first modal
  const openTrialFlow = () => {
    setCurrentModal(1);
  };

  // Close all modals
  const closeAllModals = () => {
    setCurrentModal(null);
  };

  // Handle the selection in trial2.tsx
  const handlePostTypeSelection = (type: string) => {
    setTrialData(prev => ({ ...prev, postType: type }));
    setCurrentModal(3); // Move to trial3.tsx
  };

  // Handle copying profile link
  const handleCopyProfileLink = async (): Promise<void> => {
    if (!user?.id) {
      toast.error('Unable to copy profile link. User information not available.');
      return;
    }

    try {
      // Use a fixed domain for the profile link
      const profileLink = `https://findsurrogate.com/parents/${user.id}`;
      
      // Modern approach using Clipboard API with async/await
      await navigator.clipboard.writeText(profileLink);
      
      // Update UI state
      setProfileLinkCopied(true);
      toast.success('Profile link copied to clipboard!');
      
      // Reset after 3 seconds
      setTimeout(() => {
        setProfileLinkCopied(false);
      }, 3000);
    } catch (error) {
      console.error('Failed to copy profile link:', error);
      toast.error('Failed to copy profile link');
    }
  };

  // Handle the submission in trial4.tsx
  const handleSubmit = async () => {
    if (!user) {
      toast.error('You must be logged in to claim a free trial');
      return;
    }

    try {
      await freeTrialApi.submitFreeTrial(trialData);
      setCurrentModal(5); // Show success modal
    } catch (error) {
      console.error('Error submitting free trial:', error);
      toast.error('Failed to submit your free trial request');
    }
  };

  // Update trial data (for trial4.tsx inputs)
  const updateTrialData = (data: Partial<typeof trialData>) => {
    setTrialData(prev => ({ ...prev, ...data }));
  };

  return {
    openTrialFlow,
    modals: (
      <>
        <TrialModal
          isOpen={currentModal === 1}
          onClose={closeAllModals}
          onNext={() => setCurrentModal(2)}
        />
        <Trial2Modal
          isOpen={currentModal === 2}
          onClose={closeAllModals}
          onSelectPrivateGroups={() => handlePostTypeSelection('PRIVATE_GROUP')}
          onSelectSocialMedia={() => handlePostTypeSelection('PERSONAL_SOCIAL_MEDIA')}
        />
        <Trial3Modal
          isOpen={currentModal === 3}
          onClose={closeAllModals}
          onBack={() => setCurrentModal(2)}
          onNext={() => setCurrentModal(4)}
          onCopyProfileLink={handleCopyProfileLink}
          profileLinkCopied={profileLinkCopied}
        />
        <Trial4Modal
          isOpen={currentModal === 4}
          onClose={closeAllModals}
          onBack={() => setCurrentModal(3)}
          onNext={handleSubmit}
          postLink={trialData.link}
          setPostLink={(link) => updateTrialData({ link })}
          selectedPlatform={trialData.platform}
          setSelectedPlatform={(platform) => updateTrialData({ platform })}
        />
        <Trial5Modal
          isOpen={currentModal === 5}
          onClose={closeAllModals}
        />
      </>
    )
  };
} 