// Shared TypeScript types for the CQM system

export interface User {
  id: string;
  name: string;
  email: string;
  role: "Admin" | "Doctor" | "Receptionist" | "Patient";
  clinicId: string;
  clinicName: string;
  clinicCode: string;
}

export interface AuthState {
  token: string;
  user: User;
}

export interface Appointment {
  id: string;
  patientId: string;
  patientName?: string;
  doctorId?: string;
  doctorName?: string;
  date: string;
  time?: string;
  status: "pending" | "confirmed" | "cancelled" | "completed";
  reason?: string;
  notes?: string;
  createdAt?: string;
}

export interface QueueItem {
  id: string;
  appointmentId: string;
  patientName: string;
  doctorName?: string;
  status: "waiting" | "in_progress" | "done" | "skipped";
  queueNumber?: number;    // legacy field
  tokenNumber?: number;    // used by receptionist queue API
  phoneNumber?: string;    // patient contact number
  timeSlot?: string;       // scheduled time slot
  date: string;
  createdAt?: string;
}

export interface Prescription {
  id: string;
  appointmentId: string;
  patientName?: string;
  doctorName?: string;
  medicines: Medicine[];
  notes?: string;
  createdAt?: string;
}

export interface Medicine {
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
}

export interface Report {
  id: string;
  appointmentId: string;
  patientName?: string;
  doctorName?: string;
  diagnosis: string;
  findings?: string;
  recommendations?: string;
  createdAt?: string;
}

export interface Clinic {
  id: string;
  name: string;
  code: string;
  address?: string;
  phone?: string;
  email?: string;
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: string;
  clinicId?: string;
  createdAt?: string;
}
