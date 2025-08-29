import { Component } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-register',
  template: `
    <div class="container d-flex align-items-center justify-content-center" style="min-height: 100vh;">
      <div class="card" style="max-width: 420px; width: 100%;">
        <div class="card-header text-center">
          <h5 class="mb-0">Register</h5>
        </div>
        <div class="card-body">
          <form [formGroup]="form" (ngSubmit)="submit()">
            <div class="mb-3">
              <label class="form-label">Username</label>
              <input class="form-control" formControlName="username" placeholder="username">
            </div>
            <div class="mb-3">
              <label class="form-label">Password</label>
              <input type="password" class="form-control" formControlName="password" placeholder="password">
            </div>
            <div class="d-grid">
              <button class="btn btn-primary" type="submit" [disabled]="form.invalid">Create account</button>
            </div>
          </form>
          <div *ngIf="message" class="alert mt-3" [class.alert-success]="success" [class.alert-danger]="!success" role="alert">{{ message }}</div>
          <div class="text-center mt-3">
            <a routerLink="/login">Back to login</a>
          </div>
        </div>
      </div>
    </div>
  `
})
export class RegisterComponent {
  message = '';
  success = false;
  form = this.fb.group({
    username: ['', Validators.required],
    password: ['', Validators.required]
  });

  constructor(private fb: FormBuilder, private auth: AuthService, private router: Router) {}

  async submit() {
    const { username, password } = this.form.value;
    const res = await firstValueFrom(this.auth.register$(username || '', password || ''));
    this.success = res.success;
    this.message = res.message;
    if (res.success) {
      setTimeout(() => this.router.navigate(['/login']), 800);
    }
  }
}


