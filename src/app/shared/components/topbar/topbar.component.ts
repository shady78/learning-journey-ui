import { Component, OnInit, Output, EventEmitter, inject } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { filter, map } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';
import { TranslationService } from '../../../core/services/translation.service';
import { TranslatePipe } from '../../../core/pipes/translate.pipe';
import { SettingsPanelComponent } from '../settings-panel/settings-panel.component';

@Component({
  selector: 'app-topbar',
  standalone: true,
  imports: [CommonModule, TranslatePipe, SettingsPanelComponent],
  template: `
    <header class="topbar">
      <div class="topbar-left">

        <!-- Hamburger — mobile only -->
        <button class="menu-toggle" (click)="menuToggle.emit()">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="3" y1="6"  x2="21" y2="6"/>
            <line x1="3" y1="12" x2="21" y2="12"/>
            <line x1="3" y1="18" x2="21" y2="18"/>
          </svg>
        </button>

        <h3 class="page-title">{{ pageTitleKey | t }}</h3>
        <span class="page-date">{{ todayLabel }}</span>
      </div>

      <div class="topbar-right">
        <div class="date-badge">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="3" y="4" width="18" height="18" rx="2"/>
            <line x1="16" y1="2" x2="16" y2="6"/>
            <line x1="8" y1="2" x2="8" y2="6"/>
            <line x1="3" y1="10" x2="21" y2="10"/>
          </svg>
          <span class="date-text">{{ dateDisplay }}</span>
        </div>

        <app-settings-panel />

        <button class="btn-icon" [title]="'nav.logout' | t" (click)="auth.logout()">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
            <polyline points="16 17 21 12 16 7"/>
            <line x1="21" y1="12" x2="9" y2="12"/>
          </svg>
        </button>
      </div>
    </header>
  `,
  styles: [`
    .topbar {
      height: var(--topbar-h);
      background: var(--bg-surface);
      border-bottom: 1px solid var(--border);
      display: flex; align-items: center; justify-content: space-between;
      padding: 0 24px; position: sticky; top: 0; z-index: 50;
      gap: 12px;
    }
    .topbar-left  { display: flex; align-items: center; gap: 10px; min-width: 0; }
    .topbar-right { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }

    .page-title {
      font-size: 1rem; font-weight: 600; color: var(--text-primary);
      white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }
    .page-date { font-size: 0.8rem; color: var(--text-muted); white-space: nowrap; }

    .date-badge {
      display: flex; align-items: center; gap: 6px; padding: 5px 12px;
      background: var(--bg-elevated); border: 1px solid var(--border);
      border-radius: 6px; font-size: 0.8rem; color: var(--text-secondary);
      white-space: nowrap;
    }
    .date-badge svg { width: 13px; height: 13px; flex-shrink: 0; }

    /* Hamburger — hidden on desktop */
    .menu-toggle {
      display: none;
      padding: 7px; background: none; border: none; cursor: pointer;
      color: var(--text-secondary); border-radius: var(--radius-sm);
      transition: all 0.15s; flex-shrink: 0;
    }
    .menu-toggle:hover { background: var(--bg-hover); color: var(--text-primary); }
    .menu-toggle svg { width: 20px; height: 20px; display: block; }

    /* Mobile */
    @media (max-width: 768px) {
      .topbar { padding: 0 14px; }
      .menu-toggle { display: flex; align-items: center; justify-content: center; }
      .page-date { display: none; }
      .date-text { display: none; }
      .date-badge { padding: 5px 8px; }
    }

    @media (max-width: 480px) {
      .date-badge { display: none; }
    }
  `]
})
export class TopbarComponent implements OnInit {
  readonly auth = inject(AuthService);
  readonly ts   = inject(TranslationService);
  private readonly router = inject(Router);

  @Output() menuToggle = new EventEmitter<void>();

  pageTitleKey = 'dashboard.title';
  todayLabel   = '';
  dateDisplay  = '';

  private readonly titleMap: Record<string, string> = {
    dashboard:       'dashboard.title',
    planner:         'planner.title',
    english:         'english.title',
    quran:           'quran.title',
    technical:       'technical.title',
    'weekly-review': 'weekly.title',
    calendar:        'calendar.title',
    profile:         'profile.title',
    admin:           'admin.title',
  };

  ngOnInit(): void {
    const locale = this.ts.lang() === 'ar' ? 'ar-EG' : 'en-US';
    const now    = new Date();
    this.todayLabel  = now.toLocaleDateString(locale, { weekday: 'long' });
    this.dateDisplay = now.toLocaleDateString(locale,
      { day: 'numeric', month: 'short', year: 'numeric' });

    this.router.events.pipe(
      filter(e => e instanceof NavigationEnd),
      map(() => this.router.url.split('/')[1])
    ).subscribe(seg => {
      this.pageTitleKey = this.titleMap[seg] ?? 'dashboard.title';
    });

    const seg = this.router.url.split('/')[1];
    this.pageTitleKey = this.titleMap[seg] ?? 'dashboard.title';
  }
}