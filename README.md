# Blood Donation Platform

A comprehensive blood donation management system built with Next.js, Clerk authentication, and MongoDB.

## Features

### 🔐 Authentication & User Management
- **Clerk Integration**: Secure authentication with social login options
- **User Profiles**: Complete user management system
- **Role-based Access**: Protected routes and API endpoints

### 🩸 Donor Registration System
- **Comprehensive Form**: Detailed donor registration with validation
- **Mobile Number Validation**: Indian mobile number format validation
- **File Upload**: Photo and ID proof upload support
- **Health Screening**: Medical history and eligibility assessment
- **Consent Management**: Data usage consent and accuracy confirmation

### 📊 Advanced Donor Management
- **Enhanced Table View**: Complete donor information display
- **Advanced Filtering**: Filter by blood group, status, date range
- **Search Functionality**: Search across multiple fields
- **Pagination**: Efficient data loading with pagination
- **Status Management**: Active, Inactive, Pending, Suspended statuses

### 📈 Export & Reporting
- **Multiple Export Formats**: CSV, Excel (XLSX), and PDF export
- **Filtered Exports**: Export data based on applied filters
- **Donor Cards**: Downloadable donor registration cards
- **Comprehensive Reports**: Detailed donor information reports

### 🎨 Modern UI/UX
- **Responsive Design**: Mobile-first responsive interface
- **Modern Components**: Built with shadcn/ui components
- **Success Modals**: User-friendly success notifications
- **Loading States**: Proper loading and error handling
- **Accessibility**: WCAG compliant design

## Tech Stack

- **Frontend**: Next.js 15, React 19, TypeScript
- **Authentication**: Clerk
- **Database**: MongoDB with Mongoose
- **UI Components**: shadcn/ui, Tailwind CSS
- **Form Handling**: React Hook Form with Zod validation
- **File Upload**: React Dropzone
- **Export**: jsPDF, XLSX, File-saver
- **Icons**: Lucide React, Tabler Icons

## Getting Started

### Prerequisites

- Node.js 18+ 
- MongoDB (local or Atlas)
- Clerk account

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd blood-platform
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Environment Setup**
   ```bash
   cp env.example.txt .env
   ```

4. **Configure Environment Variables**
   
   Update `.env` with your configuration:
   
   ```env
   # Clerk Authentication
   NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
   CLERK_SECRET_KEY=your_clerk_secret_key
   
   # MongoDB
   MONGODB_URI=mongodb://localhost:27017/blood-platform
   MONGODB_DB_NAME=blood-platform
   
   # Base URL
   NEXT_PUBLIC_BASE_URL=http://localhost:3000
   ```

5. **Start MongoDB**
   ```bash
   # If using local MongoDB
   mongod
   ```

6. **Run the development server**
   ```bash
   pnpm dev
   ```

7. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## Project Structure

```
src/
├── app/                    # Next.js App Router
│   ├── api/               # API Routes
│   │   ├── donors/        # Donor management APIs
│   │   └── user/          # User management APIs
│   ├── auth/              # Authentication pages
│   └── dashboard/         # Dashboard pages
├── components/            # Reusable components
│   ├── donor-form.tsx     # Donor registration form
│   ├── donor-table.tsx    # Enhanced donor table
│   └── ui/                # shadcn/ui components
├── lib/                   # Utility libraries
│   ├── models/            # MongoDB models
│   ├── mongodb.ts         # Database connection
│   └── blood-donation-schema.ts # Validation schemas
└── types/                 # TypeScript type definitions
```

## API Endpoints

### Donor Management
- `POST /api/donors` - Create new donor
- `GET /api/donors` - Get donors with filtering
- `GET /api/donors/[id]` - Get specific donor
- `PUT /api/donors/[id]` - Update donor
- `DELETE /api/donors/[id]` - Delete donor
- `POST /api/donors/export` - Export donors data

### User Management
- `POST /api/user` - Sync user with Clerk
- `GET /api/user` - Get current user

## Database Schema

### User Model
```typescript
{
  clerkId: string;
  email: string;
  firstName: string;
  lastName: string;
  imageUrl: string;
  createdAt: Date;
  updatedAt: Date;
}
```

### Donor Model
```typescript
{
  donorId: string;           // Auto-generated (BD2024001)
  firstName: string;
  lastName: string;
  fullName: string;           // Auto-generated
  dateOfBirth: Date;
  gender: 'male' | 'female' | 'other';
  bloodGroup: 'O+' | 'O-' | 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-';
  weight: number;
  height: number;
  photo?: string;
  mobileNumber: string;       // Indian format validation
  email: string;
  permanentAddress: string;
  cityStatePin: string;
  emergencyContactName: string;
  emergencyContactNumber: string;
  // Health details
  takingMedication: boolean;
  chronicIllness: boolean;
  donatedBefore: boolean;
  lastDonationDate?: Date;
  surgeryInLast6Months: boolean;
  smokeOrAlcohol: boolean;
  eligibleForDonation: boolean;
  // Preferences
  willingToBeRegularDonor: boolean;
  notificationPreference: ('sms' | 'email' | 'whatsapp')[];
  idProof?: string;
  // Consent
  consentToUseData: boolean;
  confirmInformationAccurate: boolean;
  // System fields
  status: 'active' | 'inactive' | 'pending' | 'suspended';
  registeredBy: ObjectId;
  createdAt: Date;
  updatedAt: Date;
}
```

## Key Features Implementation

### 1. Enhanced Validation
- **Mobile Numbers**: Indian format validation (`/^(\+91|91)?[6-9]\d{9}$/`)
- **Age Validation**: 18-65 years age restriction
- **Email Validation**: Standard email format validation
- **Name Validation**: Letters and spaces only
- **Weight/Height**: Realistic range validation

### 2. File Upload System
- **Photo Upload**: Profile picture with size limits
- **ID Proof**: Document upload for verification
- **File Validation**: Type and size restrictions

### 3. Export System
- **CSV Export**: Comma-separated values for spreadsheet import
- **Excel Export**: Native Excel format with formatting
- **PDF Export**: Professional reports with tables and styling
- **Filtered Exports**: Export only filtered data

### 4. Advanced Filtering
- **Blood Group Filter**: Filter by specific blood types
- **Status Filter**: Filter by donor status
- **Date Range**: Filter by registration date range
- **Search**: Full-text search across multiple fields

## Deployment

### Vercel Deployment
1. Connect your GitHub repository to Vercel
2. Set environment variables in Vercel dashboard
3. Deploy automatically on push to main branch

### MongoDB Atlas Setup
1. Create MongoDB Atlas account
2. Create cluster and database
3. Get connection string
4. Update `MONGODB_URI` in environment variables

### Clerk Setup
1. Create Clerk account
2. Create new application
3. Configure authentication methods
4. Get API keys and update environment variables

## Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Support

For support, email support@bloodplatform.com or create an issue in the repository.