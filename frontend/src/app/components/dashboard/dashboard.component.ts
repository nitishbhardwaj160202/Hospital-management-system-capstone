import { Component, OnInit } from '@angular/core';
import { PatientService } from '../../services/patient.service';
import { DoctorService } from '../../services/doctor.service';
import { AppointmentService } from '../../services/appointment.service';
import { Patient } from '../../models/patient.model';
import { Doctor } from '../../models/doctor.model';
import { Appointment } from '../../models/appointment.model';

@Component({
  selector: 'app-dashboard',
  template: `
    <div class="dashboard fade-in">
      <!-- Statistics Cards -->
      <div class="row g-4 mb-4">
        <div class="col-xl-3 col-md-6">
          <div class="stat-card bg-primary text-white">
            <div class="stat-content">
              <div class="stat-info">
                <h3 class="stat-number">{{ totalPatients }}</h3>
                <p class="stat-label">Total Patients</p>
                <span class="stat-change text-success">
                  <i class="fas fa-arrow-up"></i> +12% from last month
                </span>
              </div>
              <div class="stat-icon">
                <i class="fas fa-users"></i>
              </div>
            </div>
          </div>
        </div>

        <div class="col-xl-3 col-md-6">
          <div class="stat-card bg-success text-white">
            <div class="stat-content">
              <div class="stat-info">
                <h3 class="stat-number">{{ totalDoctors }}</h3>
                <p class="stat-label">Available Doctors</p>
                <span class="stat-change text-light">
                  <i class="fas fa-user-md"></i> {{ availableSpecializations }} specializations
                </span>
              </div>
              <div class="stat-icon">
                <i class="fas fa-user-md"></i>
              </div>
            </div>
          </div>
        </div>

        <div class="col-xl-3 col-md-6">
          <div class="stat-card bg-info text-white">
            <div class="stat-content">
              <div class="stat-info">
                <h3 class="stat-number">{{ totalAppointments }}</h3>
                <p class="stat-label">Total Appointments</p>
                <span class="stat-change text-light">
                  <i class="fas fa-calendar"></i> {{ todayAppointments }} today
                </span>
              </div>
              <div class="stat-icon">
                <i class="fas fa-calendar-check"></i>
              </div>
            </div>
          </div>
        </div>

        <div class="col-xl-3 col-md-6">
          <div class="stat-card bg-warning text-white">
            <div class="stat-content">
              <div class="stat-info">
                <h3 class="stat-number">{{ availableSlots }}</h3>
                <p class="stat-label">Available Slots</p>
                <span class="stat-change text-light">
                  <i class="fas fa-clock"></i> Next 7 days
                </span>
              </div>
              <div class="stat-icon">
                <i class="fas fa-clock"></i>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Welcome / Overview Panel -->
      <div class="row g-4">
        <div class="col-lg-8">
          <div class="card h-100">
            <div class="card-header d-flex justify-content-between align-items-center">
              <h5 class="card-title mb-0">
                <i class="fas fa-hospital text-primary me-2"></i>
                Welcome to Amritam Medical Centre
              </h5>
              <span class="text-muted small">Your healthcare operations at a glance</span>
            </div>
            <div class="card-body">
              <div class="row g-3">
                <div class="col-md-6">
                  <div class="p-3 border rounded h-100">
                    <h6 class="mb-2"><i class="fas fa-user-plus text-primary me-2"></i>Get started</h6>
                    <p class="text-muted mb-3">Add a new patient or schedule an appointment.</p>
                    <div class="d-flex gap-2">
                      <a class="btn btn-sm btn-primary" routerLink="/patients">Add Patient</a>
                      <a class="btn btn-sm btn-success" routerLink="/appointments">Book Appointment</a>
                    </div>
                  </div>
                </div>
                <div class="col-md-6">
                  <div class="p-3 border rounded h-100">
                    <h6 class="mb-2"><i class="fas fa-user-md text-success me-2"></i>Doctors</h6>
                    <p class="text-muted mb-3">Manage doctors and view specializations and slots.</p>
                    <a class="btn btn-sm btn-outline-success" routerLink="/doctors">Manage Doctors</a>
                  </div>
                </div>
              </div>

              <div class="text-center mt-4">
                <img class="overview-illustration" 
     src="assets/171631860-56aae7f53df78cf772b4a4cb.jpg"
     alt="Doctor attending patient" />

              </div>
            </div>
          </div>
        </div>

        <div class="col-lg-4">
          <div class="card h-100">
            <div class="card-header">
              <h5 class="card-title mb-0">
                <i class="fas fa-calendar-alt text-warning me-2"></i>
                Today's Schedule
              </h5>
            </div>
            <div class="card-body">
              <div class="schedule-list">
                <div class="schedule-item" *ngFor="let appointment of todaySchedule">
                  <div class="schedule-time">{{ appointment.time_slot }}</div>
                  <div class="schedule-details">
                    <strong>{{ appointment.patient_name || 'Patient ID: ' + appointment.patient_id }}</strong>
                    <p class="mb-0">{{ appointment.doctor_name }}</p>
                    <small class="text-muted">{{ appointment.department }}</small>
                  </div>
                  <div class="schedule-status" [ngClass]="'status-' + appointment.status?.toLowerCase()">
                    {{ appointment.status }}
                  </div>
                </div>
              </div>

              <div class="text-center mt-3" *ngIf="todaySchedule.length === 0">
                <i class="fas fa-calendar-times text-muted" style="font-size: 2rem;"></i>
                <p class="text-muted mt-2">No appointments scheduled for today</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Quick Actions -->
      <div class="row g-4 mt-2">
        <div class="col-12">
          <div class="card">
            <div class="card-header">
              <h5 class="card-title mb-0">
                <i class="fas fa-bolt text-warning me-2"></i>
                Quick Actions
              </h5>
            </div>
            <div class="card-body">
              <div class="row g-3">
                <div class="col-md-3">
                  <button class="btn btn-primary w-100" routerLink="/patients">
                    <i class="fas fa-user-plus me-2"></i>
                    Add New Patient
                  </button>
                </div>
                <div class="col-md-3">
                  <button class="btn btn-success w-100" routerLink="/appointments">
                    <i class="fas fa-calendar-plus me-2"></i>
                    Book Appointment
                  </button>
                </div>
                <div class="col-md-3">
                  <button class="btn btn-info w-100" routerLink="/doctors">
                    <i class="fas fa-user-md me-2"></i>
                    Manage Doctors
                  </button>
                </div>
                <div class="col-md-3">
                  <button class="btn btn-warning w-100" (click)="refreshData()">
                    <i class="fas fa-sync-alt me-2"></i>
                    Refresh Data
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard {
      max-width: 100%;
    }

    .stat-card {
      border-radius: var(--border-radius-xl);
      padding: 1.5rem;
      box-shadow: var(--shadow-md);
      transition: transform 0.2s ease, box-shadow 0.2s ease;
      height: 100%;
    }

    .stat-card:hover {
      transform: translateY(-2px);
      box-shadow: var(--shadow-lg);
    }

    .stat-content {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .stat-number {
      font-size: 2.5rem;
      font-weight: 700;
      margin-bottom: 0.5rem;
      line-height: 1;
    }

    .stat-label {
      font-size: 0.9rem;
      margin-bottom: 0.5rem;
      opacity: 0.9;
    }

    .stat-change {
      font-size: 0.8rem;
      font-weight: 500;
    }

    .stat-icon {
      font-size: 3rem;
      opacity: 0.3;
    }

    .activity-list {
      max-height: 400px;
      overflow-y: auto;
    }

    .activity-item {
      display: flex;
      align-items: flex-start;
      padding: 1rem 0;
      border-bottom: 1px solid var(--gray-200);
    }

    .activity-item:last-child {
      border-bottom: none;
    }

    .activity-icon {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-right: 1rem;
      flex-shrink: 0;
    }

    .activity-icon.success {
      background-color: var(--success-color);
      color: white;
    }

    .activity-icon.primary {
      background-color: var(--primary-color);
      color: white;
    }

    .activity-icon.warning {
      background-color: var(--warning-color);
      color: white;
    }

    .activity-content {
      flex: 1;
    }

    .activity-text {
      margin-bottom: 0.25rem;
      font-weight: 500;
    }

    .activity-time {
      font-size: 0.8125rem;
    }

    .schedule-list {
      max-height: 400px;
      overflow-y: auto;
    }

    .schedule-item {
      display: flex;
      align-items: center;
      padding: 1rem 0;
      border-bottom: 1px solid var(--gray-200);
    }

    .schedule-item:last-child {
      border-bottom: none;
    }

    .schedule-time {
      font-weight: 600;
      color: var(--primary-color);
      min-width: 70px;
      font-size: 0.875rem;
    }

    .schedule-details {
      flex: 1;
      margin: 0 1rem;
    }

    .schedule-details strong {
      font-size: 0.9rem;
    }

    .schedule-details p {
      font-size: 0.8125rem;
      color: var(--gray-600);
    }

    .schedule-details small {
      font-size: 0.75rem;
    }

    .schedule-status {
      padding: 0.25rem 0.75rem;
      border-radius: var(--border-radius-sm);
      font-size: 0.75rem;
      font-weight: 500;
      text-transform: uppercase;
    }

    .status-confirmed {
      background-color: #dcfce7;
      color: var(--success-color);
    }

    .status-pending {
      background-color: #fef3c7;
      color: var(--warning-color);
    }

    .status-cancelled {
      background-color: #fecaca;
      color: var(--danger-color);
    }

    @media (max-width: 768px) {
      .stat-number {
        font-size: 2rem;
      }

      .stat-icon {
        font-size: 2rem;
      }

      .schedule-item {
        flex-direction: column;
        align-items: flex-start;
        gap: 0.5rem;
      }

      .schedule-details {
        margin: 0;
      }
    }

    .overview-illustration {
      width: 100%;
      max-width: 100%;
      height: auto;
      border-radius: 12px;
      box-shadow: var(--shadow-md);
      object-fit: cover;
    }
  `]
})
export class DashboardComponent implements OnInit {
  totalPatients = 0;
  totalDoctors = 0;
  totalAppointments = 0;
  availableSlots = 0;
  availableSpecializations = 0;
  todayAppointments = 0;

