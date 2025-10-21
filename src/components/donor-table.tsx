"use client"

import { useState, useEffect } from "react"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import {
  Search,
  Filter,
  Download,
  Eye,
  Edit,
  MoreHorizontal,
  FileText,
  FileSpreadsheet,
  FileDown,
  Calendar,
  MapPin,
  Phone,
  Mail,
  User,
  RefreshCw
} from "lucide-react"
import { format } from "date-fns"
import DonorForm from "@/components/donor-form"
import DonorReceipt from "@/components/donor-receipt"
import Link from "next/link"
import { IconPlus } from "@tabler/icons-react"

interface Donor {
  _id: string;
  donorId: string;
  fullName: string;
  bloodGroup: string;
  mobileNumber: string;
  email: string;
  permanentAddress: string;
  cityStatePin: string;
  lastDonationDate?: string;
  status: 'active' | 'inactive' | 'pending' | 'suspended';
  createdAt: string;
  registeredBy?: {
    firstName: string;
    lastName: string;
    email: string;
  };
}

interface DonorTableProps {
  initialData?: Donor[];
}

export default function DonorTable({ initialData = [] }: DonorTableProps) {
  const [donors, setDonors] = useState<Donor[]>(initialData)
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [bloodGroupFilter, setBloodGroupFilter] = useState("")
  const [statusFilter, setStatusFilter] = useState("")
  const [dateRange, setDateRange] = useState({ start: "", end: "" })
  const [selectedDonor, setSelectedDonor] = useState<Donor | null>(null)
  const [showViewModal, setShowViewModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showReceiptModal, setShowReceiptModal] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  const bloodGroups = ["O+", "O-", "A+", "A-", "B+", "B-", "AB+", "AB-"]
  const statuses = [
    { value: "active", label: "Active", color: "bg-green-100 text-green-800" },
    { value: "inactive", label: "Inactive", color: "bg-gray-100 text-gray-800" },
    { value: "pending", label: "Pending", color: "bg-yellow-100 text-yellow-800" },
    { value: "suspended", label: "Suspended", color: "bg-red-100 text-red-800" }
  ]

  const fetchDonors = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: "10",
        ...(searchTerm && { search: searchTerm }),
        ...(bloodGroupFilter && bloodGroupFilter !== 'all' && { bloodGroup: bloodGroupFilter }),
        ...(statusFilter && statusFilter !== 'all' && { status: statusFilter }),
        ...(dateRange.start && { startDate: dateRange.start }),
        ...(dateRange.end && { endDate: dateRange.end }),
      })

      console.log("Fetching donors with params:", params.toString())
      const response = await fetch(`/api/donors?${params}`)
      const result = await response.json()

      console.log("Fetch response:", result)

      if (result.success) {
        setDonors(result.data || [])
        setTotalPages(result.pagination?.pages || 1)
        console.log("Donors loaded:", result.data?.length || 0)
      } else {
        console.error("API returned error:", result.error)
        setDonors([])
      }
    } catch (error) {
      console.error("Error fetching donors:", error)
      setDonors([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDonors()
  }, [currentPage, searchTerm, bloodGroupFilter, statusFilter, dateRange])

  const handleExport = async (format: 'csv' | 'xlsx' | 'pdf') => {
    try {
      const response = await fetch('/api/donors/export', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          format,
          filters: {
            search: searchTerm,
            bloodGroup: bloodGroupFilter !== 'all' ? bloodGroupFilter : undefined,
            status: statusFilter !== 'all' ? statusFilter : undefined,
            startDate: dateRange.start,
            endDate: dateRange.end,
          }
        })
      })

      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `donors-${new Date().toISOString().split('T')[0]}.${format}`
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        window.URL.revokeObjectURL(url)
      }
    } catch (error) {
      console.error('Export error:', error)
    }
  }

  const getStatusBadge = (status: string) => {
    const statusConfig = statuses.find(s => s.value === status)
    return (
      <Badge className={statusConfig?.color || "bg-gray-100 text-gray-800"}>
        {statusConfig?.label || status}
      </Badge>
    )
  }

  const handleViewDonor = (donor: Donor) => {
    setSelectedDonor(donor)
    setShowViewModal(true)
  }

  const handleEditDonor = (donor: Donor) => {
    setSelectedDonor(donor)
    setShowEditModal(true)
  }

  const handleViewReceipt = (donor: Donor) => {
    setSelectedDonor(donor)
    setShowReceiptModal(true)
  }

  return (
    <div className="space-y-6">
      {/* Filters and Export - Redesigned to match image */}
      <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
        {/* Top Row - Filter Buttons and Date Pickers */}
        <div className="flex flex-wrap items-center gap-4 justify-between">
          <div className="flex items-center gap-2 ">
            <Button
              variant="outline"
              className="border-gray-300 text-gray-700 hover:bg-gray-50"
            >
              <Filter className="h-4 w-4 mr-2" />
              Filters By
            </Button>

            <Button
              variant="outline"
              className="border-gray-300 text-gray-700 hover:bg-gray-50"
            >
              <Filter className="h-4 w-4 mr-2" />
              Donor Category
            </Button>

            <div className="flex items-center gap-2">
              <div className="relative">
                <Calendar className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  type="date"
                  placeholder="Date From"
                  value={dateRange.start}
                  onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
                  className="pl-10 border-gray-300"
                />
              </div>
              <span className="text-gray-500">To</span>
              <div className="relative">
                <Calendar className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  type="date"
                  placeholder="To"
                  value={dateRange.end}
                  onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
                  className="pl-10 border-gray-300"
                />
              </div>
            </div>
          </div>
          <Link
            href='/dashboard/doner-list/new'
            className={buttonVariants({ variant: 'default', className: 'text-xs md:text-sm bg-red-600 hover:bg-red-700 text-white' })}
          >
            <IconPlus className='mr-2 h-4 w-4' /> Add Donor
          </Link>

        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">


        {/* Middle Row - Search, Import/Export, and Count */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Select value="10" onValueChange={() => { }}>
              <SelectTrigger className="w-20 border-gray-300">
                <SelectValue placeholder="10" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="10">10</SelectItem>
                <SelectItem value="25">25</SelectItem>
                <SelectItem value="50">50</SelectItem>
                <SelectItem value="100">100</SelectItem>
              </SelectContent>
            </Select>

            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 w-64 border-gray-300"
              />
            </div>
            <div className="flex items-center gap-2">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="border-gray-300 text-gray-700 hover:bg-gray-50">
                    <FileText className="h-4 w-4 mr-2" />
                    Import
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem>Import CSV</DropdownMenuItem>
                  <DropdownMenuItem>Import Excel</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="border-gray-300 text-gray-700 hover:bg-gray-50">
                    <Download className="h-4 w-4 mr-2" />
                    Export
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem onClick={() => handleExport('csv')}>
                    <FileText className="h-4 w-4 mr-2" />
                    Export CSV
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleExport('xlsx')}>
                    <FileSpreadsheet className="h-4 w-4 mr-2" />
                    Export Excel
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleExport('pdf')}>
                    <FileDown className="h-4 w-4 mr-2" />
                    Export PDF
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
          {/* Total Count Display */}
          <div className="flex justify-end ">
            <div className="text-sm text-gray-600">
              Total Number of Donor - <span className="text-2xl font-bold text-green-600">{donors.length}</span>
            </div>
          </div>

        </div>



        {/* Additional Filters Row */}
        {/* <div className="flex flex-wrap items-center gap-4">
          <Select value={bloodGroupFilter} onValueChange={setBloodGroupFilter}>
            <SelectTrigger className="w-48 border-gray-300">
              <SelectValue placeholder="Blood Group" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Blood Groups</SelectItem>
              {bloodGroups.map(group => (
                <SelectItem key={group} value={group}>{group}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-48 border-gray-300">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              {statuses.map(status => (
                <SelectItem key={status.value} value={status.value}>
                  {status.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Button 
            onClick={fetchDonors} 
            variant="outline" 
            size="sm" 
            disabled={loading}
            className="border-gray-300 text-gray-700 hover:bg-gray-50"
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div> */}
      </div>

      {/* Donors Table - Red and Black Theme */}
      <div className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-red-600 hover:bg-red-600">
                <TableHead className="text-white font-bold text-center">DONOR ID</TableHead>
                <TableHead className="text-white font-bold text-center">FULL NAME</TableHead>
                <TableHead className="text-white font-bold text-center">BLOOD GROUP</TableHead>
                <TableHead className="text-white font-bold text-center">CITY</TableHead>
                <TableHead className="text-white font-bold text-center">LAST DONATION</TableHead>
                <TableHead className="text-white font-bold text-center">NEXT ELIGIBLE DATE</TableHead>
                <TableHead className="text-white font-bold text-center">STATUS</TableHead>
                <TableHead className="text-white font-bold text-center">REPORT</TableHead>
                <TableHead className="text-white font-bold text-center">ACTION</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-8">
                    Loading...
                  </TableCell>
                </TableRow>
              ) : donors.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-8">
                    No donors found
                  </TableCell>
                </TableRow>
              ) : (
                donors.map((donor) => (
                  <TableRow key={donor._id} className="hover:bg-gray-50">
                    <TableCell className="font-mono text-sm text-center font-semibold">
                      {donor.donorId}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                          <User className="h-4 w-4 text-gray-600" />
                        </div>
                        <div>
                          <div className="font-medium text-gray-900">{donor.fullName}</div>
                          <div className="text-sm text-gray-500">{donor.mobileNumber}</div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge
                        className={`px-3 py-1 rounded-full text-sm font-medium ${donor.bloodGroup === 'A+' ? 'bg-purple-100 text-purple-800' :
                            donor.bloodGroup === 'B+' ? 'bg-green-100 text-green-800' :
                              donor.bloodGroup === 'AB+' ? 'bg-pink-100 text-pink-800' :
                                donor.bloodGroup === 'O+' ? 'bg-yellow-100 text-yellow-800' :
                                  'bg-gray-100 text-gray-800'
                          }`}
                      >
                        {donor.bloodGroup}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-center text-gray-600">
                      {donor.cityStatePin?.split(',')[0] || 'Delhi'}
                    </TableCell>
                    <TableCell className="text-center text-gray-600">
                      {donor.lastDonationDate ? (
                        format(new Date(donor.lastDonationDate), 'dd MMM yyyy')
                      ) : (
                        <span className="text-gray-400">Never</span>
                      )}
                    </TableCell>
                    <TableCell className="text-center text-gray-600">
                      {donor.lastDonationDate ? (
                        format(new Date(new Date(donor.lastDonationDate).getTime() + 90 * 24 * 60 * 60 * 1000), 'dd MMM yyyy')
                      ) : (
                        <span className="text-gray-400">N/A</span>
                      )}
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="flex items-center justify-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${donor.status === 'active' ? 'bg-green-500' : 'bg-red-500'
                          }`}></div>
                        <span className={`text-sm font-medium ${donor.status === 'active' ? 'text-green-700' : 'text-red-700'
                          }`}>
                          {donor.status === 'active' ? 'Active' : 'Not-Active'}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => handleViewReceipt(donor)}
                        className="text-red-600 hover:text-red-700"
                        title="Download Receipt"
                      >
                        <FileText className="h-4 w-4" />
                      </Button>
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="flex items-center justify-center gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEditDonor(donor)}
                          className="text-green-600 hover:text-green-700"
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleViewDonor(donor)}
                          className="text-purple-600 hover:text-purple-700"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center items-center gap-2 p-4 border-t border-gray-200">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="border-gray-300 text-gray-700 hover:bg-gray-50"
            >
              Previous
            </Button>
            <span className="text-sm text-gray-600">
              Page {currentPage} of {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="border-gray-300 text-gray-700 hover:bg-gray-50"
            >
              Next
            </Button>
          </div>
        )}
      </div>

      {/* View Donor Modal */}
      <Dialog open={showViewModal} onOpenChange={setShowViewModal}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Donor Details</DialogTitle>
          </DialogHeader>

          {selectedDonor && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <h3 className="font-semibold text-lg mb-2">Personal Information</h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Donor ID:</span>
                        <span className="font-mono">{selectedDonor.donorId}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Name:</span>
                        <span>{selectedDonor.fullName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Blood Group:</span>
                        <Badge variant="destructive">{selectedDonor.bloodGroup}</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Status:</span>
                        {getStatusBadge(selectedDonor.status)}
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-semibold text-lg mb-2">Contact Information</h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center gap-2">
                        <Phone className="h-4 w-4 text-gray-400" />
                        <span>{selectedDonor.mobileNumber}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Mail className="h-4 w-4 text-gray-400" />
                        <span>{selectedDonor.email}</span>
                      </div>
                      <div className="flex items-start gap-2">
                        <MapPin className="h-4 w-4 text-gray-400 mt-0.5" />
                        <div>
                          <div>{selectedDonor.permanentAddress}</div>
                          <div className="text-gray-600">{selectedDonor.cityStatePin}</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <h3 className="font-semibold text-lg mb-2">Donation History</h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Last Donation:</span>
                        <span>
                          {selectedDonor.lastDonationDate
                            ? format(new Date(selectedDonor.lastDonationDate), 'dd/MM/yyyy')
                            : 'Never'
                          }
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Registration Date:</span>
                        <span>{format(new Date(selectedDonor.createdAt), 'dd/MM/yyyy')}</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-semibold text-lg mb-2">Registration Details</h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Registered By:</span>
                        <span>
                          {selectedDonor.registeredBy
                            ? `${selectedDonor.registeredBy.firstName} ${selectedDonor.registeredBy.lastName}`
                            : 'Unknown'
                          }
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 justify-end pt-6 border-t border-gray-200">
                <Button
                  onClick={() => {
                    setShowViewModal(false)
                    setShowReceiptModal(true)
                  }}
                  className="bg-red-600 hover:bg-red-700 text-white"
                >
                  <FileText className="h-4 w-4 mr-2" />
                  Download Receipt
                </Button>
                <Button
                  onClick={() => setShowViewModal(false)}
                  variant="outline"
                  className="border-gray-300 text-gray-700 hover:bg-gray-50"
                >
                  Close
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit Donor Modal */}
      <Dialog open={showEditModal} onOpenChange={setShowEditModal}>
        <DialogContent className="max-w-none max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Donor</DialogTitle>
          </DialogHeader>

          {selectedDonor && (
            <DonorForm
              initialData={selectedDonor}
              pageTitle="Edit Donor Information"
              onSuccess={() => {
                setShowEditModal(false)
                fetchDonors()
              }}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Donor Receipt Modal */}
      {selectedDonor && (
        <DonorReceipt
          donor={selectedDonor}
          isOpen={showReceiptModal}
          onClose={() => setShowReceiptModal(false)}
        />
      )}
    </div>
  )
}
