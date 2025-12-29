import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'login', loadComponent: () => import('./components/login/login').then(m => m.Login) },
  { path: 'dashboard', loadComponent: () => import('./components/dashboard/dashboard').then(m => m.Dashboard), canActivate: [authGuard] },
  { path: 'chatbot', loadComponent: () => import('./components/chatbot/chatbot').then(m => m.Chatbot), canActivate: [authGuard] },
  { path: 'produits', loadComponent: () => import('./components/produits/produits').then(m => m.Produits), canActivate: [authGuard] },
  { path: 'ventes', loadComponent: () => import('./components/ventes/ventes').then(m => m.Ventes), canActivate: [authGuard] },
  { path: '**', redirectTo: '/login' }
];
