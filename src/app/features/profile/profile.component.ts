import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ProfileService, UserProfile } from '../../core/services/profile.service';
import { TranslatePipe } from '../../core/pipes/translate.pipe';
import { TranslationService } from '../../core/services/translation.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TranslatePipe],
  template: `
    <div class="page-header">
      <h2>{{ 'profile.title' | t }}</h2>
      <p>{{ 'profile.subtitle' | t }}</p>
    </div>

    @if (loading) { <div class="loading-overlay"><div class="spinner"></div></div> }

    @if (!loading && profile) {
      <div class="profile-layout">

        <!-- ── Left column: avatar + info form ── -->
        <div class="profile-left">

          <!-- Avatar card -->
          <div class="card avatar-card">
            <div class="avatar-wrap">
              @if (previewImage || profile.profileImageUrl) {
                <img class="avatar-img"
                  [src]="previewImage || profile.profileImageUrl"
                  alt="Profile photo">
              } @else {
                <div class="avatar-placeholder">{{ initials }}</div>
              }
              <!-- Overlay on hover -->
              <label class="avatar-overlay" [title]="'profile.uploadImage' | t">
                <input type="file" accept="image/*" hidden (change)="onFileSelect($event)">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 0 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
                  <circle cx="12" cy="13" r="4"/>
                </svg>
              </label>
            </div>

            @if (imageError) {
              <div class="alert alert-error mt-8" style="font-size:0.8rem">{{ imageError }}</div>
            }

            <div class="avatar-actions">
              <label class="btn btn-secondary btn-sm" style="cursor:pointer">
                <input type="file" accept="image/*" hidden (change)="onFileSelect($event)">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                  style="width:14px;height:14px">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                  <polyline points="17 8 12 3 7 8"/>
                  <line x1="12" y1="3" x2="12" y2="15"/>
                </svg>
                {{ 'profile.uploadImage' | t }}
              </label>
              @if (previewImage || profile.profileImageUrl) {
                <button class="btn btn-ghost btn-sm" (click)="removeImage()">
                  {{ 'profile.removeImage' | t }}
                </button>
              }
            </div>
            <p class="avatar-hint text-xs text-muted">{{ 'profile.imageHint' | t }}</p>

            <!-- Member since -->
            <div class="member-since text-xs text-muted">
              {{ 'profile.memberSince' | t }}
              {{ profile.createdAt | date:'MMM yyyy' }}
            </div>
          </div>

          <!-- Personal info form -->
          <div class="card">
            <div class="card-header">
              <span class="card-title">{{ 'profile.info' | t }}</span>
            </div>

            @if (infoSuccess) { <div class="alert alert-success">{{ infoSuccess }}</div> }
            @if (infoError)   { <div class="alert alert-error">{{ infoError }}</div> }

            <form [formGroup]="infoForm" (ngSubmit)="saveInfo()">
              <div class="form-group">
                <label class="form-label">{{ 'profile.fullName' | t }}</label>
                <input class="form-control" formControlName="fullName"
                  [placeholder]="'auth.namePh' | t">
                @if (inf['fullName'].invalid && inf['fullName'].touched) {
                  <div class="form-error">{{ 'profile.fullName' | t }} is required.</div>
                }
              </div>

              <div class="form-group">
                <label class="form-label">{{ 'profile.email' | t }}</label>
                <input class="form-control" [value]="profile.email" disabled
                  style="opacity:0.6;cursor:not-allowed">
                <p class="text-xs text-muted mt-4">
                  To change email, use the Security section below.
                </p>
              </div>

              <div class="form-group">
                <label class="form-label">{{ 'profile.bio' | t }}</label>
                <textarea class="form-control" formControlName="bio"
                  [placeholder]="'profile.bioPh' | t" rows="3"></textarea>
              </div>

              <button type="submit" class="btn btn-primary" [disabled]="savingInfo">
                {{ savingInfo ? ('common.saving' | t) : ('profile.saveInfo' | t) }}
              </button>
            </form>
          </div>
        </div>

        <!-- ── Right column: security ── -->
        <div class="profile-right">

          <!-- Change password -->
          <div class="card">
            <div class="card-header">
              <span class="card-title">
                <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                  <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                </svg>
                {{ 'profile.security' | t }}
              </span>
            </div>

            <!-- Change Password -->
            <div class="security-section">
              <h4 class="security-label">{{ 'profile.changePassword' | t }}</h4>

              @if (pwdSuccess) { <div class="alert alert-success">{{ pwdSuccess }}</div> }
              @if (pwdError)   { <div class="alert alert-error">{{ pwdError }}</div> }

              <form [formGroup]="pwdForm" (ngSubmit)="changePassword()">
                <div class="form-group">
                  <label class="form-label">{{ 'profile.currentPassword' | t }}</label>
                  <div class="input-wrap">
                    <input class="form-control"
                      [type]="showCurrentPwd ? 'text' : 'password'"
                      formControlName="currentPassword"
                      placeholder="••••••••">
                    <button type="button" class="pwd-eye" (click)="showCurrentPwd = !showCurrentPwd">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                        <circle cx="12" cy="12" r="3"/>
                      </svg>
                    </button>
                  </div>
                </div>

                <div class="form-group">
                  <label class="form-label">{{ 'profile.newPassword' | t }}</label>
                  <div class="input-wrap">
                    <input class="form-control"
                      [type]="showNewPwd ? 'text' : 'password'"
                      formControlName="newPassword"
                      placeholder="••••••••">
                    <button type="button" class="pwd-eye" (click)="showNewPwd = !showNewPwd">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                        <circle cx="12" cy="12" r="3"/>
                      </svg>
                    </button>
                  </div>
                  @if (pf['newPassword'].errors?.['minlength'] && pf['newPassword'].touched) {
                    <div class="form-error">Min 6 characters.</div>
                  }
                </div>

                <div class="form-group">
                  <label class="form-label">{{ 'profile.confirmPassword' | t }}</label>
                  <input class="form-control"
                    [type]="showNewPwd ? 'text' : 'password'"
                    formControlName="confirmNewPassword"
                    placeholder="••••••••">
                  @if (pwdForm.errors?.['mismatch'] && pf['confirmNewPassword'].touched) {
                    <div class="form-error">{{ 'profile.passwordMismatch' | t }}</div>
                  }
                </div>

                <button type="submit" class="btn btn-primary" [disabled]="savingPwd">
                  {{ savingPwd ? ('common.saving' | t) : ('profile.changePassword' | t) }}
                </button>
              </form>
            </div>

            <div class="divider"></div>

            <!-- Change Email -->
            <div class="security-section">
              <h4 class="security-label">{{ 'profile.changeEmail' | t }}</h4>

              @if (emailSuccess) { <div class="alert alert-success">{{ emailSuccess }}</div> }
              @if (emailError)   { <div class="alert alert-error">{{ emailError }}</div> }

              <form [formGroup]="emailForm" (ngSubmit)="changeEmail()">
                <div class="form-group">
                  <label class="form-label">{{ 'profile.newEmail' | t }}</label>
                  <input class="form-control" type="email" formControlName="newEmail"
                    [placeholder]="'auth.emailPh' | t">
                  @if (ef['newEmail'].invalid && ef['newEmail'].touched) {
                    <div class="form-error">Please enter a valid email.</div>
                  }
                </div>

                <div class="form-group">
                  <label class="form-label">{{ 'profile.currentPassword' | t }}</label>
                  <input class="form-control" type="password"
                    formControlName="currentPassword" placeholder="••••••••">
                </div>

                <button type="submit" class="btn btn-secondary" [disabled]="savingEmail">
                  {{ savingEmail ? ('common.saving' | t) : ('profile.updateEmail' | t) }}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    .profile-layout {
      display: grid;
      grid-template-columns: 320px 1fr;
      gap: 24px;
      align-items: start;
    }
    @media (max-width: 900px) {
      .profile-layout { grid-template-columns: 1fr; }
    }

    .profile-left  { display: flex; flex-direction: column; gap: 20px; }
    .profile-right { display: flex; flex-direction: column; gap: 20px; }

    /* Avatar */
    .avatar-card { text-align: center; }
    .avatar-wrap {
      position: relative; width: 110px; height: 110px;
      border-radius: 50%; margin: 0 auto 16px;
    }
    .avatar-img {
      width: 110px; height: 110px; border-radius: 50%;
      object-fit: cover;
      border: 3px solid var(--accent);
    }
    .avatar-placeholder {
      width: 110px; height: 110px; border-radius: 50%;
      background: var(--accent-light); border: 3px solid var(--accent);
      color: var(--accent); font-size: 2rem; font-weight: 700;
      display: flex; align-items: center; justify-content: center;
    }
    .avatar-overlay {
      position: absolute; inset: 0; border-radius: 50%;
      background: rgba(0,0,0,0.45); display: flex;
      align-items: center; justify-content: center;
      opacity: 0; transition: opacity 0.2s; cursor: pointer;
      color: #fff;
    }
    .avatar-overlay svg { width: 26px; height: 26px; }
    .avatar-wrap:hover .avatar-overlay { opacity: 1; }

    .avatar-actions { display: flex; justify-content: center; gap: 8px; flex-wrap: wrap; }
    .avatar-hint { margin-top: 8px; }
    .member-since {
      margin-top: 16px; padding-top: 16px;
      border-top: 1px solid var(--border);
    }

    /* Security sections */
    .security-section { padding: 4px 0 8px; }
    .security-label {
      font-size: 0.875rem; font-weight: 600;
      color: var(--text-primary); margin-bottom: 16px;
    }

    /* Password eye toggle */
    .input-wrap { position: relative; }
    .input-wrap .form-control { padding-inline-end: 42px; }
    .pwd-eye {
      position: absolute; inset-inline-end: 10px; top: 50%;
      transform: translateY(-50%);
      background: none; border: none; cursor: pointer;
      color: var(--text-muted); padding: 4px;
      display: flex; align-items: center;
    }
    .pwd-eye:hover { color: var(--text-primary); }
    .pwd-eye svg { width: 16px; height: 16px; display: block; }
  `]
})
export class ProfileComponent implements OnInit {
  private readonly profileService = inject(ProfileService);
  private readonly fb             = inject(FormBuilder);
  private readonly auth           = inject(AuthService);
  readonly ts                     = inject(TranslationService);

