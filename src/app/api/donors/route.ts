import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { writeFile } from 'fs/promises';
import { join } from 'path';
import { v4 as uuidv4 } from 'uuid';
import connectDB from '@/lib/mongodb';
import { Donor } from '@/lib/models/donor';
import { User } from '@/lib/models/user';
import { bloodDonationFormSchema } from '@/lib/blood-donation-schema';

// Helper function to handle file uploads
async function uploadFile(file: File, directory: string = 'uploads'): Promise<string> {
  try {
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const filename = `${uuidv4()}-${file.name}`;
    const path = join(process.cwd(), 'public', directory, filename);
    await writeFile(path, buffer);
    return `/${directory}/${filename}`;
  } catch (error) {
    console.error('Error uploading file:', error);
    throw new Error('Failed to upload file');
  }
}

export async function GET(request: NextRequest) {
  try {
    console.log('API route called:', request.url);
    
    // Check authentication
    const { userId } = await auth();
    
    if (!userId) {
      console.log('No user ID found');
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    console.log('User authenticated:', userId);

    // Connect to database
    try {
      await connectDB();
      console.log('Database connected successfully');
    } catch (dbError) {
      console.error('Database connection failed:', dbError);
      return NextResponse.json(
        { 
          error: 'Database connection failed. Please check your MongoDB setup.',
          details: 'See QUICK_FIX.md for setup instructions'
        },
        { status: 503 }
      );
    }

    // Get query parameters
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const search = searchParams.get('search') || '';
    const bloodGroup = searchParams.get('bloodGroup') || '';
    const status = searchParams.get('status') || '';
    const startDate = searchParams.get('startDate') || '';
    const endDate = searchParams.get('endDate') || '';

    console.log('Query params:', { page, limit, search, bloodGroup, status, startDate, endDate });

    // Build query
    const query: any = {};

    // Search functionality
    if (search) {
      query.$or = [
        { fullName: { $regex: search, $options: 'i' } },
        { donorId: { $regex: search, $options: 'i' } },
        { mobileNumber: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    // Blood group filter
    if (bloodGroup && bloodGroup !== 'all') {
      query.bloodGroup = bloodGroup;
    }

    // Status filter
    if (status && status !== 'all') {
      query.status = status;
    }

    // Date range filter
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) {
        query.createdAt.$gte = new Date(startDate);
      }
      if (endDate) {
        query.createdAt.$lte = new Date(endDate);
      }
    }

    // Calculate pagination
    const skip = (page - 1) * limit;

    console.log('Final query:', query);

    // Fetch donors with pagination
    const [donors, totalCount] = await Promise.all([
      Donor.find(query)
        .populate('registeredBy', 'firstName lastName email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Donor.countDocuments(query)
    ]);

    console.log('Found donors:', donors.length, 'Total count:', totalCount);

    // Calculate pagination info
    const totalPages = Math.ceil(totalCount / limit);

    return NextResponse.json({
      success: true,
      data: donors,
      pagination: {
        currentPage: page,
        totalPages,
        totalCount,
        limit,
        hasNext: page < totalPages,
        hasPrev: page > 1
      }
    });

  } catch (error: any) {
    console.error('Error fetching donors:', error);
    return NextResponse.json(
      { 
        success: false,
        error: 'Failed to fetch donors',
        details: error.message 
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    // Check authentication
    const { userId, user: clerkUser } = await auth();
    
    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Connect to database
    try {
      await connectDB();
    } catch (dbError) {
      console.error('Database connection failed:', dbError);
      return NextResponse.json(
        { 
          error: 'Database connection failed. Please check your MongoDB setup.',
          details: 'See QUICK_FIX.md for setup instructions'
        },
        { status: 503 }
      );
    }

    // Parse form data
    const formData = await request.formData();
    
    // Handle file uploads first
    let photoUrl = '';
    let idProofUrl = '';
    
    const photoFile = formData.get('photo') as File | null;
    if (photoFile && photoFile.size > 0) {
      photoUrl = await uploadFile(photoFile);
    }
    
    const idProofFile = formData.get('idProof') as File | null;
    if (idProofFile && idProofFile.size > 0) {
      idProofUrl = await uploadFile(idProofFile, 'id-proofs');
    }
    
    // Convert FormData to object
    const data: any = {};
    const notificationPreferences: string[] = [];
    
    // Process all form fields
    for (const [key, value] of formData.entries()) {
      // Skip files as they're already processed
      if (key === 'photo' || key === 'idProof') continue;
      
      // Handle notification preferences
      if (key === 'notificationPreference') {
        notificationPreferences.push(value as string);
        continue;
      }
      
      // Handle other fields
      if (key === 'weight' || key === 'height') {
        data[key] = parseFloat(value as string) || 0;
      } else if (['takingMedication', 'chronicIllness', 'donatedBefore', 
                 'surgeryInLast6Months', 'smokeOrAlcohol', 'eligibleForDonation', 
                 'willingToBeRegularDonor', 'consentToUseData', 'confirmInformationAccurate'].includes(key)) {
        data[key] = value === 'true';
      } else {
        data[key] = value;
      }
    }
    
    // Add notification preferences if any
    if (notificationPreferences.length > 0) {
      data.notificationPreference = notificationPreferences;
    }

    // Validate the data
    const validatedData = bloodDonationFormSchema.parse(data);

    // Check if user exists, if not create one
    let user = await User.findOne({ clerkId: userId });
    if (!user) {
      if (!clerkUser) {
        return NextResponse.json(
          { error: 'User not found' },
          { status: 404 }
        );
      }

      user = await User.create({
        clerkId: userId,
        email: clerkUser.emailAddresses[0]?.emailAddress || '',
        firstName: clerkUser.firstName || '',
        lastName: clerkUser.lastName || '',
        imageUrl: clerkUser.imageUrl || '',
      });
    }

    // Check if donor already exists with same mobile number or email
    const existingDonor = await Donor.findOne({
      $or: [
        { mobileNumber: validatedData.mobileNumber },
        { email: validatedData.email }
      ]
    });

    if (existingDonor) {
      return NextResponse.json(
        { error: 'Donor with this mobile number or email already exists' },
        { status: 400 }
      );
    }

    // Generate donor ID
    const donorId = `DON-${Date.now().toString().slice(-6)}`;
    
    // Create donor record
    const donor = await Donor.create({
      ...data,
      donorId,
      fullName: `${data.firstName} ${data.lastName}`.trim(),
      registeredBy: user._id,
      status: 'active',
      dateOfBirth: new Date(data.dateOfBirth),
      lastDonationDate: data.lastDonationDate ? new Date(data.lastDonationDate) : null,
      photo: photoUrl || undefined,
      idProof: idProofUrl || undefined,

      lastDonationDate: validatedData.lastDonationDate ? new Date(validatedData.lastDonationDate) : undefined,
    });

    // Return success response with donor details
    return NextResponse.json({
      success: true,
      message: 'Donor registration successful!',
      donor: {
        donorId: donor.donorId,
        fullName: donor.fullName,
        bloodGroup: donor.bloodGroup,
        mobileNumber: donor.mobileNumber,
        email: donor.email,
        status: donor.status,
        createdAt: donor.createdAt,
      }
    });

  } catch (error: any) {
    console.error('Donor registration error:', error);
    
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
