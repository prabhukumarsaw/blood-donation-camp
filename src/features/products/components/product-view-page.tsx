import { notFound } from 'next/navigation';
import DonorForm from '@/components/donor-form';

type TProductViewPageProps = {
  productId: string;
};

export default async function ProductViewPage({
  productId
}: TProductViewPageProps) {
  let initialData = null;
  let pageTitle = 'Blood Donor Registration';

  if (productId !== 'new') {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/donors/${productId}`, {
        cache: 'no-store'
      });
      
      if (response.ok) {
        const result = await response.json();
        if (result.success) {
          initialData = result.data;
          pageTitle = `Edit Donor - ${result.data.fullName}`;
        } else {
          notFound();
        }
      } else {
        notFound();
      }
    } catch (error) {
      console.error('Error fetching donor:', error);
      notFound();
    }
  }

  return <DonorForm initialData={initialData} pageTitle={pageTitle} />;
}
