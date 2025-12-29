import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from './services/auth';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, CommonModule],
  template: `
    <div class="app-layout" *ngIf="authService.isAuthenticated(); else loginView">
      <aside class="sidebar">
        <div class="sidebar-header">
          <div class="logo">
            <span class="logo-icon">🛒</span>
            <span class="logo-text">MerchantAI</span>
          </div>
        </div>
        <nav class="sidebar-nav">
          <a routerLink="/dashboard" routerLinkActive="active" class="nav-item">
            <span class="nav-icon">📊</span>
            <span>Dashboard</span>
          </a>
          <a routerLink="/produits" routerLinkActive="active" class="nav-item">
            <span class="nav-icon">📦</span>
            <span>Produits</span>
          </a>
          <a routerLink="/ventes" routerLinkActive="active" class="nav-item">
            <span class="nav-icon">💰</span>
            <span>Ventes</span>
          </a>
          <a routerLink="/chatbot" routerLinkActive="active" class="nav-item">
            <span class="nav-icon">🤖</span>
            <span>Chatbot</span>
          </a>
        </nav>
        <div class="sidebar-footer">
          <button class="logout-btn" (click)="logout()">
            <span class="nav-icon">🚪</span>
            <span>Déconnexion</span>
          </button>
        </div>
      </aside>
      <main class="main-content">
        <router-outlet></router-outlet>
      </main>
    </div>
    <ng-template #loginView>
      <router-outlet></router-outlet>
    </ng-template>
  `,
  styles: [`
    .app-layout {
      display: flex;
      min-height: 100vh;
    }
    
    .sidebar {
      width: var(--sidebar-width, 240px);
      background: var(--bg-secondary, #1e1e3f);
      display: flex;
      flex-direction: column;
      border-right: 1px solid var(--border-color, #3a3a5c);
      position: fixed;
      height: 100vh;
      left: 0;
      top: 0;
    }
    
    .sidebar-header {
      padding: 24px 20px;
      border-bottom: 1px solid var(--border-color, #3a3a5c);
    }
    
    .logo {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    
    .logo-icon {
      font-size: 28px;
    }
    
    .logo-text {
      font-size: 20px;
      font-weight: 700;
      color: var(--text-primary, #fff);
    }
    
    .sidebar-nav {
      flex: 1;
      padding: 16px 12px;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    
    .nav-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px 16px;
      border-radius: 10px;
      color: var(--text-secondary, #a0a0b0);
      transition: all 0.2s ease;
      cursor: pointer;
    }
    
    .nav-item:hover {
      background: var(--bg-card, #252547);
      color: var(--text-primary, #fff);
    }
    
    .nav-item.active {
      background: var(--accent-primary, #7c3aed);
      color: white;
    }
    
    .nav-icon {
      font-size: 18px;
      width: 24px;
      text-align: center;
    }
    
    .sidebar-footer {
      padding: 16px 12px;
      border-top: 1px solid var(--border-color, #3a3a5c);
    }
    
    .logout-btn {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px 16px;
      border-radius: 10px;
      background: transparent;
      color: var(--text-secondary, #a0a0b0);
      width: 100%;
      transition: all 0.2s ease;
    }
    
    .logout-btn:hover {
      background: rgba(239, 68, 68, 0.1);
      color: var(--accent-red, #ef4444);
    }
    
    .main-content {
      flex: 1;
      margin-left: var(--sidebar-width, 240px);
      min-height: 100vh;
      background: var(--bg-primary, #1a1a2e);
    }
  `]
})
export class App {
  constructor(public authService: AuthService) { }

  logout() {
    this.authService.logout();
    window.location.href = '/login';
  }
}
