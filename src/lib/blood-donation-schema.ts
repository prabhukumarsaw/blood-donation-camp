import * as z from "zod"

// Enhanced mobile number validation for Indian numbers
const mobileNumberRegex = /^(\+91|91)?[6-9]\d{9}$/

export const bloodDonationFormSchema = z.object({
  // Personal Information
  firstName: z.string()
    .min(2, "First name must be at least 2 characters")
    .max(50, "First name must be less than 50 characters")
    .regex(/^[a-zA-Z\s]+$/, "First name can only contain letters and spaces"),
  lastName: z.string()
    .min(2, "Last name must be at least 2 characters")
    .max(50, "Last name must be less than 50 characters")
    .regex(/^[a-zA-Z\s]+$/, "Last name can only contain letters and spaces"),
  dateOfBirth: z.string()
    .min(1, "Date of birth is required")
    .refine((date) => {
      const birthDate = new Date(date)
      const today = new Date()
      const age = today.getFullYear() - birthDate.getFullYear()
      return age >= 18 && age <= 65
    }, "Age must be between 18 and 65 years"),
  gender: z.enum(["male", "female", "other"], {
    required_error: "Gender is required",
  }),

  // Physical Details
  bloodGroup: z.enum(["O+", "O-", "A+", "A-", "B+", "B-", "AB+", "AB-"], {
    required_error: "Blood group is required",
  }),
  weight: z.union([z.string(), z.number()])
    .transform((val) => String(val))
    .refine((val) => {
      const num = parseFloat(val);
      return !isNaN(num) && num >= 45 && num <= 150;
    }, "Weight must be between 45 and 150 kg"),
  height: z.union([z.string(), z.number()])
    .transform((val) => String(val))
    .refine((val) => {
      const num = parseFloat(val);
      return !isNaN(num) && num >= 140 && num <= 220;
    }, "Height must be between 140 and 220 cm"),
  photo: z.any().optional(),

  // Contact Details
  mobileNumber: z.string()
    .min(10, "Mobile number must be at least 10 digits")
    .max(15, "Mobile number must be less than 15 digits")
    .regex(mobileNumberRegex, "Please enter a valid Indian mobile number"),
  email: z.string()
    .email("Invalid email address")
    .max(100, "Email must be less than 100 characters"),
  permanentAddress: z.string()
    .min(10, "Address must be at least 10 characters")
    .max(200, "Address must be less than 200 characters"),
  cityStatePin: z.string()
    .min(5, "City/State/Pincode is required")
    .max(100, "City/State/Pincode must be less than 100 characters"),

  // Emergency Contact
  emergencyContactName: z.string()
    .min(2, "Emergency contact name is required")
    .max(50, "Emergency contact name must be less than 50 characters")
    .regex(/^[a-zA-Z\s]+$/, "Emergency contact name can only contain letters and spaces"),
  emergencyContactNumber: z.string()
    .min(10, "Emergency contact number must be at least 10 digits")
    .max(15, "Emergency contact number must be less than 15 digits")
    .regex(mobileNumberRegex, "Please enter a valid Indian mobile number"),

  // Health & Medical Details
  takingMedication: z.boolean().default(false),
  chronicIllness: z.boolean().default(false),
  donatedBefore: z.boolean().default(false),
  lastDonationDate: z.string().optional(),
  surgeryInLast6Months: z.boolean().default(false),
  smokeOrAlcohol: z.boolean().default(false),
  eligibleForDonation: z.boolean().default(false),

  // Preferences
  willingToBeRegularDonor: z.boolean().default(false),
  notificationPreference: z.array(z.enum(["sms", "email", "whatsapp"])).default([]),
  idProof: z.any().optional(),

  // Consent
  consentToUseData: z.boolean().refine((val) => val === true, "You must consent to use your data"),
  confirmInformationAccurate: z.boolean().refine((val) => val === true, "You must confirm the information is accurate"),
})
