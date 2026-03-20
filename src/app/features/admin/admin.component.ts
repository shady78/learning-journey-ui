import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { TranslatePipe } from '../../core/pipes/translate.pipe';
import { TranslationService } from '../../core/services/translation.service';
import { environment } from '../../../environments/environment';

interface AdminUser {
  id: string;
  fullName: string;
  email: string;
  role: string;
  preferredLanguage: string;
  preferredTheme: string;
  profileImageUrl?: string;
  bio?: string;
  createdAt: string;
  totalTasks: number;
  completedTasks: number;
  englishEntries: number;
  quranEntries: number;
  technicalTopics: number;
}

interface AdminStats {
  totalUsers: number;
  activeToday: number;
  totalTasks: number;
  totalEnglishMinutes: number;
  totalQuranMinutes: number;
  recentUsers: AdminUser[];
}

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslatePipe],
  template: `
    <div class="page-header">
      <h2>{{ 'admin.title' | t }}</h2>
      <p>{{ 'admin.subtitle' | t }}</p>
    </div>

    @if (loadingStats) { <div class="loading-overlay"><div class="spinner"></div></div> }

    @if (!loadingStats && stats) {
      <!-- Stats cards -->
      <div class="grid-4 mb-24">
        <div class="admin-stat-card">
          <div class="asc-icon" style="background:var(--accent-light);color:var(--accent)">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
              <circle cx="9" cy="7" r="4"/>
              <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
              <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
            </svg>
          </div>
          <div class="asc-info">
            <div class="asc-val">{{ stats.totalUsers }}</div>
            <div class="asc-lbl">{{ 'admin.totalUsers' | t }}</div>
          </div>
        </div>
        <div class="admin-stat-card">
          <div class="asc-icon" style="background:var(--green-light);color:var(--green)">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
            </svg>
          </div>
          <div class="asc-info">
            <div class="asc-val">{{ stats.activeToday }}</div>
            <div class="asc-lbl">{{ 'admin.activeToday' | t }}</div>
          </div>
        </div>
        <div class="admin-stat-card">
          <div class="asc-icon" style="background:var(--green-light);color:var(--green)">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
            </svg>
          </div>
          <div class="asc-info">
            <div class="asc-val">{{ stats.totalEnglishMinutes }}</div>
            <div class="asc-lbl">{{ 'admin.englishMinutes' | t }}</div>
          </div>
        </div>
        <div class="admin-stat-card">
          <div class="asc-icon" style="background:var(--amber-light);color:var(--amber)">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>
              <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
            </svg>
          </div>
          <div class="asc-info">
            <div class="asc-val">{{ stats.totalQuranMinutes }}</div>
            <div class="asc-lbl">{{ 'admin.quranMinutes' | t }}</div>
          </div>
        </div>
      </div>

      <!-- Users table -->
      <div class="card">
        <div class="card-header">
          <span class="card-title">{{ 'admin.allUsers' | t }}</span>
          <div class="search-wrap">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
              style="width:15px;height:15px;color:var(--text-muted)">
              <circle cx="11" cy="11" r="8"/>
              <line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            <input class="search-input" [(ngModel)]="search"
              (input)="onSearch()" placeholder="Search by name or email…">
          </div>
        </div>

        @if (loadingUsers) { <div class="loading-overlay"><div class="spinner"></div></div> }

        @if (!loadingUsers) {
          <div class="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>User</th>
                  <th>Role</th>
                  <th>Tasks</th>
                  <th>English</th>
                  <th>Quran</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                @for (user of users; track user.id) {
                  <tr>
                    <td>
                      <div class="user-cell">
                        <div class="user-avatar-sm">
                          @if (user.profileImageUrl) {
                            <img [src]="user.profileImageUrl" alt="">
                          } @else {
                            {{ initials(user.fullName) }}
                          }
                        </div>
                        <div>
                          <div class="user-name-cell">{{ user.fullName }}</div>
                          <div class="user-email-cell">{{ user.email }}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span class="badge"
                        [class]="user.role === 'admin' ? 'badge-danger' : 'badge-neutral'">
                        {{ user.role }}
                      </span>
                    </td>
                    <td>
                      <span class="text-primary">{{ user.completedTasks }}</span>
                      <span class="text-muted">/{{ user.totalTasks }}</span>
                    </td>
                    <td>{{ user.englishEntries }}</td>
                    <td>{{ user.quranEntries }}</td>
                    <td class="text-muted">{{ user.createdAt | date:'MMM d, y' }}</td>
                    <td>
                      <div class="action-btns">
                        <!-- Edit -->
                        <button class="btn btn-secondary btn-sm" (click)="openEdit(user)">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                            style="width:13px;height:13px">
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                          </svg>
                          Edit
                        </button>
                        <!-- Delete -->
                        <button class="btn btn-danger btn-sm" (click)="deleteUser(user)">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                            style="width:13px;height:13px">
                            <polyline points="3 6 5 6 21 6"/>
                            <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
                          </svg>
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                }
              </tbody>
            </table>

            @if (users.length === 0) {
              <div class="empty-state" style="padding:32px">
                <p>No users found.</p>
              </div>
            }
          </div>
        }
      </div>
    }

    <!-- ── Edit User Modal ── -->
    @if (showModal && editingUser) {
      <div class="modal-backdrop" (click)="closeModal()">
        <div class="modal" style="max-width:480px" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <span class="modal-title">Edit User</span>
            <button class="btn-icon" (click)="closeModal()">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="18" y1="6" x2="6" y2="18"/>
                <line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>

          <!-- User info header -->
          <div class="edit-user-header">
            <div class="user-avatar-sm" style="width:42px;height:42px;font-size:0.9rem">
              @if (editingUser.profileImageUrl) {
                <img [src]="editingUser.profileImageUrl" alt="">
              } @else {
                {{ initials(editingUser.fullName) }}
              }
            </div>
            <div>
              <div style="font-weight:600;color:var(--text-primary)">{{ editingUser.fullName }}</div>
              <div class="text-xs text-muted">{{ editingUser.email }}</div>
            </div>
          </div>

          @if (modalError)   { <div class="alert alert-error">{{ modalError }}</div> }
          @if (modalSuccess) { <div class="alert alert-success">{{ modalSuccess }}</div> }

          <!-- Tabs -->
          <div class="modal-tabs">
            <button class="modal-tab" [class.active]="activeTab === 'info'"
              (click)="activeTab = 'info'">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                style="width:14px;height:14px">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                <circle cx="12" cy="7" r="4"/>
              </svg>
              Personal Info
            </button>
            <button class="modal-tab" [class.active]="activeTab === 'password'"
              (click)="activeTab = 'password'">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                style="width:14px;height:14px">
                <rect x="3" y="11" width="18" height="11" rx="2"/>
                <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
              </svg>
              Reset Password
            </button>
          </div>

          <!-- Info tab -->
          @if (activeTab === 'info') {
            <div class="form-group">
              <label class="form-label">Full Name</label>
              <input class="form-control" [(ngModel)]="editFullName"
                placeholder="Full name">
            </div>
            <div class="form-group">
              <label class="form-label">Email Address</label>
              <input class="form-control" type="email" [(ngModel)]="editEmail"
                placeholder="email@example.com">
            </div>
            <div class="form-group">
              <label class="form-label">Role</label>
              <select class="form-control" [(ngModel)]="editRole">
                <option value="user">user</option>
                <option value="admin">admin</option>
              </select>
            </div>
            <div class="modal-footer">
              <button class="btn btn-secondary" (click)="closeModal()">Cancel</button>
              <button class="btn btn-primary" [disabled]="saving" (click)="saveInfo()">
                {{ saving ? 'Saving…' : 'Save Changes' }}
              </button>
            </div>
          }

          <!-- Password tab -->
          @if (activeTab === 'password') {
            <div class="alert alert-info" style="font-size:0.85rem">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                style="width:15px;height:15px;flex-shrink:0">
                <circle cx="12" cy="12" r="10"/>
                <line x1="12" y1="8" x2="12" y2="12"/>
                <line x1="12" y1="16" x2="12.01" y2="16"/>
              </svg>
              As admin you can reset this password without knowing the current one.
            </div>
            <div class="form-group">
              <label class="form-label">New Password</label>
              <div class="input-wrap">
                <input class="form-control"
                  [type]="showPwd ? 'text' : 'password'"
                  [(ngModel)]="newPassword"
                  placeholder="Min 6 characters">
                <button type="button" class="pwd-eye" (click)="showPwd = !showPwd">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                    <circle cx="12" cy="12" r="3"/>
                  </svg>
                </button>
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">Confirm New Password</label>
              <input class="form-control"
                [type]="showPwd ? 'text' : 'password'"
                [(ngModel)]="confirmPassword"
                placeholder="Repeat password">
              @if (newPassword && confirmPassword && newPassword !== confirmPassword) {
                <div class="form-error">Passwords do not match.</div>
              }
            </div>
            <div class="modal-footer">
              <button class="btn btn-secondary" (click)="closeModal()">Cancel</button>
              <button class="btn btn-primary"
                [disabled]="saving || newPassword.length < 6 || newPassword !== confirmPassword"
                (click)="savePassword()">
                {{ saving ? 'Saving…' : 'Reset Password' }}
              </button>
            </div>
          }

        </div>
      </div>
    }
  `,
  styles: [`
    .admin-stat-card {
      background: var(--bg-card); border: 1px solid var(--border);
      border-radius: var(--radius-lg); padding: 20px;
      display: flex; align-items: center; gap: 14px;
    }
    .asc-icon { width: 44px; height: 44px; border-radius: 10px; flex-shrink: 0; display: flex; align-items: center; justify-content: center; }
    .asc-icon svg { width: 20px; height: 20px; }
    .asc-val { font-size: 1.6rem; font-weight: 700; color: var(--text-primary); }
    .asc-lbl { font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase; letter-spacing:.04em; }

    .search-wrap { display: flex; align-items: center; gap: 8px; background: var(--bg-input); border: 1px solid var(--border); border-radius: 6px; padding: 6px 12px; }
    .search-input { background: none; border: none; outline: none; color: var(--text-primary); font-family: inherit; font-size: 0.875rem; width: 200px; }
    .search-input::placeholder { color: var(--text-muted); }

    .user-cell { display: flex; align-items: center; gap: 10px; }
    .user-avatar-sm {
      width: 32px; height: 32px; border-radius: 50%; flex-shrink: 0;
      background: var(--accent-light); color: var(--accent);
      font-size: 0.7rem; font-weight: 700;
      display: flex; align-items: center; justify-content: center; overflow: hidden;
    }
    .user-avatar-sm img { width: 100%; height: 100%; object-fit: cover; }
    .user-name-cell { font-size: 0.875rem; font-weight: 600; color: var(--text-primary); }
    .user-email-cell { font-size: 0.75rem; color: var(--text-muted); }
    .action-btns { display: flex; gap: 6px; flex-wrap: wrap; }

    /* Modal */
    .edit-user-header {
      display: flex; align-items: center; gap: 12px;
      padding: 12px 0 20px; border-bottom: 1px solid var(--border); margin-bottom: 20px;
    }

    /* Tabs */
    .modal-tabs {
      display: flex; gap: 4px;
      background: var(--bg-elevated); border-radius: 8px;
      padding: 4px; margin-bottom: 20px;
    }
    .modal-tab {
      flex: 1; display: flex; align-items: center; justify-content: center; gap: 6px;
      padding: 8px 12px; border-radius: 6px; border: none; cursor: pointer;
      font-family: inherit; font-size: 0.8rem; font-weight: 500;
      color: var(--text-secondary); background: transparent;
      transition: all 0.15s;
    }
    .modal-tab:hover { color: var(--text-primary); }
    .modal-tab.active { background: var(--bg-surface); color: var(--text-primary); box-shadow: var(--shadow-sm); }

    /* Password eye */
    .input-wrap { position: relative; }
    .input-wrap .form-control { padding-inline-end: 42px; }
    .pwd-eye { position: absolute; inset-inline-end: 10px; top: 50%; transform: translateY(-50%); background: none; border: none; cursor: pointer; color: var(--text-muted); padding: 4px; display: flex; align-items: center; }
    .pwd-eye:hover { color: var(--text-primary); }
    .pwd-eye svg { width: 16px; height: 16px; display: block; }
  `]
})
export class AdminComponent implements OnInit {
  private readonly http = inject(HttpClient);
  readonly ts           = inject(TranslationService);