  // Recent activity section replaced with a cleaner welcome/overview panel

  todaySchedule: Appointment[] = [];

  constructor(
    private patientService: PatientService,
    private doctorService: DoctorService,
    private appointmentService: AppointmentService
  ) {}

  ngOnInit() {
    this.loadDashboardData();
  }

  loadDashboardData() {
    // Load patients
    this.patientService.getAllPatients().subscribe({
      next: (patients) => {
        this.totalPatients = patients.length;
      },
      error: (error) => {
        console.error('Error loading patients:', error);
        this.totalPatients = 0;
      }
    });

    // Load doctors
    this.doctorService.getAllDoctors().subscribe({
      next: (doctors) => {
        this.totalDoctors = doctors.length;
        this.availableSlots = doctors.reduce((total, doctor) => 
          total + doctor.available_times.length, 0
        );
        this.availableSpecializations = new Set(doctors.map(d => d.specialization)).size;
      },
      error: (error) => {
        console.error('Error loading doctors:', error);
        this.totalDoctors = 0;
        this.availableSlots = 0;
      }
    });

    // Load appointments
    this.appointmentService.getAllAppointments().subscribe({
      next: (appointments) => {
        this.totalAppointments = appointments.length;

        // Filter today's appointments
        const today = new Date().toISOString().split('T')[0];
        this.todaySchedule = appointments.filter(apt => 
          apt.time_slot.startsWith(today)
        ).slice(0, 5); // Show only first 5

        this.todayAppointments = this.todaySchedule.length;
      },
      error: (error) => {
        console.error('Error loading appointments:', error);
        this.totalAppointments = 0;
        this.todayAppointments = 0;
      }
    });
  }

  refreshData() {
    console.log('Refreshing dashboard data...');
    this.loadDashboardData();
  }
}