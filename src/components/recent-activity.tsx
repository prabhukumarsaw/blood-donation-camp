"use client"

import { useState, useEffect } from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { IconUsers, IconDroplet, IconPlus, IconEye, IconTrendingUp } from '@tabler/icons-react'
import Link from 'next/link'

interface RecentActivity {
  id: string
  donorName: string
  bloodGroup: string
  timestamp: string
  status: 'active' | 'pending' | 'inactive'
}

export default function RecentActivity() {
  const [activities, setActivities] = useState<RecentActivity[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchRecentActivity = async () => {
      try {
        setLoading(true)
        
        // Fetch recent donors
        const response = await fetch('/api/donors?limit=5')
        const data = await response.json()
        
        console.log('Recent Activity API Response:', data) // Debug log
        
        if (data.success && data.data) {
          const recentActivities: RecentActivity[] = data.data.map((donor: any) => ({
            id: donor._id,
            donorName: donor.fullName,
            bloodGroup: donor.bloodGroup,
            timestamp: new Date(donor.createdAt).toLocaleDateString(),
            status: donor.status
          }))
          
          setActivities(recentActivities)
        } else {
          console.log('Recent Activity API structure:', data)
          setActivities([])
        }
      } catch (error) {
        console.error('Error fetching recent activity:', error)
        setActivities([])
      } finally {
        setLoading(false)
      }
    }

    fetchRecentActivity()
  }, [])

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge variant="outline" className="border-green-200 text-green-600">Active</Badge>
      case 'pending':
        return <Badge variant="outline" className="border-yellow-200 text-yellow-600">Pending</Badge>
      case 'inactive':
        return <Badge variant="outline" className="border-gray-200 text-gray-600">Inactive</Badge>
      default:
        return <Badge variant="outline">Unknown</Badge>
    }
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {/* Recent Activity */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <IconTrendingUp className="h-5 w-5 text-red-600" />
            Recent Donors
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-2">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="flex items-center gap-3 animate-pulse">
                  <div className="w-8 h-8 bg-gray-200 rounded-full"></div>
                  <div className="flex-1">
                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-1"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : activities.length > 0 ? (
            <div className="space-y-2">
              {activities.map((activity) => (
                <div key={activity.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50">
                  <div className="flex-shrink-0">
                    <IconUsers className="h-4 w-4 text-blue-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {activity.donorName}
                    </p>
                    <p className="text-xs text-gray-500">
                      {activity.bloodGroup} • {activity.timestamp}
                    </p>
                  </div>
                  <div>
                    {getStatusBadge(activity.status)}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-500 text-center py-4">No recent donors</p>
          )}
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <IconPlus className="h-5 w-5 text-red-600" />
            Quick Actions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Link href="/dashboard/doner-list/new">
              <Button className="w-full justify-start bg-red-600 hover:bg-red-700 text-sm">
                <IconPlus className="h-4 w-4 mr-2" />
                Add New Donor
              </Button>
            </Link>
            
            <Link href="/dashboard/doner-list">
              <Button variant="outline" className="w-full justify-start text-sm">
                <IconEye className="h-4 w-4 mr-2" />
                View All Donors
              </Button>
            </Link>
            
            <Button variant="outline" className="w-full justify-start text-sm">
              <IconDroplet className="h-4 w-4 mr-2" />
              Blood Inventory
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
