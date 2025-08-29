import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Doctor, DoctorResponse } from '../models/doctor.model';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class DoctorService {
  private baseUrl = environment.apiUrls.doctor;

  constructor(private http: HttpClient) {}

  getAllDoctors(): Observable<Doctor[]> {
    return this.http.get<Doctor[]>(`${this.baseUrl}/doctors`)
      .pipe(catchError(this.handleError));
  }

  getDoctor(id: number): Observable<Doctor> {
    return this.http.get<Doctor>(`${this.baseUrl}/doctors/${id}`)
      .pipe(catchError(this.handleError));
  }

  createDoctor(doctor: Doctor): Observable<Doctor> {
    return this.http.post<Doctor>(`${this.baseUrl}/doctors`, doctor)
      .pipe(catchError(this.handleError));
  }

  updateDoctor(id: number, doctor: Doctor): Observable<Doctor> {
    return this.http.put<Doctor>(`${this.baseUrl}/doctors/${id}`, doctor)
      .pipe(catchError(this.handleError));
  }

  deleteDoctor(id: number): Observable<DoctorResponse> {
    return this.http.delete<DoctorResponse>(`${this.baseUrl}/doctors/${id}`)
      .pipe(catchError(this.handleError));
  }

  getDoctorsBySpecialization(specialization: string): Observable<Doctor[]> {
    return this.getAllDoctors().pipe(
      catchError(this.handleError)
    );
  }

  private handleError(error: HttpErrorResponse) {
    let errorMessage = 'An error occurred';

    if (error.error instanceof ErrorEvent) {
      errorMessage = error.error.message;
    } else {
      if (error.error && error.error.error) {
        errorMessage = error.error.error;
      } else if (error.message) {
        errorMessage = error.message;
      } else {
        errorMessage = `Error Code: ${error.status}\nMessage: ${error.statusText}`;
      }
    }

    console.error('Doctor Service Error:', errorMessage);
    return throwError(() => new Error(errorMessage));
  }
}