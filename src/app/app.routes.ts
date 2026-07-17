import { Routes } from '@angular/router';
import { HomeComponent } from './home.component';

export const routes: Routes = [
  {
    path: '',
    component: HomeComponent,
  },
  {
    path: 'home',
    component: HomeComponent,
  },
  {
    path: 'settings',
    loadComponent: () =>
      import('./settings/pages/settings-page.component').then(m => m.SettingsPageComponent),
  },
  {
    path: '**',
    redirectTo: '',
  },
];
