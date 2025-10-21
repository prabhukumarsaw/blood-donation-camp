import PageContainer from '@/components/layout/page-container';
import DashboardStats from '@/components/dashboard-stats';
import RecentActivity from '@/components/recent-activity';
import ApiTest from '@/components/api-test';
import React from 'react';

export default function OverViewLayout({
  sales,
  bar_stats,
}: {
  sales: React.ReactNode;
  bar_stats: React.ReactNode;
}) {
  return (
    <PageContainer>
      <div className='flex flex-1 flex-col space-y-2 p-4'>
        <div className='flex items-center justify-between space-y-2'>
          <div>
            <h2 className='text-2xl font-bold tracking-tight text-red-600'>
              Blood Donation Dashboard 🩸
            </h2>
            <p className='text-gray-600 mt-1'>Real-time donor management and statistics</p>
          </div>
        </div>

        <DashboardStats />
        <RecentActivity />
        {/* <ApiTest /> */}
      </div>
    </PageContainer>
  );
}
