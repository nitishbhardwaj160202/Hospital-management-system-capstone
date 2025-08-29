import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { DoctorService } from '../../services/doctor.service';
import { Doctor } from '../../models/doctor.model';

@Component({
  selector: 'app-doctors',
  template: `
    <div class="card">
      <div class="card-header d-flex justify-content-between align-items-center">
        <h5 class="card-title mb-0">
          <i class="fas fa-user-md text-success me-2"></i>
          Doctors
        </h5>
        <button class="btn btn-sm btn-outline-secondary" (click)="reload()" [disabled]="loading">
          <i class="fas fa-sync-alt"></i> Refresh
        </button>
      </div>
      <div class="card-body">
        <div *ngIf="loading" class="text-muted">Loading doctors...</div>
        <div *ngIf="error" class="alert alert-danger" role="alert">{{ error }}</div>

        <form [formGroup]="form" (ngSubmit)="editingDoctor ? updateDoctor() : create()" class="row g-3 mb-4">
          <div class="col-md-4">
            <input class="form-control" placeholder="Name" formControlName="name">
          </div>
          <div class="col-md-4">
            <input class="form-control" placeholder="Specialization (e.g., Cardiology)" formControlName="specialization">
          </div>
          <div class="col-md-3">
            <input class="form-control" placeholder="Available times (comma separated)" formControlName="available_times">
          </div>
          <div class="col-md-1 d-grid">
            <button class="btn" 
                    [class]="editingDoctor ? 'btn-warning' : 'btn-primary'" 
                    type="submit" 
                    [disabled]="form.invalid || loading">
              {{ editingDoctor ? 'Update' : 'Add' }}
            </button>
          </div>
          <div class="col-12" *ngIf="editingDoctor">
            <button type="button" class="btn btn-secondary btn-sm" (click)="cancelEdit()">
              Cancel Edit
            </button>
          </div>
        </form>

        <!-- View Doctor Modal -->
        <div class="modal fade" [class.show]="viewingDoctor" [style.display]="viewingDoctor ? 'block' : 'none'" 
             tabindex="-1" *ngIf="viewingDoctor">
          <div class="modal-dialog">
            <div class="modal-content">
              <div class="modal-header">
                <h5 class="modal-title">Doctor Details</h5>
                <button type="button" class="btn-close" (click)="closeView()"></button>
              </div>
              <div class="modal-body">
                <div class="row">
                  <div class="col-sm-4"><strong>ID:</strong></div>
                  <div class="col-sm-8">{{ viewingDoctor.doctor_id }}</div>
                </div>
                <div class="row mt-2">
                  <div class="col-sm-4"><strong>Name:</strong></div>
                  <div class="col-sm-8">{{ viewingDoctor.name }}</div>
                </div>
                <div class="row mt-2">
                  <div class="col-sm-4"><strong>Specialization:</strong></div>
                  <div class="col-sm-8">{{ viewingDoctor.specialization }}</div>
                </div>
                <div class="row mt-2">
                  <div class="col-sm-4"><strong>Available Times:</strong></div>
                  <div class="col-sm-8">
                    <div *ngIf="viewingDoctor.available_times?.length; else noTimes">
                      <span class="badge bg-success me-1 mb-1" *ngFor="let time of viewingDoctor.available_times">
                        {{ time }}
                      </span>
                    </div>
                    <ng-template #noTimes>
                      <span class="text-muted">No available times</span>
                    </ng-template>
                  </div>
                </div>
              </div>
              <div class="modal-footer">
                <button type="button" class="btn btn-secondary" (click)="closeView()">Close</button>
              </div>
            </div>
          </div>
        </div>
        <div class="modal-backdrop fade" [class.show]="viewingDoctor" *ngIf="viewingDoctor"></div>

        <div *ngIf="!loading && !error">
          <div *ngIf="doctors.length === 0" class="text-muted">No doctors found.</div>

          <div class="table-responsive" *ngIf="doctors.length > 0">
            <table class="table table-striped align-middle">
              <thead>
                <tr>
                  <th style="width: 90px;">ID</th>
                  <th>Name</th>
                  <th>Specialization</th>
                  <th>Available Slots</th>
                  <th style="width: 120px;">Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let d of doctors">
                  <td>{{ d.doctor_id }}</td>
                  <td>{{ d.name }}</td>
                  <td>{{ d.specialization }}</td>
                  <td>
                    <span class="badge bg-success" *ngIf="d.available_times?.length">{{ d.available_times.length }}</span>
                    <span class="badge bg-secondary" *ngIf="!d.available_times?.length">0</span>
                  </td>
                  <td>
                    <div class="btn-group" role="group">
                      <button class="btn btn-sm btn-outline-info" 
                              (click)="viewDoctor(d)" 
                              [disabled]="loading"
                              title="View Doctor">
                        <i class="fas fa-eye"></i>
                      </button>
                      <button class="btn btn-sm btn-outline-warning" 
                              (click)="editDoctor(d)" 
                              [disabled]="loading"
                              title="Edit Doctor">
                        <i class="fas fa-edit"></i>
                      </button>
                      <button class="btn btn-sm btn-outline-danger" 
                              (click)="remove(d.doctor_id)" 
                              [disabled]="loading"
                              title="Delete Doctor">
                        <i class="fas fa-trash"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  `
})
export class DoctorsComponent implements OnInit {
  doctors: Doctor[] = [];
  loading = false;
  error = '';
  editingDoctor: Doctor | null = null;
  viewingDoctor: Doctor | null = null;

