import DonorTable from '@/components/donor-table';

type ProductListingPage = {};

export default async function ProductListingPage({}: ProductListingPage) {
  // Fetch initial donor data
  let initialData = [];
  
  try {
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
    const response = await fetch(`${baseUrl}/api/donors?page=1&limit=10`, {
      cache: 'no-store',
      headers: {
        'Content-Type': 'application/json',
      }
    });

    console.log("API Response status:", response.status);
    
    if (response.ok) {
      const result = await response.json();
      console.log("API Response data:", result);
      
      if (result.success && result.data) {
        initialData = result.data;
        console.log("Initial data loaded:", initialData.length, "donors");
      } else {
        console.error("API returned success=false or no data:", result);
      }
    } else {
      const errorText = await response.text();
      console.error("API Error response:", response.status, errorText);
    }
  } catch (error) {
    console.error('Error fetching initial donor data:', error);
  }

  return <DonorTable initialData={initialData} />;
}
