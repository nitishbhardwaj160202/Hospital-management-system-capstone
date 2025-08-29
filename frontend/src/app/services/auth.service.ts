import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Observable, map, tap, catchError, of } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private storageKey = 'hms_admin_token';
  private currentUserKey = 'hms_current_user';
  private baseUrl = environment.apiUrls.patient + '/auth';

  constructor(private router: Router, private http: HttpClient) {}

  login$(username: string, password: string): Observable<boolean> {
    return this.http
      .post<{ token: string; user: { username: string } }>(`${this.baseUrl}/login`, { username, password })
      .pipe(
        tap((res) => {
          localStorage.setItem(this.storageKey, res.token);
          localStorage.setItem(this.currentUserKey, res.user.username);
        }),
        map(() => true),
        catchError(() => of(false))
      );
  }

  register$(username: string, password: string): Observable<{ success: boolean; message: string }> {
    return this.http
      .post<{ token: string; user: { username: string } }>(`${this.baseUrl}/register`, { username, password })
      .pipe(
        tap((res) => {
          localStorage.setItem(this.storageKey, res.token);
          localStorage.setItem(this.currentUserKey, res.user.username);
        }),
        map(() => ({ success: true, message: 'Registered successfully' })),
        catchError((err) => of({ success: false, message: err?.error?.error || 'Registration failed' }))
      );
  }

  logout(): void {
    localStorage.removeItem(this.storageKey);
    localStorage.removeItem(this.currentUserKey);
    this.router.navigate(['/login']);
  }

  isAuthenticated(): boolean {
    return !!localStorage.getItem(this.storageKey);
  }

  get currentUsername(): string | null {
    return localStorage.getItem(this.currentUserKey);
  }

  // no-op: legacy local users removed in backend-auth mode
}


