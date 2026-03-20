import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DashboardService } from '../../core/services/dashboard.service';
import { PlannerService } from '../../core/services/planner.service';
import { StatCardComponent } from '../../shared/components/stat-card/stat-card.component';
import { DashboardSummary } from '../../core/models/api.model';
import { TranslatePipe } from '../../core/pipes/translate.pipe';
import { TranslationService } from '../../core/services/translation.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, StatCardComponent, TranslatePipe, FormsModule],
  template: `
    @if (loading) {
      <div class="loading-overlay"><div class="spinner"></div></div>
    }

    @if (!loading && summary) {
      <!-- Top stat cards -->
      <div class="grid-4 mb-24">
        <app-stat-card
          [label]="'dashboard.todayProgress' | t"
          [value]="summary.todayCompletionPercentage + '%'"
          [sub]="summary.todayCompletedTasks + ' ' + ('common.of' | t) + ' ' + summary.todayTotalTasks + ' ' + ('dashboard.tasksDone' | t)"
          [icon]="icons.progress"
          color="var(--accent)"
          [showProgress]="true"
          [progressValue]="summary.todayCompletionPercentage" />

        <app-stat-card
          [label]="'dashboard.englishStreak' | t"
          [value]="summary.englishStreak"
          [sub]="'dashboard.consecutiveDays' | t"
          [icon]="icons.english"
          color="var(--green)" />

        <app-stat-card
          [label]="'dashboard.quranStreak' | t"
          [value]="summary.quranStreak"
          [sub]="'dashboard.consecutiveDays' | t"
          [icon]="icons.quran"
          color="var(--amber)" />

        <app-stat-card
          [label]="'dashboard.technicalStreak' | t"
          [value]="summary.technicalStreak"
          [sub]="'dashboard.consecutiveDays' | t"
          [icon]="icons.technical"
          color="var(--purple)" />
      </div>

      <!-- Second row -->
      <div class="grid-2-1 mb-24">

        <!-- Weekly overview -->
        <div class="card">
          <div class="card-header">
            <span class="card-title">
              <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="4" width="18" height="18" rx="2"/>
                <line x1="3" y1="10" x2="21" y2="10"/>
              </svg>
              {{ 'dashboard.thisWeek' | t }}
            </span>
            <span class="badge badge-info">
              {{ summary.weekCompletedTasks }}/{{ summary.weekTotalTasks }}
            </span>
          </div>

          <div class="week-progress">
            <div class="week-pct-label">
              <span class="text-primary font-semibold" style="font-size:1.1rem">
                {{ summary.weekCompletionPercentage | number:'1.0-0' }}%
              </span>
              <span class="text-muted text-sm">{{ 'dashboard.weeklyCompletion' | t }}</span>
            </div>
            <div class="progress-track" style="height:10px;margin:12px 0">
              <div class="progress-fill"
                [style.width.%]="summary.weekCompletionPercentage"
                [class]="weekProgressClass">
              </div>
            </div>
          </div>

          <div class="divider"></div>
          <div class="category-grid">
            @for (cat of summary.categorySummaries; track cat.category) {
              <div class="cat-row">
                <div class="cat-left">
                  <span class="badge" [class]="'badge-' + cat.category">
                    {{ ('planner.cat.' + cat.category) | t }}
                  </span>
                  <span class="text-sm text-secondary">{{ cat.completed }}/{{ cat.total }}</span>
                </div>
                <div class="cat-bar">
                  <div class="progress-track">
                    <div class="progress-fill"
                      [style.width.%]="cat.percentage"
                      [style.background]="catColor(cat.category)">
                    </div>
                  </div>
                  <span class="text-xs text-muted">{{ cat.percentage | number:'1.0-0' }}%</span>
                </div>
              </div>
            }
            @if (summary.categorySummaries.length === 0) {
              <p class="text-muted text-sm" style="padding:8px 0">
                {{ 'dashboard.noTasksYet' | t }}
              </p>
            }
          </div>
        </div>

        <!-- Focus + Recent Activity -->
        <div style="display:flex;flex-direction:column;gap:20px">

          <div class="card card-sm">
            <div class="card-header" style="margin-bottom:12px">
              <span class="card-title">
                <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <circle cx="12" cy="12" r="10"/>
                  <line x1="12" y1="8" x2="12" y2="12"/>
                  <line x1="12" y1="16" x2="12.01" y2="16"/>
                </svg>
                {{ 'dashboard.currentFocus' | t }}
              </span>
            </div>
            <div class="focus-topic">
              @if (summary.currentFocusTopic) {
                <div class="focus-name">{{ summary.currentFocusTopic }}</div>
                <a routerLink="/technical" class="btn btn-sm btn-secondary" style="margin-top:10px">
                  {{ 'dashboard.viewRoadmap' | t }}
                </a>
              } @else {
                <p class="text-muted text-sm">{{ 'dashboard.noFocus' | t }}</p>
              }
            </div>
          </div>

          <div class="card" style="flex:1">
            <div class="card-header">
              <span class="card-title">{{ 'dashboard.recentActivity' | t }}</span>
            </div>
            <div class="activity-list">
              @for (item of summary.recentActivity; track item.date + item.type) {
                <div class="activity-item">
                  <span class="activity-dot" [style.background]="activityColor(item.type)"></span>
                  <div class="activity-content">
                    <div class="activity-desc">{{ item.description }}</div>
                    <div class="activity-date text-xs text-muted">{{ item.date }}</div>
                  </div>
                </div>
              }
              @if (summary.recentActivity.length === 0) {
                <p class="text-muted text-sm">{{ 'dashboard.noActivity' | t }}</p>
              }
            </div>
          </div>
        </div>
      </div>

      <!-- Quick links -->
      <div class="card">
        <div class="card-header">
          <span class="card-title">{{ 'dashboard.quickActions' | t }}</span>
        </div>
        <div class="quick-links">
          <a routerLink="/planner" class="quick-link">
            <span class="ql-icon" style="background:var(--blue-light);color:var(--blue)">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="4" width="18" height="18" rx="2"/>
                <line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/>
                <line x1="3" y1="10" x2="21" y2="10"/>
              </svg>
            </span>
            <span>{{ 'dashboard.logTodayTasks' | t }}</span>
          </a>
          <a routerLink="/english" class="quick-link">
            <span class="ql-icon" style="background:var(--green-light);color:var(--green)">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
              </svg>
            </span>
            <span>{{ 'dashboard.englishEntry' | t }}</span>
          </a>
          <a routerLink="/quran" class="quick-link">
            <span class="ql-icon" style="background:var(--amber-light);color:var(--amber)">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>
                <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
              </svg>
            </span>
            <span>{{ 'dashboard.quranSession' | t }}</span>
          </a>
          <a routerLink="/weekly-review" class="quick-link">
            <span class="ql-icon" style="background:var(--teal-light);color:var(--teal)">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14 2 14 8 20 8"/>
              </svg>
            </span>
            <span>{{ 'dashboard.weeklyReview' | t }}</span>
          </a>
        </div>
      </div>

      <!-- Quick Add Task -->
      <div class="card mt-24">
        <div class="card-header">
          <span class="card-title">
            <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="12" y1="5" x2="12" y2="19"/>
              <line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
            Quick Add Task — Today
          </span>
        </div>
        <div class="quick-add-row">
          <input
            class="form-control"
            [(ngModel)]="quickAddTitle"
            placeholder="Type a task and press Enter…"
            (keydown.enter)="onQuickAdd()">
          <select class="form-control quick-add-cat" [(ngModel)]="quickAddCategory">
            <option value="routine">Routine</option>
            <option value="english">English</option>
            <option value="quran">Quran</option>
            <option value="technical">Technical</option>
          </select>
          <button class="btn btn-primary" (click)="onQuickAdd()" [disabled]="!quickAddTitle.trim()">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
              style="width:15px;height:15px">
              <line x1="12" y1="5" x2="12" y2="19"/>
              <line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
            Add
          </button>
        </div>
        @if (quickAddSuccess) {
          <div class="alert alert-success mt-8" style="margin-bottom:0">
            ✓ "{{ quickAddSuccess }}" added to today's planner!
          </div>
        }
      </div>
    }
  `,
  styles: [`
    .week-pct-label { display:flex; align-items:baseline; gap:8px; }
    .category-grid { display:flex; flex-direction:column; gap:10px; }
    .cat-row { display:flex; flex-direction:column; gap:5px; }
    .cat-left { display:flex; align-items:center; gap:8px; }
    .cat-bar { display:flex; align-items:center; gap:8px; }
    .cat-bar .progress-track { flex:1; }
    .focus-topic { padding:4px 0; }
    .focus-name {
      font-size:1rem; font-weight:600; color:var(--text-primary);
      padding:10px 14px; background:var(--accent-light);
      border:1px solid var(--accent-glow); border-radius:8px;
    }
    .activity-list { display:flex; flex-direction:column; gap:12px; }
    .activity-item { display:flex; align-items:flex-start; gap:10px; }
    .activity-dot { width:8px; height:8px; border-radius:50%; flex-shrink:0; margin-top:5px; }
    .activity-content { flex:1; }
    .activity-desc { font-size:0.85rem; color:var(--text-primary); }
    .activity-date { margin-top:2px; }
    .quick-links { display:grid; grid-template-columns:repeat(4,1fr); gap:14px; }
    .quick-link {
      display:flex; flex-direction:column; align-items:center; gap:10px;
      padding:18px 12px; background:var(--bg-elevated);
      border:1px solid var(--border); border-radius:var(--radius-md);
      color:var(--text-secondary); font-size:0.8rem; font-weight:500;
      text-decoration:none; text-align:center; transition:all 0.15s;
    }
    .quick-link:hover { border-color:var(--accent); color:var(--text-primary); background:var(--bg-hover); }
    .ql-icon { width:42px; height:42px; border-radius:10px; display:flex; align-items:center; justify-content:center; }
    .ql-icon svg { width:20px; height:20px; }
    .quick-add-row { display:flex; gap:10px; align-items:center; }
    .quick-add-row .form-control { flex:1; }
    .quick-add-cat { width:130px !important; flex:none !important; }
    @media(max-width:900px) { .quick-links { grid-template-columns:repeat(2,1fr); } }
  `]
})
export class DashboardComponent implements OnInit {
  private readonly dashboardService = inject(DashboardService);
  private plannerService = inject(PlannerService);
  readonly ts = inject(TranslationService);

