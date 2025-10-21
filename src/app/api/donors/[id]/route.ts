import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import connectDB from '@/lib/mongodb';
import { Donor } from '@/lib/models/donor';
import { bloodDonationFormSchema } from '@/lib/blood-donation-schema';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

    // Get donor by ID
    const donor = await Donor.findById(params.id)
      .populate('registeredBy', 'firstName lastName email')
      .lean();

    if (!donor) {
      return NextResponse.json(
        { error: 'Donor not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: donor
    });

  } catch (error) {
    console.error('Get donor error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

    // Parse form data
    const formData = await request.formData();
    
    // Convert FormData to object
    const data: any = {};
    for (const [key, value] of formData.entries()) {
      if (key.includes('[') && key.includes(']')) {
        // Handle array fields like notificationPreference
        const fieldName = key.split('[')[0];
        const index = parseInt(key.split('[')[1].split(']')[0]);
        
        if (!data[fieldName]) {
          data[fieldName] = [];
        }
        data[fieldName][index] = value;
      } else {
        // Handle regular fields
        if (key === 'weight' || key === 'height') {
          data[key] = value as string;
        } else if (key === 'takingMedication' || key === 'chronicIllness' || 
                   key === 'donatedBefore' || key === 'surgeryInLast6Months' || 
                   key === 'smokeOrAlcohol' || key === 'eligibleForDonation' || 
                   key === 'willingToBeRegularDonor' || key === 'consentToUseData' || 
                   key === 'confirmInformationAccurate') {
          data[key] = value === 'true';
        } else {
          data[key] = value;
        }
      }
    }

    // Validate the data
    const validatedData = bloodDonationFormSchema.parse(data);

    // Check if donor exists
    const existingDonor = await Donor.findById(params.id);
    if (!existingDonor) {
      return NextResponse.json(
        { error: 'Donor not found' },
        { status: 404 }
      );
    }

    // Check if another donor exists with same mobile number or email
    const duplicateDonor = await Donor.findOne({
      _id: { $ne: params.id },
      $or: [
        { mobileNumber: validatedData.mobileNumber },
        { email: validatedData.email }
      ]
    });

    if (duplicateDonor) {
      return NextResponse.json(
        { error: 'Another donor with this mobile number or email already exists' },
        { status: 400 }
      );
    }

    // Update donor record
    const updatedDonor = await Donor.findByIdAndUpdate(
      params.id,
      {
        ...validatedData,
        weight: parseFloat(validatedData.weight),
        height: parseFloat(validatedData.height),
        dateOfBirth: new Date(validatedData.dateOfBirth),
        lastDonationDate: validatedData.lastDonationDate ? new Date(validatedData.lastDonationDate) : undefined,
      },
      { new: true, runValidators: true }
    ).populate('registeredBy', 'firstName lastName email');

    return NextResponse.json({
      success: true,
      message: 'Donor updated successfully!',
      data: updatedDonor
    });

  } catch (error: any) {
    console.error('Update donor error:', error);
    
    if (error.name === 'ZodError') {
      return NextResponse.json(
        { 
          error: 'Validation failed',
          details: error.errors 
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

    // Check if donor exists
    const donor = await Donor.findById(params.id);
    if (!donor) {
      return NextResponse.json(
        { error: 'Donor not found' },
        { status: 404 }
      );
    }

    // Delete donor
    await Donor.findByIdAndDelete(params.id);

    return NextResponse.json({
      success: true,
      message: 'Donor deleted successfully!'
    });

  } catch (error) {
    console.error('Delete donor error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
