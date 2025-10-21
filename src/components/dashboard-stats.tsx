"use client"

import { useState, useEffect } from 'react'
import { Badge } from '@/components/ui/badge'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import { IconTrendingUp, IconUsers, IconDroplet, IconHeart, IconActivity } from '@tabler/icons-react'

interface DashboardStats {
  totalDonors: number
  bloodUnitsCollected: number
  activeDonors: number
  donationRate: number
  newRegistrations: number
}

export default function DashboardStats() {
  const [stats, setStats] = useState<DashboardStats>({
    totalDonors: 0,
    bloodUnitsCollected: 0,
    activeDonors: 0,
    donationRate: 0,
    newRegistrations: 0
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true)
        
        // Fetch donors data
        const response = await fetch('/api/donors?limit=1000')
        const data = await response.json()
        
        console.log('API Response:', data) // Debug log
        
        if (data.success && data.data) {
          const donors = data.data
          const totalDonors = donors.length
          
          console.log('Donors data:', donors.slice(0, 2)) // Debug first 2 donors
          
          // Calculate active donors (donated in last 6 months)
          const sixMonthsAgo = new Date()
          sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6)
          
          const activeDonors = donors.filter(donor => {
            if (!donor.lastDonationDate) return false
            return new Date(donor.lastDonationDate) >= sixMonthsAgo
          }).length
          
          // Calculate blood units collected (based on actual donations)
          const bloodUnitsCollected = donors.reduce((total, donor) => {
            // Count donations based on last donation date
            if (donor.lastDonationDate) {
              const lastDonation = new Date(donor.lastDonationDate)
              const monthsSinceLastDonation = Math.floor((new Date().getTime() - lastDonation.getTime()) / (1000 * 60 * 60 * 24 * 30))
              return total + Math.max(1, Math.floor(monthsSinceLastDonation / 3)) // Assume donation every 3 months
            }
            return total
          }, 0)
          
          // Calculate donation rate
          const donationRate = totalDonors > 0 ? Math.round((activeDonors / totalDonors) * 100) : 0
          
          // Calculate new registrations this month
          const thisMonth = new Date()
          thisMonth.setDate(1)
          const newRegistrations = donors.filter(donor => 
            new Date(donor.createdAt) >= thisMonth
          ).length
          
          setStats({
            totalDonors,
            bloodUnitsCollected,
            activeDonors,
            donationRate,
            newRegistrations
          })
        } else {
          console.log('API response structure:', data)
          // Handle case where API structure is different
          setStats({
            totalDonors: 0,
            bloodUnitsCollected: 0,
            activeDonors: 0,
            donationRate: 0,
            newRegistrations: 0
          })
        }
      } catch (error) {
        console.error('Error fetching stats:', error)
        // Set default values if API fails
        setStats({
          totalDonors: 0,
          bloodUnitsCollected: 0,
          activeDonors: 0,
          donationRate: 0,
          newRegistrations: 0
        })
      } finally {
        setLoading(false)
      }
    }

    fetchStats()
  }, [])

  if (loading) {
    return (
      <div className='grid grid-cols-2 md:grid-cols-4 gap-3'>
        {[...Array(4)].map((_, i) => (
          <Card key={i} className='animate-pulse'>
            <CardContent className='p-4'>
              <div className='h-3 bg-gray-200 rounded w-16 mb-2'></div>
              <div className='h-6 bg-gray-200 rounded w-12'></div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  return (
    <div className='grid grid-cols-2 md:grid-cols-4 gap-3'>
      <Card className='border-l-4 border-l-red-500'>
        <CardContent className='p-4'>
          <div className='flex items-center gap-2 mb-2'>
            <IconUsers className='h-4 w-4 text-red-500' />
            <span className='text-sm text-gray-600'>Total Donors</span>
          </div>
          <div className='text-2xl font-bold text-red-600'>
            {stats.totalDonors.toLocaleString()}
          </div>
          <div className='text-xs text-gray-500 mt-1'>
            +{stats.newRegistrations} this month
          </div>
        </CardContent>
      </Card>
      
      <Card className='border-l-4 border-l-green-500'>
        <CardContent className='p-4'>
          <div className='flex items-center gap-2 mb-2'>
            <IconDroplet className='h-4 w-4 text-green-500' />
            <span className='text-sm text-gray-600'>Blood Units</span>
          </div>
          <div className='text-2xl font-bold text-green-600'>
            {stats.bloodUnitsCollected.toLocaleString()}
          </div>
          <div className='text-xs text-gray-500 mt-1'>
            Units collected
          </div>
        </CardContent>
      </Card>
      
      <Card className='border-l-4 border-l-blue-500'>
        <CardContent className='p-4'>
          <div className='flex items-center gap-2 mb-2'>
            <IconHeart className='h-4 w-4 text-blue-500' />
            <span className='text-sm text-gray-600'>Active Donors</span>
          </div>
          <div className='text-2xl font-bold text-blue-600'>
            {stats.activeDonors.toLocaleString()}
          </div>
          <div className='text-xs text-gray-500 mt-1'>
            Last 6 months
          </div>
        </CardContent>
      </Card>
      
      <Card className='border-l-4 border-l-purple-500'>
        <CardContent className='p-4'>
          <div className='flex items-center gap-2 mb-2'>
            <IconActivity className='h-4 w-4 text-purple-500' />
            <span className='text-sm text-gray-600'>Engagement</span>
          </div>
          <div className='text-2xl font-bold text-purple-600'>
            {stats.donationRate}%
          </div>
          <div className='text-xs text-gray-500 mt-1'>
            Donation rate
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