  summary: DashboardSummary | null = null;
  loading = true;

  quickAddTitle = '';
  quickAddCategory = 'routine';
  quickAddSuccess = '';

  icons = {
    progress: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
    english:  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`,
    quran:    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>`,
    technical:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>`,
  };

  ngOnInit(): void {
    this.dashboardService.getSummary().subscribe({
      next: res => { this.summary = res.data; this.loading = false; },
      error: ()  => { this.loading = false; }
    });
  }

  onQuickAdd(): void {
    const title = this.quickAddTitle.trim();
    if (!title) return;

    this.plannerService.quickAdd(title, this.quickAddCategory).subscribe({
      next: () => {
        this.quickAddSuccess = title;
        this.quickAddTitle = '';
        setTimeout(() => this.quickAddSuccess = '', 3000);

        this.dashboardService.getSummary().subscribe({
          next: res => { this.summary = res.data; }
        });
      },
      error: err => { console.error('Quick add failed', err); }
    });
  }

  get weekProgressClass(): string {
    const p = this.summary?.weekCompletionPercentage ?? 0;
    if (p >= 75) return 'green';
    if (p >= 40) return '';
    return 'red';
  }

  catColor(cat: string): string {
    const map: Record<string, string> = {
      routine: 'var(--blue)', english: 'var(--green)',
      quran: 'var(--amber)', technical: 'var(--purple)'
    };
    return map[cat] ?? 'var(--accent)';
  }

  activityColor(type: string): string {
    const map: Record<string, string> = {
      english: 'var(--green)', quran: 'var(--amber)',
      technical: 'var(--purple)', task: 'var(--blue)'
    };
    return map[type] ?? 'var(--accent)';
  }
}