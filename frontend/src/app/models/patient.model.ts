export interface Patient {
  id?: number;
  name: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  contact: string;
}

export interface PatientResponse {
  patients?: Patient[];
  patient?: Patient;
  message?: string;
  error?: string;
}