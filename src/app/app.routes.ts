import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },

  // ── Auth (public) ──────────────────────────────────────────────────────────
  {
    path: 'auth',
    canActivate: [guestGuard],
    children: [
      {
        path: 'login',
        loadComponent: () =>
          import('./features/auth/login/login.component').then(m => m.LoginComponent)
      },
      {
        path: 'register',
        loadComponent: () =>
          import('./features/auth/register/register.component').then(m => m.RegisterComponent)
      },
      { path: '', redirectTo: 'login', pathMatch: 'full' }
    ]
  },

  // ── App shell (protected) ──────────────────────────────────────────────────
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./app-shell.component').then(m => m.AppShellComponent),
    children: [
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent)
      },
      {
        path: 'planner',
        loadComponent: () =>
          import('./features/planner/planner.component').then(m => m.PlannerComponent)
      },
      {
        path: 'english',
        loadComponent: () =>
          import('./features/english/english.component').then(m => m.EnglishComponent)
      },
      {
        path: 'quran',
        loadComponent: () =>
          import('./features/quran/quran.component').then(m => m.QuranComponent)
      },
      {
        path: 'technical',
        loadComponent: () =>
          import('./features/technical/technical.component').then(m => m.TechnicalComponent)
      },
   {
  path: 'technical/:id',
  loadComponent: () =>
    import('./features/technical/topic-detail/topic-detail.component')
      .then(m => m.TopicDetailComponent)
},
      {
        path: 'weekly-review',
        loadComponent: () =>
          import('./features/weekly-review/weekly-review.component').then(m => m.WeeklyReviewComponent)
      },
      {
        path: 'profile',
        loadComponent: () =>
          import('./features/profile/profile.component').then(m => m.ProfileComponent)
      },
      {
  path: 'calendar',
  loadComponent: () =>
    import('./features/calendar/calendar.component').then(m => m.CalendarComponent)
},
{
  path: 'admin',
  loadComponent: () =>
    import('./features/admin/admin.component').then(m => m.AdminComponent)
}
    ]
  },

  { path: '**', redirectTo: 'dashboard' }
];
