import { Component, Input, Output, EventEmitter, computed, inject, HostListener } from '@angular/core';
import { RouterLink, RouterLinkActive, Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { TranslationService } from '../../../core/services/translation.service';
import { TranslatePipe } from '../../../core/pipes/translate.pipe';

interface NavItem {
  path: string;
  labelKey: string;
  icon: string;
  color: string;
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, TranslatePipe],
  template: `
    <aside class="sidebar" [class.open]="isOpen">
      <!-- Logo -->
      <div class="sidebar-logo">
        <div class="logo-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M12 2L2 7l10 5 10-5-10-5z"/>
            <path d="M2 17l10 5 10-5"/>
            <path d="M2 12l10 5 10-5"/>
          </svg>
        </div>
        <span class="logo-text">Learning<br><strong>Journey</strong></span>

        <!-- Close button — mobile only -->
        <button class="close-btn" (click)="closeRequest.emit()">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18"/>
            <line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>

      <!-- User info -->
      <div class="sidebar-user">
        <div class="user-avatar">
          @if (profileImage()) {
            <img [src]="profileImage()" alt=""
              style="width:100%;height:100%;object-fit:cover;border-radius:50%">
          } @else {
            {{ initials() }}
          }
        </div>
        <div class="user-info">
          <div class="user-name">{{ auth.userName() }}</div>
          <div class="user-role">
            @if (isAdmin()) {
              <span class="admin-badge">Admin</span>
            } @else {
              {{ 'common.personal' | t }}
            }
          </div>
        </div>
      </div>

      <div class="sidebar-divider"></div>

      <!-- Nav items -->
      <nav class="sidebar-nav">
        @for (item of navItems; track item.path) {
          <a class="nav-item"
            [routerLink]="item.path"
            routerLinkActive="active"
            [routerLinkActiveOptions]="{ exact: false }"
            (click)="onNavClick()">
            <span class="nav-icon" [style.color]="item.color" [innerHTML]="item.icon"></span>
            <span class="nav-label">{{ item.labelKey | t }}</span>
          </a>
        }

        @if (isAdmin()) {
          <div class="nav-separator"></div>
          <a class="nav-item nav-admin"
            routerLink="/admin"
            routerLinkActive="active"
            [routerLinkActiveOptions]="{ exact: false }"
            (click)="onNavClick()">
            <span class="nav-icon" style="color:#EF4444" [innerHTML]="adminIcon"></span>
            <span class="nav-label">{{ 'nav.admin' | t }}</span>
          </a>
        }
      </nav>

      <!-- Logout -->
      <div class="sidebar-footer">
        <button class="nav-item logout-btn" (click)="auth.logout()">
          <span class="nav-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
              <polyline points="16 17 21 12 16 7"/>
              <line x1="21" y1="12" x2="9" y2="12"/>
            </svg>
          </span>
          <span class="nav-label">{{ 'nav.logout' | t }}</span>
        </button>
      </div>
    </aside>
  `,
  styles: [`
    .sidebar {
      position: fixed; top: 0; bottom: 0; inset-inline-start: 0;
      width: var(--sidebar-w); background: var(--bg-surface);
      border-inline-end: 1px solid var(--border);
      display: flex; flex-direction: column;
      padding: 0; z-index: 100; overflow-y: auto;
      transition: transform 0.28s cubic-bezier(0.4, 0, 0.2, 1);
    }

    /* ── Close button — hidden on desktop ── */
    .close-btn {
      display: none;
      margin-inline-start: auto;
      background: none; border: none; cursor: pointer;
      color: var(--text-muted); padding: 4px;
      border-radius: var(--radius-sm);
      transition: background 0.15s;
    }
    .close-btn:hover { background: var(--bg-hover); color: var(--text-primary); }
    .close-btn svg { width: 18px; height: 18px; display: block; }

    /* ── Mobile ── */
    @media (max-width: 768px) {
      .sidebar {
        transform: translateX(-100%);
        width: min(280px, 85vw);
        box-shadow: none;
      }
      [dir="rtl"] .sidebar {
        transform: translateX(100%);
      }
      .sidebar.open {
        transform: translateX(0) !important;
        box-shadow: 4px 0 24px rgba(0,0,0,0.4);
      }
      [dir="rtl"] .sidebar.open {
        box-shadow: -4px 0 24px rgba(0,0,0,0.4);
      }
      .close-btn { display: flex; align-items: center; justify-content: center; }
    }

    /* ── Logo ── */
    .sidebar-logo {
      display: flex; align-items: center; gap: 12px;
      padding: 20px 18px 16px; border-bottom: 1px solid var(--border);
      flex-shrink: 0;
    }
    .logo-icon {
      width: 36px; height: 36px; background: var(--accent-light);
      border: 1px solid var(--accent-glow); border-radius: 10px;
      display: flex; align-items: center; justify-content: center;
      color: var(--accent); flex-shrink: 0;
    }
    .logo-icon svg { width: 18px; height: 18px; }
    .logo-text { font-size: 0.8rem; color: var(--text-secondary); line-height: 1.3; }
    .logo-text strong { color: var(--text-primary); font-weight: 700; font-size: 0.9rem; }

    /* ── User ── */
    .sidebar-user { display: flex; align-items: center; gap: 10px; padding: 14px 18px; flex-shrink: 0; }
    .user-avatar {
      width: 34px; height: 34px; border-radius: 50%; flex-shrink: 0;
      background: var(--accent-light); border: 1.5px solid var(--accent);
      color: var(--accent); font-size: 0.75rem; font-weight: 700;
      display: flex; align-items: center; justify-content: center; overflow: hidden;
    }
    .user-name {
      font-size: 0.85rem; font-weight: 600; color: var(--text-primary);
      white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 140px;
    }
    .user-role { font-size: 0.72rem; color: var(--text-muted); }
    .admin-badge {
      background: var(--red-light); color: var(--red);
      padding: 1px 7px; border-radius: 99px;
      font-size: 0.68rem; font-weight: 600;
    }

    /* ── Nav ── */
    .sidebar-divider { height: 1px; background: var(--border); margin: 0 18px 8px; flex-shrink: 0; }
    .sidebar-nav { flex: 1; padding: 0 10px; display: flex; flex-direction: column; gap: 2px; overflow-y: auto; }
    .nav-separator { height: 1px; background: var(--border); margin: 6px 0; }

    .nav-item {
      display: flex; align-items: center; gap: 11px; padding: 9px 10px;
      border-radius: 8px; color: var(--text-secondary); font-size: 0.875rem;
      font-weight: 500; cursor: pointer; border: none; background: transparent;
      text-decoration: none; width: 100%; transition: all 0.15s ease; font-family: inherit;
      flex-shrink: 0;
    }
    .nav-item:hover { background: var(--bg-hover); color: var(--text-primary); }
    .nav-item.active { background: var(--accent-light); color: var(--text-primary); }
    .nav-item.active .nav-icon { opacity: 1; }
    .nav-admin:hover { background: var(--red-light); }
    .nav-admin.active { background: var(--red-light); }

    .nav-icon {
      width: 20px; height: 20px; flex-shrink: 0; opacity: 0.7;
      display: flex; align-items: center; justify-content: center;
    }

    /* ── Footer ── */
    .sidebar-footer { padding: 8px 10px 16px; border-top: 1px solid var(--border); flex-shrink: 0; }
    .logout-btn { color: var(--text-muted); }
    .logout-btn:hover { color: var(--red); background: var(--red-light); }
  `]
})
export class SidebarComponent {
  @Input()  isOpen = false;
  @Output() closeRequest = new EventEmitter<void>();

