// app/api/users/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { auth, currentUser } from '@clerk/nextjs/server';
import connectDB from '@/lib/mongodb';
import { User } from '@/lib/models/user';

export async function POST(request: NextRequest) {
  try {
    console.log('=== User Sync API Called ===');
    
    // Check authentication
    const { userId } = await auth();
    if (!userId) {
      console.log('Unauthorized: No userId');
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    console.log('User authenticated with ID:', userId);

    // Connect to database
    await connectDB();
    console.log('Database connected');

    // Get user info from Clerk using currentUser()
    const clerkUser = await currentUser();
    console.log('Clerk user data:', clerkUser);

    if (!clerkUser) {
      console.log('Clerk user data not found');
      return NextResponse.json(
        { error: 'User data not available from authentication provider' },
        { status: 404 }
      );
    }

    // Extract user data with fallbacks
    const userEmail = clerkUser.emailAddresses[0]?.emailAddress;
    const userFirstName = clerkUser.firstName || 'Unknown';
    const userLastName = clerkUser.lastName || 'User';
    const userImageUrl = clerkUser.imageUrl || '';

    console.log('Extracted user data:', {
      email: userEmail,
      firstName: userFirstName,
      lastName: userLastName,
      imageUrl: userImageUrl
    });

    if (!userEmail) {
      console.log('No email found for user');
      return NextResponse.json(
        { error: 'Email address is required' },
        { status: 400 }
      );
    }

    // Check if user already exists
    let user = await User.findOne({ clerkId: userId });
    console.log('Existing user found:', !!user);
    
    if (!user) {
      // Create new user
      console.log('Creating new user in database...');
      user = await User.create({
        clerkId: userId,
        email: userEmail,
        firstName: userFirstName,
        lastName: userLastName,
        imageUrl: userImageUrl,
      });
      console.log('New user created:', user._id);
    } else {
      // Update existing user
      console.log('Updating existing user...');
      user.email = userEmail;
      user.firstName = userFirstName;
      user.lastName = userLastName;
      user.imageUrl = userImageUrl;
      await user.save();
      console.log('User updated successfully');
    }

    return NextResponse.json({
      success: true,
      message: 'User synchronized successfully',
      user: {
        id: user._id,
        clerkId: user.clerkId,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        imageUrl: user.imageUrl,
        createdAt: user.createdAt,
      }
    });

  } catch (error: any) {
    console.error('User sync error:', error);
    
    if (error.code === 11000) {
      return NextResponse.json(
        { error: 'User with this email already exists' },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Internal server error', details: error.message },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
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

    // Get user from database
    const user = await User.findOne({ clerkId: userId });
    
    if (!user) {
      return NextResponse.json(
        { error: 'User not found in database' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      user: {
        id: user._id,
        clerkId: user.clerkId,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        imageUrl: user.imageUrl,
        createdAt: user.createdAt,
      }
    });

  } catch (error) {
    console.error('Get user error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}