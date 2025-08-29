export interface Appointment {
  appointment_id?: number;
  patient_id: number;
  patient_name?: string;
  doctor_id?: number;
  doctor_name?: string;
  department: string;
  time_slot: string;
  status?: string;
}

export interface CreateAppointmentRequest {
  patient_id: number;
  department: string;
  time_slot: string;
}

export interface AppointmentResponse {
  appointments?: Appointment[];
  appointment?: Appointment;
  message?: string;
  error?: string;
}