import { Component } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-login',
  template: `
    <div class="login-page">
      <div class="login-card">
        <div class="login-left d-none d-lg-flex">
          <div class="brand">
            <div class="logo-container">
              <i class="fas fa-hospital" style="font-size: 64px; color: white;"></i>
            </div>
            <h2 class="brand-name">Amritam Medical Centre</h2>
            <p class="brand-tag">Excellence in Healthcare</p>
          </div>
          
          <img class="illustration" src="https://images.unsplash.com/photo-1586773860418-d37222d8fce3?auto=format&fit=crop&w=800&q=60" alt="Hospital" />
          
          <div class="hospital-info">
            <div class="info-item">
              <i class="fas fa-map-marker-alt"></i>
              <div>
                <strong>Address:</strong><br>
                Plot No. 45, Sector 56,<br>
                Cyber City, Gurugram<br>
                Haryana 122002, India
              </div>
            </div>
            
            <div class="info-item">
              <i class="fas fa-phone"></i>
              <div>
                <strong>Phone:</strong><br>
                +91 124 456 7890<br>
                +91 124 456 7891
              </div>
            </div>
            
            <div class="info-item">
              <i class="fas fa-envelope"></i>
              <div>
                <strong>Email:</strong><br>
                info&#64;amritammedical.com<br>
                emergency&#64;amritammedical.com
              </div>
            </div>
            
            <div class="info-item">
              <i class="fas fa-clock"></i>
              <div>
                <strong>Emergency:</strong><br>
                24/7 Available<br>
                <span class="emergency-number">+91 124 456 7899</span>
              </div>
            </div>
          </div>
        </div>

        <div class="login-right">
          <div class="text-center mb-4 d-lg-none">
            <div class="logo-container-small">
              <i class="fas fa-hospital" style="font-size: 48px; color: white;"></i>
            </div>
            <h3 class="brand-name mb-1">Amritam Medical Centre</h3>
            <p class="brand-tag-small">Excellence in Healthcare</p>
          </div>

          <div class="login-header">
            <h4 class="text-center mb-1">Welcome Back</h4>
            <p class="text-center text-muted mb-4">Please sign in to access the admin panel</p>
          </div>

          <form [formGroup]="form" (ngSubmit)="submit()">
            <div class="form-group mb-3">
              <label class="form-label">
                <i class="fas fa-user"></i> Username
              </label>
              <input 
                class="form-control" 
                formControlName="username" 
                placeholder="Enter your username"
                [class.is-invalid]="form.get('username')?.invalid && form.get('username')?.touched"
              >
              <div class="invalid-feedback" *ngIf="form.get('username')?.invalid && form.get('username')?.touched">
                Username is required
              </div>
            </div>
            
            <div class="form-group mb-4">
              <label class="form-label">
                <i class="fas fa-lock"></i> Password
              </label>
              <input 
                type="password" 
                class="form-control" 
                formControlName="password" 
                placeholder="Enter your password"
                [class.is-invalid]="form.get('password')?.invalid && form.get('password')?.touched"
              >
              <div class="invalid-feedback" *ngIf="form.get('password')?.invalid && form.get('password')?.touched">
                Password is required
              </div>
            </div>
            
            <div class="d-grid mb-3">
              <button 
                class="btn btn-primary btn-lg" 
                type="submit" 
                [disabled]="form.invalid || loading"
              >
                <span *ngIf="!loading">
                  <i class="fas fa-sign-in-alt"></i> Sign In
                </span>
                <span *ngIf="loading">
                  <i class="fas fa-spinner fa-spin"></i> Signing In...
                </span>
              </button>
            </div>
          </form>
          
          <div class="text-center mt-4">
            <p class="text-muted mb-2">Don't have an account?</p>
            <a routerLink="/register" class="btn btn-outline-primary btn-sm">
              <i class="fas fa-user-plus"></i> Create Account
            </a>
          </div>
          
          <div *ngIf="error" class="alert alert-danger mt-3" role="alert">
            <i class="fas fa-exclamation-triangle"></i> {{ error }}
          </div>
          
          <div class="footer-info d-lg-none mt-4">
            <div class="text-center">
              <small class="text-muted">
                <i class="fas fa-map-marker-alt"></i> Plot No. 45, Sector 56, Cyber City, Gurugram<br>
                <i class="fas fa-phone"></i> +91 124 456 7890 | <i class="fas fa-envelope"></i> info&#64;amritammedical.com
              </small>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .login-page { 
      min-height: 100vh; 
      display: flex; 
      align-items: center; 
      justify-content: center; 
      padding: 2rem; 
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      position: relative;
    }
    
    .login-page::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><pattern id="grain" width="100" height="100" patternUnits="userSpaceOnUse"><circle cx="25" cy="25" r="1" fill="white" opacity="0.1"/><circle cx="75" cy="75" r="1" fill="white" opacity="0.1"/><circle cx="50" cy="10" r="0.5" fill="white" opacity="0.1"/><circle cx="10" cy="60" r="0.5" fill="white" opacity="0.1"/><circle cx="90" cy="40" r="0.5" fill="white" opacity="0.1"/></pattern></defs><rect width="100" height="100" fill="url(%23grain)"/></svg>');
      pointer-events: none;
    }
    
    .login-card { 
      width: 100%; 
      max-width: 1100px; 
      background: #fff; 
      border-radius: 20px; 
      box-shadow: 0 20px 60px rgba(0,0,0,0.15); 
      display: grid; 
      grid-template-columns: 1fr; 
      overflow: hidden;
      position: relative;
      z-index: 1;
    }
    
    @media (min-width: 992px) { 
      .login-card { 
        grid-template-columns: 1.2fr 1fr; 
      } 
    }
    
    .login-left { 
      background: linear-gradient(135deg, #2563eb, #1e40af); 
      color: #fff; 
      position: relative; 
      padding: 3rem 2rem; 
      flex-direction: column; 
      justify-content: space-between;
      overflow: hidden;
    }
    
    .login-left::before {
      content: '';
      position: absolute;
      top: -50%;
      right: -50%;
      width: 200%;
      height: 200%;
      background: radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%);
      animation: float 6s ease-in-out infinite;
    }
    
    @keyframes float {
      0%, 100% { transform: translateY(0px) rotate(0deg); }
      50% { transform: translateY(-20px) rotate(180deg); }
    }
    
    .brand { 
      text-align: left; 
      position: relative;
      z-index: 2;
    }
    
    .logo-container {
      display: inline-block;
      background: rgba(255,255,255,0.2);
      border-radius: 16px;
      padding: 1rem;
      margin-bottom: 1rem;
      backdrop-filter: blur(10px);
    }
    
    .logo-container img { 
      width: 64px; 
      height: 64px; 
      filter: brightness(0) invert(1);
    }
    
    .brand-name { 
      font-weight: 700; 
      margin-top: .5rem; 
      font-size: 2rem;
      text-shadow: 0 2px 4px rgba(0,0,0,0.3);
    }
    
    .brand-tag { 
      opacity: .9; 
      margin: 0; 
      font-size: 1.1rem;
      font-weight: 300;
    }
    
    .hospital-info {
      margin-top: 2rem;
    }
    
    .info-item {
      display: flex;
      align-items: flex-start;
      margin-bottom: 1.5rem;
      padding: 1rem;
      background: rgba(255,255,255,0.1);
      border-radius: 12px;
      backdrop-filter: blur(10px);
    }
    
    .info-item i {
      margin-right: 1rem;
      margin-top: 0.25rem;
      font-size: 1.2rem;
      opacity: 0.9;
    }
    
    .info-item div {
      font-size: 0.9rem;
      line-height: 1.4;
    }
    
    .emergency-number {
      color: #fbbf24;
      font-weight: bold;
      font-size: 1rem;
    }
    
    .illustration { 
      width: 100%; 
      border-radius: 16px; 
      margin-top: 1.5rem; 
      object-fit: cover; 
      max-height: 300px; 
      box-shadow: 0 8px 25px rgba(0,0,0,0.3);
      position: relative;
      z-index: 2;
    }
    
    .login-right { 
      padding: 3rem 2.5rem; 
      display: flex;
      flex-direction: column;
      justify-content: center;
    }
    
    .logo-container-small {
      display: inline-block;
      background: linear-gradient(135deg, #2563eb, #1e40af);
      border-radius: 12px;
      padding: 0.75rem;
      margin-bottom: 1rem;
    }
    
    .logo-container-small img {
      filter: brightness(0) invert(1);
    }
    
    .brand-tag-small {
      color: #6b7280;
      font-size: 0.9rem;
      margin: 0;
    }
    
    .login-header h4 {
      color: #1f2937;
      font-weight: 600;
    }
    
    .form-group {
      position: relative;
    }
    
    .form-label {
      font-weight: 500;
      color: #374151;
      margin-bottom: 0.5rem;
    }
    
    .form-label i {
      margin-right: 0.5rem;
      color: #6b7280;
    }
    
    .form-control {
      border: 2px solid #e5e7eb;
      border-radius: 12px;
      padding: 0.75rem 1rem;
      font-size: 1rem;
      transition: all 0.3s ease;
    }
    
    .form-control:focus {
      border-color: #2563eb;
      box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
    }
    
    .form-control.is-invalid {
      border-color: #dc3545;
    }
    
    .btn-primary {
      background: linear-gradient(135deg, #2563eb, #1e40af);
      border: none;
      border-radius: 12px;
      padding: 0.875rem 1.5rem;
      font-weight: 600;
      transition: all 0.3s ease;
    }
    
    .btn-primary:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 25px rgba(37, 99, 235, 0.3);
    }
    
    .btn-primary:disabled {
      opacity: 0.7;
      transform: none;
    }
    
    .btn-outline-primary {
      border: 2px solid #2563eb;
      color: #2563eb;
      border-radius: 8px;
      padding: 0.5rem 1rem;
      font-weight: 500;
      transition: all 0.3s ease;
    }
    
    .btn-outline-primary:hover {
      background: #2563eb;
      color: white;
      transform: translateY(-1px);
    }
    
    .alert {
      border-radius: 12px;
      border: none;
      padding: 1rem;
    }
    
    .alert-danger {
      background: #fef2f2;
      color: #dc2626;
    }
    
    .footer-info {
      border-top: 1px solid #e5e7eb;
      padding-top: 1.5rem;
    }
    
    .footer-info small {
      line-height: 1.6;
    }
    
    .footer-info i {
      margin-right: 0.25rem;
      color: #6b7280;
    }
  `]
})
export class LoginComponent {
  error = '';
  loading = false;
  form = this.fb.group({
    username: ['', Validators.required],
    password: ['', Validators.required]
  });

  constructor(private fb: FormBuilder, private auth: AuthService, private router: Router) {}

  async submit() {
    this.error = '';
    this.loading = true;
    
    try {
      const { username, password } = this.form.value;
      const ok = await firstValueFrom(this.auth.login$(username || '', password || ''));
      if (ok) {
        this.router.navigate(['/dashboard']);
      } else {
        this.error = 'Invalid username or password. Please try again.';
      }
    } catch (err) {
      this.error = 'Login failed. Please check your connection and try again.';
    } finally {
      this.loading = false;
    }
  }
}


