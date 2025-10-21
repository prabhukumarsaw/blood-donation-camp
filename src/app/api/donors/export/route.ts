import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import connectDB from '@/lib/mongodb';
import { Donor } from '@/lib/models/donor';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

export async function POST(request: NextRequest) {
  try {
    // Check authentication
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Connect to database
    await connectDB();

    const { format, filters } = await request.json();
    
    // Build filter object
    const filter: any = {};
    
    if (filters.bloodGroup) {
      filter.bloodGroup = filters.bloodGroup;
    }
    
    if (filters.status) {
      filter.status = filters.status;
    }
    
    if (filters.search) {
      filter.$or = [
        { fullName: { $regex: filters.search, $options: 'i' } },
        { donorId: { $regex: filters.search, $options: 'i' } },
        { mobileNumber: { $regex: filters.search, $options: 'i' } },
        { email: { $regex: filters.search, $options: 'i' } }
      ];
    }
    
    if (filters.startDate && filters.endDate) {
      filter.createdAt = {
        $gte: new Date(filters.startDate),
        $lte: new Date(filters.endDate)
      };
    }

    // Get all donors matching filters
    const donors = await Donor.find(filter)
      .populate('registeredBy', 'firstName lastName email')
      .sort({ createdAt: -1 })
      .lean();

    // Prepare data for export
    const exportData = donors.map(donor => ({
      'Donor ID': donor.donorId,
      'Full Name': donor.fullName,
      'Blood Group': donor.bloodGroup,
      'Mobile Number': donor.mobileNumber,
      'Email': donor.email,
      'Address': donor.permanentAddress,
      'City/State/Pin': donor.cityStatePin,
      'Last Donation': donor.lastDonationDate ? new Date(donor.lastDonationDate).toLocaleDateString() : 'Never',
      'Status': donor.status,
      'Eligible': donor.eligibleForDonation ? 'Yes' : 'No',
      'Regular Donor': donor.willingToBeRegularDonor ? 'Yes' : 'No',
      'Registration Date': new Date(donor.createdAt).toLocaleDateString(),
      'Registered By': donor.registeredBy ? `${donor.registeredBy.firstName} ${donor.registeredBy.lastName}` : 'Unknown'
    }));

    if (format === 'csv') {
      // Generate CSV
      const csvContent = generateCSV(exportData);
      return new NextResponse(csvContent, {
        headers: {
          'Content-Type': 'text/csv',
          'Content-Disposition': `attachment; filename="donors-${new Date().toISOString().split('T')[0]}.csv"`
        }
      });
    } else if (format === 'xlsx') {
      // Generate Excel
      const workbook = XLSX.utils.book_new();
      const worksheet = XLSX.utils.json_to_sheet(exportData);
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Donors');
      
      const excelBuffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
      
      return new NextResponse(excelBuffer, {
        headers: {
          'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          'Content-Disposition': `attachment; filename="donors-${new Date().toISOString().split('T')[0]}.xlsx"`
        }
      });
    } else if (format === 'pdf') {
      // Generate PDF
      const pdf = new jsPDF('landscape');
      
      // Add title
      pdf.setFontSize(16);
      pdf.text('Blood Donor Registry Report', 14, 15);
      
      // Add date
      pdf.setFontSize(10);
      pdf.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 25);
      
      // Add table
      const tableData = exportData.map(row => Object.values(row));
      const tableHeaders = Object.keys(exportData[0] || {});
      
      (pdf as any).autoTable({
        head: [tableHeaders],
        body: tableData,
        startY: 30,
        styles: { fontSize: 8 },
        headStyles: { fillColor: [220, 53, 69] },
        alternateRowStyles: { fillColor: [248, 249, 250] }
      });
      
      const pdfBuffer = pdf.output('arraybuffer');
      
      return new NextResponse(pdfBuffer, {
        headers: {
          'Content-Type': 'application/pdf',
          'Content-Disposition': `attachment; filename="donors-${new Date().toISOString().split('T')[0]}.pdf"`
        }
      });
    }

    return NextResponse.json(
      { error: 'Invalid format specified' },
      { status: 400 }
    );

  } catch (error) {
    console.error('Export error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

function generateCSV(data: any[]): string {
  if (data.length === 0) return '';
  
  const headers = Object.keys(data[0]);
  const csvRows = [headers.join(',')];
  
  for (const row of data) {
    const values = headers.map(header => {
      const value = row[header];
      // Escape commas and quotes
      if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
        return `"${value.replace(/"/g, '""')}"`;
      }
      return value;
    });
    csvRows.push(values.join(','));
  }
  
  return csvRows.join('\n');
}
