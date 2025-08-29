export interface Doctor {
  doctor_id?: number;
  name: string;
  specialization: string;
  available_times: string[];
}

export interface DoctorResponse {
  doctors?: Doctor[];
  doctor?: Doctor;
  message?: string;
  error?: string;
}