  profile: UserProfile | null = null;
  loading     = true;
  savingInfo  = false;
  savingPwd   = false;
  savingEmail = false;

  previewImage: string | null = null;
  removeImageFlag = false;
  imageError = '';

  infoSuccess = ''; infoError   = '';
  pwdSuccess  = ''; pwdError    = '';
  emailSuccess= ''; emailError  = '';

  showCurrentPwd = false;
  showNewPwd     = false;

  infoForm!:  FormGroup;
  pwdForm!:   FormGroup;
  emailForm!: FormGroup;

  get inf() { return this.infoForm.controls; }
  get pf()  { return this.pwdForm.controls; }
  get ef()  { return this.emailForm.controls; }

  get initials(): string {
    return (this.profile?.fullName ?? '')
      .split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
  }

  ngOnInit(): void {
    this.profileService.getProfile().subscribe({
      next: res => {
        this.profile = res.data;
        this.loading = false;
        this.buildForms();
      },
      error: () => { this.loading = false; }
    });
  }

  private buildForms(): void {
    this.infoForm = this.fb.group({
      fullName: [this.profile?.fullName ?? '', Validators.required],
      bio:      [this.profile?.bio      ?? ''],
    });

    this.pwdForm = this.fb.group(
      {
        currentPassword:  ['', Validators.required],
        newPassword:      ['', [Validators.required, Validators.minLength(6)]],
        confirmNewPassword:['', Validators.required],
      },
      { validators: this.passwordMatchValidator }
    );

    this.emailForm = this.fb.group({
      newEmail:        ['', [Validators.required, Validators.email]],
      currentPassword: ['', Validators.required],
    });
  }

