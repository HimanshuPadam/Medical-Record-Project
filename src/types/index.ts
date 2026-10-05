export type UserRole = 'student' | 'admin';

export interface UserProfile {
  uid: string;
  registrationNumber?: string;
  email?: string;
  role: UserRole;
  createdAt: any;
}

export interface MedicalApplication {
  id?: string;
  studentUid: string;
  registrationNumber: string;
  studentName: string;
  programme: string;
  semester: string;
  medicalStartDate: string; // YYYY-MM-DD
  medicalEndDate: string;   // YYYY-MM-DD
  doctorName: string;
  hospitalName: string;
  diseaseName: string;
  medicalProofUrl: string;
  cloudinaryPublicId: string;
  createdAt: any;
  applicationLetter?: string;
}

export interface ApplicationFormData {
  studentName: string;
  programme: string;
  semester: string;
  medicalStartDate: string;
  medicalEndDate: string;
  doctorName: string;
  hospitalName: string;
  diseaseName: string;
  medicalProofFile: File | null;
}

export interface CloudinaryUploadResponse {
  secure_url: string;
  public_id: string;
  format: string;
  resource_type: string;
  bytes: number;
}
