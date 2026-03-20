import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { WeeklyReviewService } from '../../core/services/weekly-review.service';
import { WeeklyReview } from '../../core/models/api.model';
import { TranslatePipe } from '../../core/pipes/translate.pipe';
import { TranslationService } from '../../core/services/translation.service';
import { AiSummaryComponent } from '../ai-summary/ai-summary.component';


@Component({
  selector: 'app-weekly-review',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TranslatePipe,AiSummaryComponent],
  template: `
    <div class="page-header">
      <h2>{{ 'weekly.title' | t }}</h2>
      <p>{{ 'weekly.subtitle' | t }}</p>
    </div>

    <app-ai-summary [weekStart]="currentWeekStart" class="mb-24"></app-ai-summary>

    <div class="grid-2-1">
      <!-- Review form -->
      <div class="card">
        <div class="card-header">
          <span class="card-title">
            <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14 2 14 8 20 8"/>
            </svg>
            {{ (editId ? 'weekly.editReview' : 'weekly.thisWeek') | t }}
          </span>
          <span class="badge badge-neutral">{{ weekLabel }}</span>
        </div>

        @if (loadingEntry) { <div class="loading-overlay"><div class="spinner"></div></div> }

        @if (!loadingEntry) {
          @if (successMsg) { <div class="alert alert-success">{{ successMsg }}</div> }
          @if (errorMsg)   { <div class="alert alert-error">{{ errorMsg }}</div> }

          <form [formGroup]="form" (ngSubmit)="onSubmit()">
            <div class="form-row mb-16">
              <div class="form-group">
                <label class="form-label">{{ 'weekly.weekStart' | t }}</label>
                <input class="form-control" type="date" formControlName="weekStartDate">
              </div>
              <div class="form-group">
                <label class="form-label">{{ 'weekly.weekEnd' | t }}</label>
                <input class="form-control" type="date" formControlName="weekEndDate">
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">
                {{ 'weekly.completion' | t }} — {{ form.value.completionPercentage }}%
              </label>
              <input type="range" min="0" max="100" class="range-input"
                formControlName="completionPercentage">
              <div class="range-labels">
                <span class="text-xs text-muted">0%</span>
                <div class="progress-track" style="flex:1;height:5px">
                  <div class="progress-fill"
                    [style.width.%]="form.value.completionPercentage"
                    [class]="completionClass">
                  </div>
                </div>
                <span class="text-xs text-muted">100%</span>
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">{{ 'weekly.whatCompleted' | t }}</label>
              <textarea class="form-control" formControlName="completedSummary"
                [placeholder]="'weekly.completedPh' | t" rows="4"></textarea>
            </div>

            <div class="form-group">
              <label class="form-label">{{ 'weekly.whatMissed' | t }}</label>
              <textarea class="form-control" formControlName="missedSummary"
                [placeholder]="'weekly.missedPh' | t" rows="3"></textarea>
            </div>

            <div class="form-group">
              <label class="form-label">{{ 'weekly.reflection' | t }}</label>
              <textarea class="form-control" formControlName="reflectionNotes"
                [placeholder]="'weekly.reflectionPh' | t" rows="3"></textarea>
            </div>

            <div class="form-group">
              <label class="form-label">{{ 'weekly.nextWeekFocus' | t }}</label>
              <textarea class="form-control" formControlName="nextWeekFocus"
                [placeholder]="'weekly.focusPh' | t" rows="3"></textarea>
            </div>

            <div class="form-actions">
              @if (editId) {
                <button type="button" class="btn btn-danger btn-sm" (click)="deleteReview()">
                  {{ 'common.delete' | t }}
                </button>
              }
              <button type="submit" class="btn btn-primary" [disabled]="saving">
                {{ saving
                    ? ('common.saving' | t)
                    : (editId ? ('weekly.updateReview' | t) : ('weekly.saveReview' | t)) }}
              </button>
            </div>
          </form>
        }
      </div>

      <!-- History -->
      <div class="card">
        <div class="card-header">
          <span class="card-title">{{ 'weekly.pastReviews' | t }}</span>
          <span class="badge badge-neutral">
            {{ allReviews.length }} {{ 'weekly.total' | t }}
          </span>
        </div>
        @if (loadingAll) { <div class="loading-overlay"><div class="spinner"></div></div> }
        <div class="review-list">
          @for (r of allReviews; track r.id) {
            <div class="review-item" [class.selected]="r.id === editId"
              (click)="selectReview(r)">
              <div class="review-week">{{ formatWeek(r.weekStartDate, r.weekEndDate) }}</div>
              <div class="review-stats">
                <div class="review-pct" [class]="pctClass(r.completionPercentage)">
                  {{ r.completionPercentage }}%
                </div>
                <div class="review-pct-bar">
                  <div class="progress-track" style="height:4px">
                    <div class="progress-fill"
                      [style.width.%]="r.completionPercentage"
                      [class]="pctClass(r.completionPercentage)">
                    </div>
                  </div>
                </div>
              </div>
              @if (r.nextWeekFocus) {
                <div class="review-focus text-xs text-muted">
                  → {{ r.nextWeekFocus | slice:0:80 }}{{ r.nextWeekFocus.length > 80 ? '…' : '' }}
                </div>
              }
            </div>
          }
          @if (allReviews.length === 0 && !loadingAll) {
            <div class="empty-state" style="padding:24px">
              <p>{{ 'weekly.noReviews' | t }}</p>
            </div>
          }
        </div>
      </div>
    </div>
  `,
  styles: [`
    .form-actions { display:flex; justify-content:flex-end; gap:10px; margin-top:8px; }
    .range-input { width:100%; accent-color:var(--accent); cursor:pointer; margin-bottom:6px; }
    .range-labels { display:flex; align-items:center; gap:8px; }
    .review-list { display:flex; flex-direction:column; gap:8px; max-height:600px; overflow-y:auto; }
    .review-item {
      padding:14px; border:1px solid var(--border);
      border-radius:8px; cursor:pointer; transition:all 0.15s;
    }
    .review-item:hover  { border-color:var(--teal); background:var(--bg-hover); }
    .review-item.selected { border-color:var(--teal); background:var(--teal-light); }
    .review-week { font-size:0.85rem; font-weight:600; color:var(--text-primary); margin-bottom:8px; }
    .review-stats { display:flex; align-items:center; gap:10px; margin-bottom:6px; }
    .review-pct { font-size:0.9rem; font-weight:700; min-width:40px; }
    .review-pct-bar { flex:1; }
    .review-pct.green { color:var(--green); }
    .review-pct.amber { color:var(--amber); }
    .review-pct.red   { color:var(--red); }
    .review-focus { margin-top:4px; line-height:1.4; }
    .progress-fill.green { background:var(--green); }
    .progress-fill.amber { background:var(--amber); }
    .progress-fill.red   { background:var(--red); }
  `]
})
export class WeeklyReviewComponent implements OnInit {
  private readonly reviewService = inject(WeeklyReviewService);
  private readonly fb            = inject(FormBuilder);
  readonly ts                    = inject(TranslationService);