  stats: AdminStats | null = null;
  users: AdminUser[] = [];
  loadingStats = true;
  loadingUsers = false;
  search = '';
  private searchTimer: any;

  // Modal state
  showModal    = false;
  editingUser: AdminUser | null = null;
  activeTab    = 'info';
  saving       = false;
  modalError   = '';
  modalSuccess = '';

  // Info fields
  editFullName = '';
  editEmail    = '';
  editRole     = 'user';

  // Password fields
  newPassword     = '';
  confirmPassword = '';
  showPwd         = false;

  ngOnInit(): void { this.loadStats(); this.loadUsers(); }

  loadStats(): void {
    this.http.get<any>(`${environment.apiUrl}/admin/stats`).subscribe({
      next: res => { this.stats = res.data; this.loadingStats = false; },
      error: ()  => { this.loadingStats = false; }
    });
  }

  loadUsers(search?: string): void {
    this.loadingUsers = true;
    const url = search
      ? `${environment.apiUrl}/admin/users?search=${encodeURIComponent(search)}`
      : `${environment.apiUrl}/admin/users`;
    this.http.get<any>(url).subscribe({
      next: res => { this.users = res.data ?? []; this.loadingUsers = false; },
      error: ()  => { this.loadingUsers = false; }
    });
  }

  onSearch(): void {
    clearTimeout(this.searchTimer);
    this.searchTimer = setTimeout(() => this.loadUsers(this.search), 400);
  }

