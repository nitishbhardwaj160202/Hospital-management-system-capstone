import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { PatientService } from '../../services/patient.service';
import { Patient } from '../../models/patient.model';

@Component({
  selector: 'app-patients',
  template: `
    <div class="card">
      <div class="card-header d-flex justify-content-between align-items-center">
        <h5 class="card-title mb-0">
          <i class="fas fa-users text-primary me-2"></i>
          Patients
        </h5>
        <button class="btn btn-sm btn-outline-secondary" (click)="reload()" [disabled]="loading">
          <i class="fas fa-sync-alt"></i> Refresh
        </button>
      </div>
      <div class="card-body">
        <div *ngIf="error" class="alert alert-danger" role="alert">{{ error }}</div>

        <form [formGroup]="form" (ngSubmit)="editingPatient ? updatePatient() : create()" class="row g-3 mb-4">
          <div class="col-md-3">
            <input class="form-control" placeholder="Name" formControlName="name">
          </div>
          <div class="col-md-2">
            <input type="number" class="form-control" placeholder="Age" formControlName="age">
          </div>
          <div class="col-md-3">
            <select class="form-select" formControlName="gender">
              <option value="" disabled>Select gender</option>
              <option>Male</option>
              <option>Female</option>
              <option>Other</option>
            </select>
          </div>
          <div class="col-md-3">
            <input class="form-control" placeholder="Contact" formControlName="contact">
          </div>
          <div class="col-md-1 d-grid">
            <button class="btn" 
                    [class]="editingPatient ? 'btn-warning' : 'btn-primary'" 
                    type="submit" 
                    [disabled]="form.invalid || loading">
              {{ editingPatient ? 'Update' : 'Add' }}
            </button>
          </div>
          <div class="col-12" *ngIf="editingPatient">
            <button type="button" class="btn btn-secondary btn-sm" (click)="cancelEdit()">
              Cancel Edit
            </button>
          </div>
        </form>


        <div *ngIf="loading" class="text-muted">Loading patients...</div>
        <div class="table-responsive" *ngIf="!loading">
          <table class="table table-striped align-middle">
            <thead>
              <tr>
                <th style="width: 90px;">ID</th>
                <th>Name</th>
                <th>Age</th>
                <th>Gender</th>
                <th>Contact</th>
                <th style="width: 100px;">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let p of patients">
                <td>{{ p.id }}</td>
                <td>{{ p.name }}</td>
                <td>{{ p.age }}</td>
                <td>{{ p.gender }}</td>
                <td>{{ p.contact }}</td>
                <td>
                  <div class="btn-group" role="group">
                    <button class="btn btn-sm btn-outline-warning" 
                            (click)="editPatient(p)" 
                            [disabled]="loading"
                            title="Edit Patient">
                      <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-danger" 
                            (click)="deletePatient(p.id)" 
                            [disabled]="loading"
                            title="Delete Patient">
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
  `
})
export class PatientsComponent implements OnInit {
  patients: Patient[] = [];
  loading = false;
  error = '';
  editingPatient: Patient | null = null;

  form = this.fb.group({
    name: ['', Validators.required],
    age: [null as unknown as number, [Validators.required, Validators.min(1)]],
    gender: ['', Validators.required],
    contact: ['', Validators.required]
  });

  constructor(private fb: FormBuilder, private patientService: PatientService) {}

  ngOnInit(): void {
    this.loadPatients();
  }

  reload(): void {
    this.loadPatients();
  }

  create(): void {
    if (this.form.invalid) return;
    this.loading = true;
    this.error = '';
    const payload: Patient = {
      name: this.form.value.name || '',
      age: Number(this.form.value.age),
      gender: (this.form.value.gender as 'Male' | 'Female' | 'Other') || 'Male',
      contact: this.form.value.contact || ''
    };
    this.patientService.createPatient(payload).subscribe({
      next: () => {
        this.form.reset();
        this.loadPatients();
      },
      error: (err: Error) => {
        this.error = err.message || 'Failed to add patient';
        this.loading = false;
      }
    });
  }

  editPatient(patient: Patient): void {
    this.editingPatient = patient;
    this.form.patchValue({
      name: patient.name,
      age: patient.age,
      gender: patient.gender,
      contact: patient.contact
    });
  }

  cancelEdit(): void {
    this.editingPatient = null;
    this.form.reset();
  }

  updatePatient(): void {
    if (this.form.invalid || !this.editingPatient?.id) return;
    
    this.loading = true;
    this.error = '';
    const payload: Patient = {
      id: this.editingPatient.id,
      name: this.form.value.name || '',
      age: Number(this.form.value.age),
      gender: (this.form.value.gender as 'Male' | 'Female' | 'Other') || 'Male',
      contact: this.form.value.contact || ''
    };
    
    this.patientService.updatePatient(this.editingPatient.id, payload).subscribe({
      next: () => {
        this.cancelEdit();
        this.loadPatients();
      },
      error: (err: Error) => {
        this.error = err.message || 'Failed to update patient';
        this.loading = false;
      }
    });
  }

  deletePatient(id: number | undefined): void {
    if (!id) return;
    
    if (!confirm('Are you sure you want to delete this patient?')) {
      return;
    }
    
    this.loading = true;
    this.error = '';
    this.patientService.deletePatient(id).subscribe({
      next: () => {
        this.loadPatients();
      },
      error: (err: Error) => {
        this.error = err.message || 'Failed to delete patient';
        this.loading = false;
      }
    });
  }

  private loadPatients(): void {
    this.loading = true;
    this.error = '';
    this.patientService.getAllPatients().subscribe({
      next: (data) => {
        this.patients = data || [];
        this.loading = false;
      },
      error: (err: Error) => {
        this.error = err.message || 'Failed to load patients';
        this.loading = false;
      }
    });
  }
}