  private passwordMatchValidator(group: FormGroup) {
    const pwd  = group.get('newPassword')?.value;
    const conf = group.get('confirmNewPassword')?.value;
    return pwd === conf ? null : { mismatch: true };
  }

  // ── Image handling ──────────────────────────────────────────────────────────

 onFileSelect(event: Event): void {
  const file = (event.target as HTMLInputElement).files?.[0];
  if (!file) return;
  this.imageError = '';

  if (file.size > 5 * 1024 * 1024) {
    this.imageError = this.ts.t('profile.imageTooLarge');
    return;
  }

  // Compress image before storing
  const canvas = document.createElement('canvas');
  const img = new Image();
  const url = URL.createObjectURL(file);

  img.onload = () => {
    // Max 300x300 for profile photo
    const MAX = 300;
    let w = img.width;
    let h = img.height;

    if (w > h) { if (w > MAX) { h = h * MAX / w; w = MAX; } }
    else        { if (h > MAX) { w = w * MAX / h; h = MAX; } }

    canvas.width  = w;
    canvas.height = h;
    canvas.getContext('2d')!.drawImage(img, 0, 0, w, h);

    // Quality 0.8 keeps it sharp but small
    this.previewImage    = canvas.toDataURL('image/jpeg', 0.8);
    this.removeImageFlag = false;
    URL.revokeObjectURL(url);
  };

  img.src = url;


    const reader = new FileReader();
    reader.onload = (e) => {
      this.previewImage = e.target?.result as string;
      this.removeImageFlag = false;
    };
    reader.readAsDataURL(file);
  }

