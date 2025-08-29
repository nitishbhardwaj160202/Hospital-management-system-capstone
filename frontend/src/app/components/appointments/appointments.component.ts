import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { AppointmentService } from '../../services/appointment.service';
import { Appointment, CreateAppointmentRequest } from '../../models/appointment.model';

@Component({
  selector: 'app-appointments',
  template: `
    <div class="card">
      <div class="card-header d-flex justify-content-between align-items-center">
        <h5 class="card-title mb-0">
          <i class="fas fa-calendar-check text-info me-2"></i>
          Appointments
        </h5>
        <button class="btn btn-sm btn-outline-secondary" (click)="reload()" [disabled]="loading">
          <i class="fas fa-sync-alt"></i> Refresh
        </button>
      </div>
      <div class="card-body">
        <div *ngIf="error" class="alert alert-danger" role="alert">{{ error }}</div>

        <form [formGroup]="form" (ngSubmit)="create()" class="row g-3 mb-4">
          <div class="col-md-3">
            <input type="number" class="form-control" placeholder="Patient ID" formControlName="patient_id">
          </div>
          <div class="col-md-3">
            <input class="form-control" placeholder="Department (e.g., Cardiology)" formControlName="department">
          </div>
          <div class="col-md-3">
            <input class="form-control" placeholder="Time slot (YYYY-MM-DD HH:mm)" formControlName="time_slot">
          </div>
          <div class="col-md-1 d-grid">
            <button class="btn btn-primary" type="submit" [disabled]="form.invalid || loading">
              Book
            </button>
          </div>
        </form>
        


        <div *ngIf="loading" class="text-muted">Loading appointments...</div>
        <div class="table-responsive" *ngIf="!loading">
          <table class="table table-striped align-middle">
            <thead>
              <tr>
                <th style="width: 90px;">ID</th>
                <th>Patient</th>
                <th>Doctor</th>
                <th>Department</th>
                <th>Time</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let a of appointments">
                <td>{{ a.appointment_id }}</td>
                <td>{{ a.patient_name || a.patient_id }}</td>
                <td>{{ a.doctor_name || a.doctor_id }}</td>
                <td>{{ a.department }}</td>
                <td>{{ a.time_slot }}</td>
                <td>{{ a.status }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `
})
export class AppointmentsComponent implements OnInit {
  appointments: Appointment[] = [];
  loading = false;
  error = '';
  success = '';

  form = this.fb.group({
    patient_id: [null as unknown as number, [Validators.required, Validators.min(1)]],
    department: ['', Validators.required],
    time_slot: ['', Validators.required]
  });

  constructor(private fb: FormBuilder, private appointmentService: AppointmentService) {}

  ngOnInit(): void {
    this.loadAppointments();
  }

  reload(): void {
    this.loadAppointments();
  }

  create(): void {
    if (this.form.invalid) {
      this.error = 'Please fill in all required fields';
      return;
    }
    
    const payload: CreateAppointmentRequest = {
      patient_id: this.form.value.patient_id!,
      department: this.form.value.department!,
      time_slot: this.form.value.time_slot!
    };
    
    this.appointmentService.createAppointment(payload).subscribe({
      next: () => {
        this.success = 'Appointment created successfully';
        this.error = '';
        this.form.reset();
        this.loadAppointments();
      },
      error: (err) => {
        this.error = err.error.message || 'Failed to create appointment';
        this.success = '';
      }
    });
  }

  private loadAppointments(): void {
    this.loading = true;
    this.error = '';
    this.appointmentService.getAllAppointments().subscribe({
      next: (data) => {
        this.appointments = data || [];
        this.loading = false;
      },
      error: (err: Error) => {
        this.error = err.message || 'Failed to load appointments';
        this.loading = false;
      }
    });
  }
}


