import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="auth-page">
      <div class="auth-container">
        <div class="auth-brand">
          <div class="auth-logo">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 2L2 7l10 5 10-5-10-5z"/>
              <path d="M2 17l10 5 10-5"/>
              <path d="M2 12l10 5 10-5"/>
            </svg>
          </div>
          <h1>Learning Journey</h1>
          <p>Start your personal growth journey</p>
        </div>

        <div class="auth-card">
          <h2>Create account</h2>
          <p class="auth-sub">Your 12 technical topics will be auto-seeded</p>

          @if (errorMsg) {
            <div class="alert alert-error">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:16px;height:16px;flex-shrink:0">
                <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
              </svg>
              {{ errorMsg }}
            </div>
          }

          <form [formGroup]="form" (ngSubmit)="onSubmit()">
            <div class="form-group">
              <label class="form-label">Full Name</label>
              <input class="form-control" type="text" formControlName="fullName"
                placeholder="Ahmed Hassan" autocomplete="name">
              @if (f['fullName'].invalid && f['fullName'].touched) {
                <div class="form-error">Full name is required.</div>
              }
            </div>

            <div class="form-group">
              <label class="form-label">Email address</label>
              <input class="form-control" type="email" formControlName="email"
                placeholder="you@example.com" autocomplete="email">
              @if (f['email'].invalid && f['email'].touched) {
                <div class="form-error">Please enter a valid email.</div>
              }
            </div>

            <div class="form-group">
              <label class="form-label">Password</label>
              <div class="input-wrap">
                <input class="form-control"
                  [type]="showPwd ? 'text' : 'password'"
                  formControlName="password"
                  placeholder="Min 6 characters"
                  autocomplete="new-password">
                <button type="button" class="pwd-toggle" (click)="showPwd = !showPwd">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                    <circle cx="12" cy="12" r="3"/>
                  </svg>
                </button>
              </div>
              @if (f['password'].errors?.['required'] && f['password'].touched) {
                <div class="form-error">Password is required.</div>
              }
              @if (f['password'].errors?.['minlength'] && f['password'].touched) {
                <div class="form-error">Password must be at least 6 characters.</div>
              }
            </div>

            <button class="btn btn-primary w-full" type="submit" [disabled]="loading">
              @if (loading) {
                <span class="btn-spinner"></span> Creating account…
              } @else {
                Create account
              }
            </button>
          </form>

          <p class="auth-footer">
            Already have an account?
            <a routerLink="/auth/login">Sign in</a>
          </p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .auth-page {
      min-height: 100vh; background: var(--bg-base);
      display: flex; align-items: center; justify-content: center; padding: 24px;
    }
    .auth-container { width: 100%; max-width: 400px; }
    .auth-brand { text-align: center; margin-bottom: 28px; }
    .auth-logo {
      width: 52px; height: 52px; background: var(--accent-light);
      border: 1.5px solid var(--accent-glow); border-radius: 14px;
      display: flex; align-items: center; justify-content: center;
      color: var(--accent); margin: 0 auto 16px;
    }
    .auth-logo svg { width: 26px; height: 26px; }
    .auth-brand h1 { font-size: 1.5rem; color: var(--text-primary); margin-bottom: 6px; }
    .auth-brand p  { color: var(--text-muted); font-size: 0.875rem; }
    .auth-card {
      background: var(--bg-surface); border: 1px solid var(--border);
      border-radius: var(--radius-xl); padding: 32px;
    }
    .auth-card h2 { font-size: 1.25rem; color: var(--text-primary); margin-bottom: 4px; }
    .auth-sub { color: var(--text-muted); font-size: 0.875rem; margin-bottom: 24px; }
    .input-wrap { position: relative; }
    .input-wrap .form-control { padding-right: 42px; }
    .pwd-toggle {
      position: absolute; right: 10px; top: 50%; transform: translateY(-50%);
      background: none; border: none; cursor: pointer; color: var(--text-muted); padding: 4px;
    }
    .pwd-toggle svg { width: 16px; height: 16px; display: block; }
    .btn.w-full { width: 100%; justify-content: center; padding: 11px; font-size: 0.95rem; margin-top: 4px; }
    .btn-spinner {
      width: 14px; height: 14px; border: 2px solid rgba(255,255,255,0.3);
      border-top-color: #fff; border-radius: 50%;
      animation: spin 0.7s linear infinite; display: inline-block;
    }
    .auth-footer { text-align: center; margin-top: 20px; font-size: 0.875rem; color: var(--text-muted); }
    .auth-footer a { color: var(--accent); font-weight: 500; }
    @keyframes spin { to { transform: rotate(360deg); } }
  `]
})
export class RegisterComponent {
  form: FormGroup;
  loading = false;
  errorMsg = '';
  showPwd = false;

  constructor(private fb: FormBuilder, private auth: AuthService, private router: Router) {
    this.form = this.fb.group({
      fullName: ['', Validators.required],
      email:    ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
    });
  }

  get f() { return this.form.controls; }

  onSubmit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading = true;
    this.errorMsg = '';

    this.auth.register(this.form.value).subscribe({
      next: res => {
        this.loading = false;
        if (res.success) this.router.navigate(['/dashboard']);
        else this.errorMsg = res.errors?.[0] ?? 'Registration failed.';
      },
      error: err => {
        this.loading = false;
        this.errorMsg = err?.error?.errors?.[0] ?? 'Registration failed. Please try again.';
      }
    });
  }
}
