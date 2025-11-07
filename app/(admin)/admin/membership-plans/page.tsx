"use client";
import { Metadata } from 'next'
import MembershipPlansManagement from '@/components/pages/(admin)/MembershipPlans/MembershipPlansManagement';

// export const metadata: Metadata = {
//     title: 'Blogs Management | FindSurrogate',
//     description: 'Blogs Management Page for FindSurrogate',
//   }

const MembershipPlansPage: React.FC = () => {
  return (
    <div>
      <MembershipPlansManagement />
    </div>
  );
};

export default MembershipPlansPage;