  form = this.fb.group({
    name: ['', Validators.required],
    specialization: ['', Validators.required],
    available_times: ['']
  });

  constructor(private fb: FormBuilder, private doctorService: DoctorService) {}

  ngOnInit(): void {
    this.loadDoctors();
  }

  reload(): void {
    this.loadDoctors();
  }

  private loadDoctors(): void {
    this.loading = true;
    this.error = '';
    this.doctorService.getAllDoctors().subscribe({
      next: (docs) => {
        this.doctors = docs || [];
        this.loading = false;
      },
      error: (err: Error) => {
        this.error = err.message || 'Failed to load doctors';
        this.loading = false;
      }
    });
  }

  create(): void {
    if (this.form.invalid) return;
    this.loading = true;
    this.error = '';
    const payload: Partial<Doctor> = {
      name: this.form.value.name || '',
      specialization: this.form.value.specialization || '',
      available_times: (this.form.value.available_times || '')
        .split(',')
        .map((s: string) => s.trim())
        .filter((s: string) => !!s)
    } as any;
    this.doctorService.createDoctor(payload as Doctor).subscribe({
      next: () => {
        this.form.reset();
        this.loadDoctors();
      },
      error: (err: Error) => {
        this.error = err.message || 'Failed to add doctor';
        this.loading = false;
      }
    });
  }

  viewDoctor(doctor: Doctor): void {
    this.viewingDoctor = doctor;
  }

  closeView(): void {
    this.viewingDoctor = null;
  }

  editDoctor(doctor: Doctor): void {
    this.editingDoctor = doctor;
    this.form.patchValue({
      name: doctor.name,
      specialization: doctor.specialization,
      available_times: doctor.available_times?.join(', ') || ''
    });
  }

  cancelEdit(): void {
    this.editingDoctor = null;
    this.form.reset();
  }

  updateDoctor(): void {
    if (this.form.invalid || !this.editingDoctor?.doctor_id) return;
    
    this.loading = true;
    this.error = '';
    const payload: Partial<Doctor> = {
      name: this.form.value.name || '',
      specialization: this.form.value.specialization || '',
      available_times: (this.form.value.available_times || '')
        .split(',')
        .map((s: string) => s.trim())
        .filter((s: string) => !!s)
    };
    
    this.doctorService.updateDoctor(this.editingDoctor.doctor_id, payload as Doctor).subscribe({
      next: () => {
        this.cancelEdit();
        this.loadDoctors();
      },
      error: (err: Error) => {
        this.error = err.message || 'Failed to update doctor';
        this.loading = false;
      }
    });
  }

  remove(id: number | undefined): void {
    if (!id) return;
    
    if (!confirm('Are you sure you want to delete this doctor?')) {
      return;
    }
    
    this.loading = true;
    this.error = '';
    this.doctorService.deleteDoctor(id).subscribe({
      next: () => this.loadDoctors(),
      error: (err: Error) => {
        this.error = err.message || 'Failed to delete doctor';
        this.loading = false;
      }
    });
  }
}


