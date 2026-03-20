import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthResponse, CurrentUser, LoginRequest, RegisterRequest } from '../models/auth.model';
import { ApiResponse } from '../models/api.model';
import { TranslationService } from './translation.service';

const TOKEN_KEY = 'lj_token';
const USER_KEY  = 'lj_user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http   = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly ts     = inject(TranslationService);

  private readonly _currentUser = signal<CurrentUser | null>(
    this.loadUserFromStorage()
  );

  readonly currentUser = this._currentUser.asReadonly();
  readonly isLoggedIn  = computed(() => this._currentUser() !== null);
  readonly userName    = computed(() => this._currentUser()?.fullName ?? '');

 constructor() {
  const user = this._currentUser();
  if (user) {
    const lang  = localStorage.getItem('lj_lang')  ?? user.preferredLanguage ?? 'en';
    const theme = localStorage.getItem('lj_theme') ?? user.preferredTheme    ?? 'dark';
    this.ts.applyServerPreferences(lang, theme);
  }
}

  register(req: RegisterRequest): Observable<ApiResponse<AuthResponse>> {
    return this.http
      .post<ApiResponse<AuthResponse>>(`${environment.apiUrl}/auth/register`, req)
      .pipe(tap(res => { if (res.success) this.storeSession(res.data); }));
  }

  login(req: LoginRequest): Observable<ApiResponse<AuthResponse>> {
    return this.http
      .post<ApiResponse<AuthResponse>>(`${environment.apiUrl}/auth/login`, req)
      .pipe(tap(res => { if (res.success) this.storeSession(res.data); }));
  }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    this._currentUser.set(null);
    this.router.navigate(['/auth/login']);
  }

  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  // ── Private ────────────────────────────────────────────────────────────────

  private storeSession(data: AuthResponse): void {
    const user: CurrentUser = {
      userId:            data.userId,
      fullName:          data.fullName,
      email:             data.email,
      token:             data.token,
      expiresAt:         data.expiresAt,
      preferredLanguage: data.preferredLanguage ?? 'en',
      preferredTheme:    data.preferredTheme    ?? 'dark',
      role: data.role ?? 'user',
     profileImageUrl:   data.profileImageUrl   ?? undefined, 
    };
    localStorage.setItem(TOKEN_KEY, data.token);
    localStorage.setItem(USER_KEY,  JSON.stringify(user));
    this._currentUser.set(user);
    this.ts.applyServerPreferences(user.preferredLanguage, user.preferredTheme);
  }

  private loadUserFromStorage(): CurrentUser | null {
    try {
      const raw = localStorage.getItem(USER_KEY);
      if (!raw) return null;
      const user: CurrentUser = JSON.parse(raw);
      if (new Date(user.expiresAt) < new Date()) {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
        return null;
      }
      return user;
    } catch {
      return null;
    }
  }
}