  readonly auth = inject(AuthService);
  readonly ts   = inject(TranslationService);

  initials = computed(() =>
    this.auth.userName().split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase()
  );

  isAdmin      = computed(() => this.auth.currentUser()?.role === 'admin');
  profileImage = computed(() => this.auth.currentUser()?.profileImageUrl ?? null);

  adminIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>';

  /** Close sidebar on mobile when navigating */
  onNavClick(): void {
    if (window.innerWidth <= 768) this.closeRequest.emit();
  }

  navItems: NavItem[] = [
    {
      path: '/dashboard', labelKey: 'nav.dashboard', color: '#6C63FF',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>'
    },
    {
      path: '/planner', labelKey: 'nav.planner', color: '#3B82F6',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>'
    },
    {
      path: '/calendar', labelKey: 'nav.calendar', color: '#14B8A6',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/><line x1="8" y1="14" x2="8" y2="14"/><line x1="12" y1="14" x2="12" y2="14"/><line x1="16" y1="14" x2="16" y2="14"/></svg>'
    },
    {
      path: '/english', labelKey: 'nav.english', color: '#22C55E',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>'
    },
    {
      path: '/quran', labelKey: 'nav.quran', color: '#F59E0B',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>'
    },
    {
      path: '/technical', labelKey: 'nav.technical', color: '#A855F7',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>'
    },
    {
      path: '/weekly-review', labelKey: 'nav.weeklyReview', color: '#14B8A6',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>'
    },
    {
      path: '/profile', labelKey: 'nav.profile', color: '#EC4899',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>'
    },
  ];
}