  form!: FormGroup;
  editId: string | null = null;
  loadingEntry = false; loadingAll = false; saving = false;
  successMsg = ''; errorMsg = '';
  allReviews: WeeklyReview[] = [];
  currentWeekStart = ''; currentWeekEnd = '';

  ngOnInit(): void {
    this.setCurrentWeekDates();
    this.initForm();
    this.loadCurrentWeek();
    this.loadAll();
  }

  setCurrentWeekDates(): void {
    const today  = new Date();
    const day    = today.getDay();
    const monday = new Date(today);
    monday.setDate(today.getDate() - (day === 0 ? 6 : day - 1));
    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);
    this.currentWeekStart = monday.toISOString().split('T')[0];
    this.currentWeekEnd   = sunday.toISOString().split('T')[0];
  }

  get weekLabel(): string {
    return `${this.formatShort(this.currentWeekStart)} – ${this.formatShort(this.currentWeekEnd)}`;
  }

  initForm(review?: WeeklyReview): void {
    this.form = this.fb.group({
      weekStartDate:        [review?.weekStartDate        ?? this.currentWeekStart],
      weekEndDate:          [review?.weekEndDate          ?? this.currentWeekEnd],
      completedSummary:     [review?.completedSummary     ?? ''],
      missedSummary:        [review?.missedSummary        ?? ''],
      reflectionNotes:      [review?.reflectionNotes      ?? ''],
      nextWeekFocus:        [review?.nextWeekFocus        ?? ''],
      completionPercentage: [review?.completionPercentage ?? 0],
    });
  }

  loadCurrentWeek(): void {
    this.loadingEntry = true;
    this.reviewService.getCurrentWeek().subscribe({
      next: res => {
        this.loadingEntry = false;
        if (res.data) { this.editId = res.data.id; this.initForm(res.data); }
        else { this.editId = null; this.initForm(); }
      },
      error: () => { this.loadingEntry = false; }
    });
  }

  loadAll(): void {
    this.loadingAll = true;
    this.reviewService.getAll().subscribe({
      next: res => { this.allReviews = res.data ?? []; this.loadingAll = false; },
      error: ()  => { this.loadingAll = false; }
    });
  }

  onSubmit(): void {
    this.saving = true; this.successMsg = ''; this.errorMsg = '';
    const val = this.form.value;

    const req = this.editId
      ? this.reviewService.update(this.editId, val)
      : this.reviewService.create(val);

    req.subscribe({
      next: res => {
        this.saving = false;
        this.editId = res.data.id;
        this.successMsg = this.ts.t('weekly.saveReview');
        this.loadAll();
      },
      error: err => {
        this.saving = false;
        this.errorMsg = err?.error?.errors?.[0] ?? 'Save failed.';
      }
    });
  }

  deleteReview(): void {
    if (!this.editId || !confirm(this.ts.t('common.delete') + '?')) return;
    this.reviewService.delete(this.editId).subscribe({
      next: () => {
        this.editId = null;
        this.initForm();
        this.successMsg = this.ts.t('common.delete');
        this.loadAll();
      }
    });
  }

  selectReview(r: WeeklyReview): void {
    this.editId = r.id;
    this.initForm(r);
    this.currentWeekStart = r.weekStartDate;
    this.currentWeekEnd   = r.weekEndDate;
  }

  get completionClass(): string {
    const p = this.form.value.completionPercentage;
    if (p >= 75) return 'green';
    if (p >= 40) return '';
    return 'red';
  }

  pctClass(p: number): string {
    if (p >= 75) return 'green';
    if (p >= 40) return 'amber';
    return 'red';
  }

  formatWeek(start: string, end: string): string {
    return `${this.formatShort(start)} → ${this.formatShort(end)}`;
  }

  formatShort(d: string): string {
    const locale = this.ts.lang() === 'ar' ? 'ar-EG' : 'en-US';
    return new Date(d + 'T00:00:00').toLocaleDateString(locale,
      { month: 'short', day: 'numeric' });
  }
}