  removeImage(): void {
    this.previewImage    = null;
    this.removeImageFlag = true;
  }

  // ── Save info ───────────────────────────────────────────────────────────────

  saveInfo(): void {
    if (this.infoForm.invalid) { this.infoForm.markAllAsTouched(); return; }
    this.savingInfo = true;
    this.infoSuccess = ''; this.infoError = '';

    const payload = {
      fullName:        this.infoForm.value.fullName,
      bio:             this.infoForm.value.bio || undefined,
      // null = keep, '' = remove, 'data:...' = new image
      profileImageUrl: this.removeImageFlag
        ? ''
        : (this.previewImage ?? null),
    };

    this.profileService.updateProfile(payload).subscribe({
      next: res => {
        this.savingInfo  = false;
        this.profile     = res.data;
        this.previewImage    = null;
        this.removeImageFlag = false;
        this.infoSuccess = this.ts.t('profile.updated');
        // Update stored user name
        this.updateStoredUserName(res.data.fullName);
      },
      error: err => {
        this.savingInfo = false;
        this.infoError  = err?.error?.errors?.[0] ?? 'Update failed.';
      }
    });
  }

  // ── Change password ─────────────────────────────────────────────────────────

  changePassword(): void {
    if (this.pwdForm.invalid) { this.pwdForm.markAllAsTouched(); return; }
    this.savingPwd = true;
    this.pwdSuccess = ''; this.pwdError = '';

    this.profileService.changePassword(this.pwdForm.value).subscribe({
      next: () => {
        this.savingPwd  = false;
        this.pwdSuccess = this.ts.t('profile.passwordChanged');
        this.pwdForm.reset();
      },
      error: err => {
        this.savingPwd = false;
        this.pwdError  = err?.error?.errors?.[0] ?? 'Failed to change password.';
      }
    });
  }

  // ── Change email ────────────────────────────────────────────────────────────

  changeEmail(): void {
    if (this.emailForm.invalid) { this.emailForm.markAllAsTouched(); return; }
    this.savingEmail = true;
    this.emailSuccess = ''; this.emailError = '';

    this.profileService.changeEmail(this.emailForm.value).subscribe({
      next: () => {
        this.savingEmail  = false;
        this.emailSuccess = this.ts.t('profile.emailChanged');
        // Force logout since email changed
        setTimeout(() => this.auth.logout(), 2000);
      },
      error: err => {
        this.savingEmail = false;
        this.emailError  = err?.error?.errors?.[0] ?? 'Failed to change email.';
      }
    });
  }

  private updateStoredUserName(fullName: string): void {
    try {
      const raw = localStorage.getItem('lj_user');
      if (!raw) return;
      const user = JSON.parse(raw);
      localStorage.setItem('lj_user', JSON.stringify({ ...user, fullName }));
    } catch { }
  }
}
