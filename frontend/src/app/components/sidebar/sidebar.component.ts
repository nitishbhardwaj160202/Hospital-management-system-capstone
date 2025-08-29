import { Component } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-sidebar',
  template: `
    <nav class="sidebar">
      <div class="sidebar-header">
        <i class="fas fa-hospital-alt"></i>
        <h3>HMS</h3>
        <p>Hospital Management System</p>
      </div>

      <ul class="nav-menu">
        <li class="nav-item">
          <a class="nav-link" 
             routerLink="/dashboard" 
             routerLinkActive="active"
             [routerLinkActiveOptions]="{exact: true}">
            <i class="fas fa-chart-line"></i>
            <span>Dashboard</span>
          </a>
        </li>
        <li class="nav-item">
          <a class="nav-link" 
             routerLink="/patients" 
             routerLinkActive="active">
            <i class="fas fa-users"></i>
            <span>Patients</span>
          </a>
        </li>
        <li class="nav-item">
          <a class="nav-link" 
             routerLink="/doctors" 
             routerLinkActive="active">
            <i class="fas fa-user-md"></i>
            <span>Doctors</span>
          </a>
        </li>
        <li class="nav-item">
          <a class="nav-link" 
             routerLink="/appointments" 
             routerLinkActive="active">
            <i class="fas fa-calendar-check"></i>
            <span>Appointments</span>
          </a>
        </li>
      </ul>
    </nav>
  `,
  styles: [`
    .sidebar {
      width: var(--sidebar-width);
      height: 100vh;
      background: linear-gradient(135deg, var(--primary-color), var(--primary-dark));
      color: var(--white);
      position: fixed;
      left: 0;
      top: 0;
      z-index: 1000;
      overflow-y: auto;
      box-shadow: var(--shadow-lg);
      display: flex;
      flex-direction: column;
    }

    .sidebar-header {
      padding: 2rem 1.5rem;
      text-align: center;
      border-bottom: 1px solid rgba(255, 255, 255, 0.1);
      background: rgba(255, 255, 255, 0.05);
    }

    .sidebar-header i {
      font-size: 2.5rem;
      color: #fbbf24;
      margin-bottom: 0.5rem;
      display: block;
    }

    .sidebar-header h3 {
      font-size: 1.5rem;
      font-weight: 700;
      margin-bottom: 0.25rem;
      letter-spacing: 1px;
    }

    .sidebar-header p {
      font-size: 0.75rem;
      opacity: 0.8;
      margin: 0;
      font-weight: 300;
    }

    .nav-menu {
      list-style: none;
      padding: 1.5rem 0;
      margin: 0;
      flex: 1;
    }

    .nav-item {
      margin-bottom: 0.5rem;
    }

    .nav-link {
      display: flex;
      align-items: center;
      padding: 1rem 1.5rem;
      color: rgba(255, 255, 255, 0.8);
      text-decoration: none;
      transition: all 0.3s ease;
      border-left: 3px solid transparent;
      font-weight: 500;
    }

    .nav-link:hover {
      background-color: rgba(255, 255, 255, 0.1);
      color: var(--white);
      border-left-color: #fbbf24;
      text-decoration: none;
      transform: translateX(5px);
    }

    .nav-link.active {
      background-color: rgba(255, 255, 255, 0.15);
      color: var(--white);
      border-left-color: #fbbf24;
      font-weight: 600;
    }

    .nav-link i {
      margin-right: 0.75rem;
      font-size: 1.1rem;
      width: 20px;
      text-align: center;
    }

    .sidebar-footer {
      padding: 1.5rem;
      border-top: 1px solid rgba(255, 255, 255, 0.1);
      background: rgba(255, 255, 255, 0.05);
    }

    .user-info {
      display: flex;
      align-items: center;
    }

    .user-info i {
      font-size: 2rem;
      margin-right: 0.75rem;
      color: #fbbf24;
    }

    .user-name {
      font-weight: 600;
      font-size: 0.875rem;
      margin: 0;
    }

    .user-role {
      font-size: 0.75rem;
      opacity: 0.7;
      margin: 0;
    }

    @media (max-width: 768px) {
      .sidebar {
        transform: translateX(-100%);
        transition: transform 0.3s ease;
      }

      .sidebar.open {
        transform: translateX(0);
      }
    }
  `]
})
export class SidebarComponent {
  constructor(private router: Router) {}
}