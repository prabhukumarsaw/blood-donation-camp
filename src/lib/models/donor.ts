import mongoose, { Document, Schema } from 'mongoose';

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
  lastDonationDate?: Date;
  surgeryInLast6Months: boolean;
  smokeOrAlcohol: boolean;
  eligibleForDonation: boolean;
  willingToBeRegularDonor: boolean;
  notificationPreference: ('sms' | 'email' | 'whatsapp')[];
  idProof?: string;
  consentToUseData: boolean;
  confirmInformationAccurate: boolean;
  status: 'active' | 'inactive' | 'pending' | 'suspended';
  registeredBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const DonorSchema = new Schema<IDonor>({
  donorId: {
    type: String,
    required: true,
    unique: true,
  },
  firstName: {
    type: String,
    required: true,
    trim: true,
  },
  lastName: {
    type: String,
    required: true,
    trim: true,
  },
  fullName: {
    type: String,
    required: true,
    trim: true,
  },
  dateOfBirth: {
    type: Date,
    required: true,
  },
  gender: {
    type: String,
    required: true,
    enum: ['male', 'female', 'other'],
  },
  bloodGroup: {
    type: String,
    required: true,
    enum: ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'],
  },
  weight: {
    type: Number,
    required: true,
    min: 1,
  },
  height: {
    type: Number,
    required: true,
    min: 1,
  },
  photo: {
    type: String,
  },
  mobileNumber: {
    type: String,
    required: true,
    match: /^[+]?[(]?[0-9]{1,4}[)]?[-\s.]?[(]?[0-9]{1,4}[)]?[-\s.]?[0-9]{1,9}$/,
  },
  email: {
    type: String,
    required: true,
    match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  },
  permanentAddress: {
    type: String,
    required: true,
    trim: true,
  },
  cityStatePin: {
    type: String,
    required: true,
    trim: true,
  },
  emergencyContactName: {
    type: String,
    required: true,
    trim: true,
  },
  emergencyContactNumber: {
    type: String,
    required: true,
    match: /^[+]?[(]?[0-9]{1,4}[)]?[-\s.]?[(]?[0-9]{1,4}[)]?[-\s.]?[0-9]{1,9}$/,
  },
  takingMedication: {
    type: Boolean,
    default: false,
  },
  chronicIllness: {
    type: Boolean,
    default: false,
  },
  donatedBefore: {
    type: Boolean,
    default: false,
  },
  lastDonationDate: {
    type: Date,
  },
  surgeryInLast6Months: {
    type: Boolean,
    default: false,
  },
  smokeOrAlcohol: {
    type: Boolean,
    default: false,
  },
  eligibleForDonation: {
    type: Boolean,
    default: false,
  },
  willingToBeRegularDonor: {
    type: Boolean,
    default: false,
  },
  notificationPreference: [{
    type: String,
    enum: ['sms', 'email', 'whatsapp'],
  }],
  idProof: {
    type: String,
  },
  consentToUseData: {
    type: Boolean,
    required: true,
    default: false,
  },
  confirmInformationAccurate: {
    type: Boolean,
    required: true,
    default: false,
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'pending', 'suspended'],
    default: 'pending',
  },
  registeredBy: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
}, {
  timestamps: true,
});

// Pre-save middleware to generate donorId and fullName
DonorSchema.pre('save', function(next) {
  if (this.isNew) {
    // Generate donorId (e.g., BD2024001)
    const year = new Date().getFullYear();
    const randomNum = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    this.donorId = `BD${year}${randomNum}`;
  }
  
  // Generate fullName
  this.fullName = `${this.firstName} ${this.lastName}`.trim();
  
  next();
});

// Index for better query performance
DonorSchema.index({ donorId: 1 });
DonorSchema.index({ bloodGroup: 1 });
DonorSchema.index({ status: 1 });
DonorSchema.index({ createdAt: -1 });

export const Donor = mongoose.models.Donor || mongoose.model<IDonor>('Donor', DonorSchema);