  // ── Open edit modal ──────────────────────────────────────────────────────────
  openEdit(user: AdminUser): void {
    this.editingUser    = user;
    this.editFullName   = user.fullName;
    this.editEmail      = user.email;
    this.editRole       = user.role;
    this.newPassword    = '';
    this.confirmPassword= '';
    this.showPwd        = false;
    this.activeTab      = 'info';
    this.modalError     = '';
    this.modalSuccess   = '';
    this.showModal      = true;
  }

  closeModal(): void {
    this.showModal   = false;
    this.editingUser = null;
  }

  // ── Save info (name + email + role) ─────────────────────────────────────────
  saveInfo(): void {
    if (!this.editingUser) return;
    this.saving = true; this.modalError = ''; this.modalSuccess = '';

    this.http.put<any>(
      `${environment.apiUrl}/admin/users/${this.editingUser.id}`,
      {
        fullName: this.editFullName,
        email:    this.editEmail,
        role:     this.editRole,
      }
    ).subscribe({
      next: () => {
        this.saving = false;
        this.modalSuccess = 'User updated successfully.';
        // Update local list
        const u = this.users.find(u => u.id === this.editingUser!.id);
        if (u) { u.fullName = this.editFullName; u.email = this.editEmail; u.role = this.editRole; }
        setTimeout(() => this.closeModal(), 1200);
      },
      error: err => {
        this.saving = false;
        this.modalError = err?.error?.errors?.[0] ?? 'Update failed.';
      }
    });
  }

  // ── Reset password (no current password needed) ──────────────────────────────
  savePassword(): void {
    if (!this.editingUser || this.newPassword !== this.confirmPassword) return;
    this.saving = true; this.modalError = ''; this.modalSuccess = '';

    this.http.put<any>(
      `${environment.apiUrl}/admin/users/${this.editingUser.id}`,
      { newPassword: this.newPassword }
    ).subscribe({
      next: () => {
        this.saving = false;
        this.modalSuccess = 'Password reset successfully.';
        this.newPassword = ''; this.confirmPassword = '';
        setTimeout(() => this.closeModal(), 1200);
      },
      error: err => {
        this.saving = false;
        this.modalError = err?.error?.errors?.[0] ?? 'Reset failed.';
      }
    });
  }

  // ── Delete ───────────────────────────────────────────────────────────────────
  deleteUser(user: AdminUser): void {
    if (!confirm(`Delete "${user.fullName}" and ALL their data?\nThis cannot be undone.`)) return;
    this.http.delete<any>(`${environment.apiUrl}/admin/users/${user.id}`).subscribe({
      next: () => { this.users = this.users.filter(u => u.id !== user.id); this.loadStats(); }
    });
  }

  initials(name: string): string {
    return name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
  }
}