"use client"

import PageContainer from '@/components/layout/page-container';
import { Heading } from '@/components/ui/heading';
import { Separator } from '@/components/ui/separator';
import DonorForm from '@/components/donor-form';
import { useRouter } from 'next/navigation';
import { Suspense } from 'react';

export default function NewDonorPage() {
  const router = useRouter();

  return (
    <PageContainer scrollable>
      <div className='flex flex-1 flex-col space-y-4'>
       
        <Suspense fallback={<div>Loading form...</div>}>
          <DonorForm 
            pageTitle="New Donor Registration"
            onSuccess={(donor) => {
              // Redirect to donor list after successful registration
              router.push('/dashboard/doner-list');
            }}
          />
        </Suspense>
      </div>
    </PageContainer>
  );
}
