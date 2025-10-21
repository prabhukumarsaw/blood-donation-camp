// Mock data for development when MongoDB is not available
export const mockDonors = [
  {
    _id: "mock1",
    donorId: "BD2024001",
    fullName: "John Doe",
    bloodGroup: "O+",
    mobileNumber: "9876543210",
    email: "john.doe@example.com",
    permanentAddress: "123 Main Street, Downtown",
    cityStatePin: "Mumbai, Maharashtra, 400001",
    lastDonationDate: "2024-01-15",
    status: "active",
    createdAt: "2024-01-01T00:00:00Z",
    registeredBy: {
      firstName: "Admin",
      lastName: "User",
      email: "admin@example.com"
    }
  },
  {
    _id: "mock2",
    donorId: "BD2024002",
    fullName: "Jane Smith",
    bloodGroup: "A+",
    mobileNumber: "9876543211",
    email: "jane.smith@example.com",
    permanentAddress: "456 Oak Avenue, Suburb",
    cityStatePin: "Delhi, Delhi, 110001",
    lastDonationDate: null,
    status: "pending",
    createdAt: "2024-01-02T00:00:00Z",
    registeredBy: {
      firstName: "Admin",
      lastName: "User",
      email: "admin@example.com"
    }
  },
  {
    _id: "mock3",
    donorId: "BD2024003",
    fullName: "Mike Johnson",
    bloodGroup: "B-",
    mobileNumber: "9876543212",
    email: "mike.johnson@example.com",
    permanentAddress: "789 Pine Road, Uptown",
    cityStatePin: "Bangalore, Karnataka, 560001",
    lastDonationDate: "2023-12-20",
    status: "active",
    createdAt: "2024-01-03T00:00:00Z",
    registeredBy: {
      firstName: "Admin",
      lastName: "User",
      email: "admin@example.com"
    }
  }
];

export const mockUser = {
  _id: "mock-user",
  clerkId: "mock-clerk-id",
  email: "admin@example.com",
  firstName: "Admin",
  lastName: "User",
  imageUrl: "https://via.placeholder.com/150",
  createdAt: "2024-01-01T00:00:00Z",
  updatedAt: "2024-01-01T00:00:00Z"
};
