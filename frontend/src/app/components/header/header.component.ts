import { Component, OnInit } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-header',
  template: `
    <header class="header">
      <div class="header-left">
        <button class="menu-toggle d-md-none" (click)="toggleSidebar()">
          <i class="fas fa-bars"></i>
        </button>
        <h1 class="page-title">{{ pageTitle }}</h1>
      </div>

      <div class="header-right">
        <div class="search-container d-none d-md-flex">
          <input type="text" 
                 class="search-input" 
                 placeholder="Search patients, doctors..." 
                 [(ngModel)]="searchQuery"
                 (keyup.enter)="onSearch()">
          <button class="search-btn" (click)="onSearch()">
            <i class="fas fa-search"></i>
          </button>
        </div>

        <div class="notifications">
          <button class="notification-btn" [class.has-notifications]="notificationCount > 0">
            <i class="fas fa-bell"></i>
            <span class="notification-badge" *ngIf="notificationCount > 0">
              {{ notificationCount }}
            </span>
          </button>
        </div>

        <div class="user-menu" *ngIf="isAuthed(); else loginLink">
          <button class="user-btn" (click)="logout()">
            <i class="fas fa-sign-out-alt"></i>
            <span class="d-none d-md-inline">Logout</span>
          </button>
        </div>
        <ng-template #loginLink>
          <a class="user-btn" routerLink="/login">
            <i class="fas fa-sign-in-alt"></i>
            <span class="d-none d-md-inline">Login</span>
          </a>
        </ng-template>
      </div>
    </header>
  `,
  styles: [`
    .header {
      height: var(--header-height);
      background-color: var(--white);
      box-shadow: var(--shadow);
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 2rem;
      position: sticky;
      top: 0;
      z-index: 100;
      border-bottom: 1px solid var(--gray-200);
    }

    .header-left {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .menu-toggle {
      background: none;
      border: none;
      font-size: 1.25rem;
      color: var(--gray-600);
      cursor: pointer;
      padding: 0.5rem;
      border-radius: var(--border-radius);
      transition: all 0.2s ease;
    }

    .menu-toggle:hover {
      background-color: var(--gray-100);
      color: var(--primary-color);
    }

    .page-title {
      font-size: 1.5rem;
      font-weight: 600;
      color: var(--gray-800);
      margin: 0;
    }

    .header-right {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .search-container {
      position: relative;
      display: flex;
      align-items: center;
    }

    .search-input {
      border: 1px solid var(--gray-300);
      border-radius: var(--border-radius-lg);
      padding: 0.5rem 1rem;
      font-size: 0.875rem;
      width: 300px;
      transition: all 0.2s ease;
    }

    .search-input:focus {
      outline: none;
      border-color: var(--primary-color);
      box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
    }

    .search-btn {
      background: none;
      border: none;
      position: absolute;
      right: 0.75rem;
      color: var(--gray-500);
      cursor: pointer;
      font-size: 0.875rem;
    }

    .notifications {
      position: relative;
    }

    .notification-btn {
      background: none;
      border: none;
      font-size: 1.25rem;
      color: var(--gray-600);
      cursor: pointer;
      padding: 0.5rem;
      border-radius: var(--border-radius);
      position: relative;
      transition: all 0.2s ease;
    }

    .notification-btn:hover {
      background-color: var(--gray-100);
      color: var(--primary-color);
    }

    .notification-btn.has-notifications {
      color: var(--warning-color);
    }

    .notification-badge {
      position: absolute;
      top: 0.25rem;
      right: 0.25rem;
      background-color: var(--danger-color);
      color: var(--white);
      border-radius: 50%;
      width: 18px;
      height: 18px;
      font-size: 0.6875rem;
      font-weight: 600;
      display: flex;
      align-items: center;
      justify-content: center;
      animation: pulse 2s infinite;
    }

    @keyframes pulse {
      0% { transform: scale(1); }
      50% { transform: scale(1.1); }
      100% { transform: scale(1); }
    }

    .user-menu {
      position: relative;
    }

    .user-btn {
      background: none;
      border: none;
      display: flex;
      align-items: center;
      color: var(--gray-700);
      cursor: pointer;
      padding: 0.5rem;
      border-radius: var(--border-radius);
      font-weight: 500;
      transition: all 0.2s ease;
    }

    .user-btn:hover {
      background-color: var(--gray-100);
      color: var(--primary-color);
    }

    .user-btn i:first-child {
      font-size: 1.5rem;
      margin-right: 0.5rem;
    }

    @media (max-width: 768px) {
      .header {
        padding: 0 1rem;
      }

      .page-title {
        font-size: 1.25rem;
      }

      .search-container {
        display: none !important;
      }
    }
  `]
})
export class HeaderComponent implements OnInit {
  pageTitle = 'Dashboard';
  searchQuery = '';
  notificationCount = 3; // Sample notification count

  constructor(private router: Router, private auth: AuthService) {}

  ngOnInit() {
    this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe((event) => {
        this.updatePageTitle(event.url);
      });
  }

  private updatePageTitle(url: string) {
    const titleMap: { [key: string]: string } = {
      '/dashboard': 'Dashboard',
      '/patients': 'Patient Management',
      '/doctors': 'Doctor Management',
      '/appointments': 'Appointment Management'
    };

    this.pageTitle = titleMap[url] || 'Hospital Management System';
  }

  toggleSidebar() {
    // Implementation for mobile sidebar toggle
    console.log('Toggle sidebar');
  }

  onSearch() {
    if (this.searchQuery.trim()) {
      console.log('Searching for:', this.searchQuery);
      // Implement search functionality
    }
  }

  toggleUserMenu() {
    console.log('Toggle user menu');
    // Implement user menu toggle
  }

  isAuthed(): boolean {
    return this.auth.isAuthenticated();
  }

  logout() {
    this.auth.logout();
  }
}