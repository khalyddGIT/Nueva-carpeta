import { Routes } from '@angular/router';
import { authGuard } from '@core/guards/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('@features/login/login'),
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('@layout/layout').then((m) => m.LayoutComponent),
    children: [
      { path: 'dashboard', loadComponent: () => import('@features/dashboard/dashboard') },
      { path: 'ventas', loadComponent: () => import('@features/ventas/pos/pos') },
      { path: 'productos', loadComponent: () => import('@features/productos/productos') },
      { path: 'validaciones', loadComponent: () => import('@features/validaciones/validaciones') },
      { path: 'configuracion', loadComponent: () => import('@features/configuracion/configuracion') },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
    ],
  },
  { path: '**', redirectTo: 'dashboard' },
];
