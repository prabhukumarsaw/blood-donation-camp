import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IDonor extends Document {
  donorId: string;
  firstName: string;
  lastName: string;
  fullName: string;
  dateOfBirth: Date;
  gender: 'male' | 'female' | 'other';
  bloodGroup: 'O+' | 'O-' | 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-';
  weight: number;
  height: number;
  photo?: string;
  mobileNumber: string;
  email: string;
  permanentAddress: string;
  cityStatePin: string;
  emergencyContactName: string;
  emergencyContactNumber: string;
  takingMedication: boolean;
  chronicIllness: boolean;
  donatedBefore: boolean;
  lastDonationDate?: Date | null;
  surgeryInLast6Months: boolean;
  smokeOrAlcohol: boolean;
  eligibleForDonation: boolean;
  willingToBeRegularDonor: boolean;
  notificationPreference: ('sms' | 'email' | 'whatsapp')[];
  idProof?: string;
  consentToUseData: boolean;
  confirmInformationAccurate: boolean;
  status: 'active' | 'inactive' | 'pending' | 'suspended';
  registeredBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const DonorSchema = new Schema<IDonor>(
  {
    donorId: {
      type: String,
      required: [true, 'Donor ID is required'],
      unique: true,
      trim: true,
      index: true,
    },
    firstName: {
      type: String,
      required: [true, 'First name is required'],
      trim: true,
      minlength: [2, 'First name must be at least 2 characters long'],
      maxlength: [50, 'First name cannot exceed 50 characters'],
    },
    lastName: {
      type: String,
      required: [true, 'Last name is required'],
      trim: true,
      minlength: [1, 'Last name must be at least 1 character long'],
      maxlength: [50, 'Last name cannot exceed 50 characters'],
    },
    fullName: {
      type: String,
      required: true,
      trim: true,
    },
    dateOfBirth: {
      type: Date,
      required: [true, 'Date of birth is required'],
    },
    gender: {
      type: String,
      required: [true, 'Gender is required'],
      enum: {
        values: ['male', 'female', 'other'],
        message: 'Gender must be either male, female, or other',
      },
    },
    bloodGroup: {
      type: String,
      required: [true, 'Blood group is required'],
      enum: {
        values: ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'],
        message: 'Invalid blood group',
      },
    },
    weight: {
      type: Number,
      required: [true, 'Weight is required'],
      min: [40, 'Weight must be at least 40 kg'],
      max: [200, 'Weight cannot exceed 200 kg'],
    },
    height: {
      type: Number,
      required: [true, 'Height is required'],
      min: [100, 'Height must be at least 100 cm'],
      max: [250, 'Height cannot exceed 250 cm'],
    },
    photo: {
      type: String,
    },
    mobileNumber: {
      type: String,
      required: [true, 'Mobile number is required'],
      match: [/^[0-9]{10}$/, 'Please enter a valid 10-digit mobile number'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please enter a valid email address'],
      lowercase: true,
      trim: true,
    },
    permanentAddress: {
      type: String,
      required: [true, 'Permanent address is required'],
      trim: true,
    },
    cityStatePin: {
      type: String,
      required: [true, 'City/State/Pin is required'],
      trim: true,
    },
    emergencyContactName: {
      type: String,
      required: [true, 'Emergency contact name is required'],
      trim: true,
    },
    emergencyContactNumber: {
      type: String,
      required: [true, 'Emergency contact number is required'],
      match: [/^[0-9]{10}$/, 'Please enter a valid 10-digit mobile number'],
    },
    takingMedication: {
      type: Boolean,
      required: [true, 'Please specify if you are taking any medication'],
    },
    chronicIllness: {
      type: Boolean,
      required: [true, 'Please specify if you have any chronic illness'],
    },
    donatedBefore: {
      type: Boolean,
      required: [true, 'Please specify if you have donated blood before'],
    },
    lastDonationDate: {
      type: Date,
      required: function (this: IDonor) {
        return this.donatedBefore === true;
      },
    },
    surgeryInLast6Months: {
      type: Boolean,
      required: [true, 'Please specify if you had any surgery in the last 6 months'],
    },
    smokeOrAlcohol: {
      type: Boolean,
      required: [true, 'Please specify if you smoke or consume alcohol'],
    },
    eligibleForDonation: {
      type: Boolean,
      required: [true, 'Please specify if you are eligible for donation'],
    },
    willingToBeRegularDonor: {
      type: Boolean,
      required: [true, 'Please specify if you are willing to be a regular donor'],
    },
    notificationPreference: {
      type: [String],
      required: [true, 'Please select at least one notification preference'],
      enum: {
        values: ['sms', 'email', 'whatsapp'],
        message: 'Invalid notification preference',
      },
    },
    idProof: {
      type: String,
    },
    consentToUseData: {
      type: Boolean,
      required: [true, 'You must consent to use of your data'],
      validate: {
        validator: function (v: boolean) {
          return v === true;
        },
        message: 'You must consent to use of your data',
      },
    },
    confirmInformationAccurate: {
      type: Boolean,
      required: [true, 'You must confirm that the information provided is accurate'],
      validate: {
        validator: function (v: boolean) {
          return v === true;
        },
        message: 'You must confirm that the information provided is accurate',
      },
    },
    status: {
      type: String,
      enum: {
        values: ['active', 'inactive', 'pending', 'suspended'],
        message: 'Invalid status',
      },
      default: 'pending',
    },
    registeredBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Registered by user ID is required'],
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: function (doc, ret) {
        const { _id, __v, ...rest } = ret;
        return {
          id: _id,
          ...rest,
        };
      },
    },
  }
);

// Add indexes
DonorSchema.index({ donorId: 1 }, { unique: true });
DonorSchema.index({ email: 1 });
DonorSchema.index({ mobileNumber: 1 });
DonorSchema.index({ bloodGroup: 1 });
DonorSchema.index({ status: 1 });
DonorSchema.index({ 'registeredBy': 1 });
DonorSchema.index({ fullName: 'text', firstName: 'text', lastName: 'text' });

// Pre-save hook to ensure fullName is set
DonorSchema.pre<IDonor>('save', function (next) {
  if (this.isModified('firstName') || this.isModified('lastName') || !this.fullName) {
    this.fullName = `${this.firstName} ${this.lastName}`.trim();
  }
  next();
});

// Pre-save middleware to generate donorId
DonorSchema.pre<IDonor>('save', function (next) {
  if (this.isNew) {
    const year = new Date().getFullYear();
    const randomNum = Math.floor(100 + Math.random() * 900); // 3-digit random number
    this.donorId = `BD${year}${randomNum}`;
  }
  next();
});

// Create the model if it doesn't exist
DonorSchema.index({ bloodGroup: 1 });
DonorSchema.index({ status: 1 });
DonorSchema.index({ createdAt: -1 });

export const Donor = mongoose.models.Donor || mongoose.model<IDonor>('Donor', DonorSchema);
