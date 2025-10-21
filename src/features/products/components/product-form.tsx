"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import type * as z from "zod"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Form } from "@/components/ui/form"
import { FormInput } from "@/components/forms/form-input"
import { FormSelect } from "@/components/forms/form-select"
import { FormCheckbox } from "@/components/forms/form-checkbox"
import { FormFileUpload } from "@/components/forms/form-file-upload"
import { bloodDonationFormSchema } from "@/lib/blood-donation-schema"

export default function BloodDonationForm() {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitMessage, setSubmitMessage] = useState<{ type: "success" | "error"; message: string } | null>(null)

  const form = useForm<z.infer<typeof bloodDonationFormSchema>>({
    resolver: zodResolver(bloodDonationFormSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      dateOfBirth: "",
      gender: "",
      bloodGroup: "",
      weight: "",
      height: "",
      photo: undefined,
      mobileNumber: "",
      email: "",
      permanentAddress: "",
      cityStatePin: "",
      emergencyContactName: "",
      emergencyContactNumber: "",
      takingMedication: false,
      chronicIllness: false,
      donatedBefore: false,
      lastDonationDate: "",
      surgeryInLast6Months: false,
      smokeOrAlcohol: false,
      eligibleForDonation: false,
      willingToBeRegularDonor: false,
      notificationPreference: [],
      idProof: undefined,
      consentToUseData: false,
      confirmInformationAccurate: false,
    },
  })

  async function onSubmit(values: z.infer<typeof bloodDonationFormSchema>) {
    setIsSubmitting(true)
    setSubmitMessage(null)

    try {
      const formData = new FormData()

      Object.entries(values).forEach(([key, value]) => {
        if (key !== "photo" && key !== "idProof" && key !== "notificationPreference") {
          if (Array.isArray(value)) {
            value.forEach((item, index) => {
              formData.append(`${key}[${index}]`, item)
            })
          } else if (typeof value === "boolean") {
            formData.append(key, String(value))
          } else {
            formData.append(key, String(value || ""))
          }
        }
      })

      if (values.notificationPreference && values.notificationPreference.length > 0) {
        values.notificationPreference.forEach((pref, index) => {
          formData.append(`notificationPreference[${index}]`, pref)
        })
      }

      if (values.photo && values.photo.length > 0) {
        formData.append("photo", values.photo[0])
      }
      if (values.idProof && values.idProof.length > 0) {
        formData.append("idProof", values.idProof[0])
      }

      const response = await fetch("/api/donors", {
        method: "POST",
        body: formData,
      })

      if (!response.ok) {
        throw new Error("Failed to submit form")
      }

      setSubmitMessage({
        type: "success",
        message: "Blood donation registration submitted successfully!",
      })
      form.reset()
    } catch (error) {
      setSubmitMessage({
        type: "error",
        message: error instanceof Error ? error.message : "An error occurred while submitting the form",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="w-full ">
      {/* Header */}
      <div className="relative overflow-hidden bg-red-600 py-12 sm:py-16">
        <div className="absolute inset-0 opacity-10">
          <svg className="h-full w-full" viewBox="0 0 1200 400" preserveAspectRatio="none">
            <path d="M0,200 Q300,100 600,200 T1200,200 L1200,400 L0,400 Z" fill="currentColor" />
          </svg>
        </div>

        <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-8 sm:flex-row">
            <div className="text-center sm:text-left">
              <h1 className="text-4xl font-bold text-white sm:text-5xl">BLOOD DONATION</h1>
              <p className="mt-2 text-xl text-red-100">Donor Registration Form</p>
            </div>

            <div className="flex-shrink-0">
              <div className="relative h-32 w-32 rounded-full bg-gradient-to-br from-red-400 to-red-600 p-1 shadow-lg">
                <div className="flex h-full w-full items-center justify-center rounded-full bg-red-500">
                  <svg className="h-16 w-16 text-white" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm3.5-9c.83 0 1.5-.67 1.5-1.5S16.33 8 15.5 8 14 8.67 14 9.5s.67 1.5 1.5 1.5zm-7 0c.83 0 1.5-.67 1.5-1.5S9.33 8 8.5 8 7 8.67 7 9.5 7.67 11 8.5 11zm3.5 6.5c2.33 0 4.31-1.46 5.11-3.5H6.89c.8 2.04 2.78 3.5 5.11 3.5z" />
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Form Content */}
      <div className="mx-auto max-w-none px-4 py-8 sm:px-6 lg:px-8">
        <div>
          <CardContent className="p-6 sm:p-8">
            {submitMessage && (
              <div
                className={`mb-6 rounded-lg p-4 ${
                  submitMessage.type === "success" ? "bg-green-50 text-green-800" : "bg-red-50 text-red-800"
                }`}
              >
                {submitMessage.message}
              </div>
            )}

            <Form form={form} onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              {/* Donor Personal Information */}
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-gray-900">Donor Personal Information</h2>

                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  <FormInput
                    control={form.control}
                    name="firstName"
                    label="Your First Name"
                    placeholder="Enter your first name"
                    required
                  />
                  <FormInput
                    control={form.control}
                    name="lastName"
                    label="Your Last Name"
                    placeholder="Enter your last name"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  <FormInput
                    control={form.control}
                    name="dateOfBirth"
                    label="Date of Birth / Age"
                    placeholder="dd/mm/yyyy"
                    required
                  />
                  <FormSelect
                    control={form.control}
                    name="gender"
                    label="Gender (Male / Female / Other)"
                    placeholder="Please Select"
                    required
                    options={[
                      { label: "Male", value: "male" },
                      { label: "Female", value: "female" },
                      { label: "Other", value: "other" },
                    ]}
                  />
                </div>
              </div>

              {/* Physical Details */}
              <div className="space-y-6 border-t pt-8">
                <h2 className="text-2xl font-bold text-gray-900">Physical Details</h2>

                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  <FormSelect
                    control={form.control}
                    name="bloodGroup"
                    label="Blood Group"
                    placeholder="Please Select"
                    required
                    options={[
                      { label: "O+", value: "O+" },
                      { label: "O-", value: "O-" },
                      { label: "A+", value: "A+" },
                      { label: "A-", value: "A-" },
                      { label: "B+", value: "B+" },
                      { label: "B-", value: "B-" },
                      { label: "AB+", value: "AB+" },
                      { label: "AB-", value: "AB-" },
                    ]}
                  />
                  <FormInput
                    control={form.control}
                    name="weight"
                    label="Weight (in kg)"
                    placeholder="Enter weight"
                    type="number"
                    min="0"
                    step="0.1"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  <FormInput
                    control={form.control}
                    name="height"
                    label="Height (in cm)"
                    placeholder="Enter height"
                    type="number"
                    min="0"
                    step="0.1"
                    required
                  />
                  <FormFileUpload
                    control={form.control}
                    name="photo"
                    label="Photo"
                    description="Upload your photo"
                    config={{
                      maxSize: 5 * 1024 * 1024,
                      maxFiles: 1,
                    }}
                  />
                </div>
              </div>

              {/* Donor Contact Details */}
              <div className="space-y-6 border-t pt-8">
                <h2 className="text-2xl font-bold text-gray-900">Donor Contact Details</h2>

                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  <FormInput
                    control={form.control}
                    name="mobileNumber"
                    label="Mobile Number (OTP verification)"
                    placeholder="+91 XXXXXXXXXX"
                    type="tel"
                    required
                  />
                  <FormInput
                    control={form.control}
                    name="email"
                    label="Email Address"
                    placeholder="xyz@gmail.com"
                    type="email"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  <FormInput
                    control={form.control}
                    name="permanentAddress"
                    label="Permanent Address"
                    placeholder="Enter your address"
                    required
                  />
                  <FormInput
                    control={form.control}
                    name="cityStatePin"
                    label="City / State / Pincode"
                    placeholder="Enter city, state and pincode"
                    required
                  />
                </div>
              </div>

              {/* Emergency Contact Details */}
              <div className="space-y-6 border-t pt-8">
                <h2 className="text-2xl font-bold text-gray-900">Emergency Contact Details</h2>

                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  <FormInput
                    control={form.control}
                    name="emergencyContactName"
                    label="Emergency Contact Name & Number"
                    placeholder="XYZ"
                    required
                  />
                  <FormInput
                    control={form.control}
                    name="emergencyContactNumber"
                    label="Emergency Contact Number"
                    placeholder="+91 XXXXXXXXXX"
                    type="tel"
                    required
                  />
                </div>
              </div>

              {/* Donor Health & Medical Details */}
              <div className="space-y-6 border-t pt-8">
                <h2 className="text-2xl font-bold text-gray-900">Donor Health & Medical Details</h2>

                <div className="space-y-4">
                  <div className="flex items-start gap-4">
                    <div className="mt-1 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-blue-400" />
                    <div className="flex-1">
                      <FormCheckbox
                        control={form.control}
                        name="takingMedication"
                        label="Are you currently taking any medication?"
                      />
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="mt-1 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-blue-400" />
                    <div className="flex-1">
                      <FormCheckbox
                        control={form.control}
                        name="chronicIllness"
                        label="Any history of chronic illness (like diabetes, hypertension, etc.)?"
                      />
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="mt-1 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-blue-400" />
                    <div className="flex-1">
                      <FormCheckbox
                        control={form.control}
                        name="donatedBefore"
                        label="Have you donated blood before?"
                      />
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="mt-1 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-blue-400" />
                    <div className="flex-1 space-y-2">
                      <label className="text-sm font-medium text-gray-700">If yes, Last Donation Date</label>
                      <FormInput control={form.control} name="lastDonationDate" placeholder="dd/mm/yyyy" />
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="mt-1 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-blue-400" />
                    <div className="flex-1">
                      <FormCheckbox
                        control={form.control}
                        name="surgeryInLast6Months"
                        label="Any surgery or major illness in last 6 months?"
                      />
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="mt-1 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-blue-400" />
                    <div className="flex-1">
                      <FormCheckbox
                        control={form.control}
                        name="smokeOrAlcohol"
                        label="Do you smoke or consume alcohol?"
                      />
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="mt-1 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-blue-400" />
                    <div className="flex-1">
                      <FormCheckbox
                        control={form.control}
                        name="eligibleForDonation"
                        label="Eligible for donation confirmation"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Donor Preferences */}
              <div className="space-y-6 border-t pt-8">
                <h2 className="text-2xl font-bold text-gray-900">Donor Preferences</h2>

                <div className="space-y-4">
                  <div className="flex items-start gap-4">
                    <div className="mt-1 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-blue-400" />
                    <div className="flex-1">
                      <FormCheckbox
                        control={form.control}
                        name="willingToBeRegularDonor"
                        label="Willing to be a Regular Donor?"
                      />
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="mt-1 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-blue-400" />
                    <div className="flex-1 space-y-3">
                      <label className="text-sm font-medium text-gray-700">Notification Preference</label>
                      <div className="space-y-2">
                        <div className="flex items-center gap-3">
                          <input
                            type="checkbox"
                            id="sms"
                            value="sms"
                            className="h-4 w-4 rounded border-gray-300"
                            onChange={(e) => {
                              const current = form.getValues("notificationPreference") || []
                              if (e.target.checked) {
                                form.setValue("notificationPreference", [...current, "sms"])
                              } else {
                                form.setValue(
                                  "notificationPreference",
                                  current.filter((p) => p !== "sms"),
                                )
                              }
                            }}
                          />
                          <label htmlFor="sms" className="text-sm text-gray-700">
                            SMS
                          </label>
                        </div>
                        <div className="flex items-center gap-3">
                          <input
                            type="checkbox"
                            id="email"
                            value="email"
                            className="h-4 w-4 rounded border-gray-300"
                            onChange={(e) => {
                              const current = form.getValues("notificationPreference") || []
                              if (e.target.checked) {
                                form.setValue("notificationPreference", [...current, "email"])
                              } else {
                                form.setValue(
                                  "notificationPreference",
                                  current.filter((p) => p !== "email"),
                                )
                              }
                            }}
                          />
                          <label htmlFor="email" className="text-sm text-gray-700">
                            Email
                          </label>
                        </div>
                        <div className="flex items-center gap-3">
                          <input
                            type="checkbox"
                            id="whatsapp"
                            value="whatsapp"
                            className="h-4 w-4 rounded border-gray-300"
                            onChange={(e) => {
                              const current = form.getValues("notificationPreference") || []
                              if (e.target.checked) {
                                form.setValue("notificationPreference", [...current, "whatsapp"])
                              } else {
                                form.setValue(
                                  "notificationPreference",
                                  current.filter((p) => p !== "whatsapp"),
                                )
                              }
                            }}
                          />
                          <label htmlFor="whatsapp" className="text-sm text-gray-700">
                            WhatsApp
                          </label>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="mt-1 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-blue-400" />
                    <div className="flex-1">
                      <FormFileUpload
                        control={form.control}
                        name="idProof"
                        label="Upload ID Proof (Aadhaar / Driving License / Passport)"
                        description="Upload your ID proof"
                        config={{
                          maxSize: 5 * 1024 * 1024,
                          maxFiles: 1,
                        }}
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-3 border-t pt-6">
                  <div className="flex items-start gap-3">
                    <FormCheckbox
                      control={form.control}
                      name="consentToUseData"
                      label="I agree to donate blood voluntarily and consent to the use of my data for medical and donation purposes only."
                    />
                  </div>
                  <div className="flex items-start gap-3">
                    <FormCheckbox
                      control={form.control}
                      name="confirmInformationAccurate"
                      label="I confirm that the information provided above is true and accurate"
                    />
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <div className="flex gap-4 border-t pt-8">
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 bg-red-600 py-6 text-lg font-semibold hover:bg-red-700"
                >
                  {isSubmitting ? "Submitting..." : "Submit the Application"}
                </Button>
              </div>
            </Form>
          </CardContent>
        </div>
      </div>
    </div>
  )
}
