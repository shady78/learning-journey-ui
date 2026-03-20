import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { QuranService } from '../../core/services/quran.service';
import { QuranEntry } from '../../core/models/api.model';
import { TranslatePipe } from '../../core/pipes/translate.pipe';
import { TranslationService } from '../../core/services/translation.service';

@Component({
  selector: 'app-quran',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TranslatePipe],
  template: `
    <div class="page-header">
      <h2>{{ 'quran.title' | t }}</h2>
      <p>{{ 'quran.subtitle' | t }}</p>
    </div>

    <div class="grid-2-1">
      <!-- Form -->
      <div class="card">
        <div class="card-header">
          <span class="card-title">
            <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>
              <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
            </svg>
            {{ (editId ? 'quran.editSession' : 'quran.todaySession') | t }}
          </span>
          <input type="date" class="form-control" style="width:auto"
            [value]="selectedDate" (change)="onDateChange($event)">
        </div>

        @if (loadingEntry) { <div class="loading-overlay"><div class="spinner"></div></div> }

        @if (!loadingEntry) {
          @if (successMsg) { <div class="alert alert-success">{{ successMsg }}</div> }
          @if (errorMsg)   { <div class="alert alert-error">{{ errorMsg }}</div> }

          <form [formGroup]="form" (ngSubmit)="onSubmit()">
            <div class="form-group">
              <label class="form-label">{{ 'quran.duration' | t }}</label>
              <input class="form-control" type="number" min="0" max="1440"
                formControlName="durationMinutes" placeholder="30">
            </div>

            <div class="memorize-section">
              <div class="memorize-label">{{ 'quran.memorizationRange' | t }}</div>
              <div class="form-row">
                <div class="form-group">
                  <label class="form-label">{{ 'quran.memorizedFrom' | t }}</label>
                  <input class="form-control" formControlName="memorizedFrom"
                    [placeholder]="'quran.fromPlaceholder' | t">
                </div>
                <div class="form-group">
                  <label class="form-label">{{ 'quran.memorizedTo' | t }}</label>
                  <input class="form-control" formControlName="memorizedTo"
                    [placeholder]="'quran.toPlaceholder' | t">
                </div>
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">{{ 'quran.revisionNotes' | t }}</label>
              <textarea class="form-control" formControlName="revisionNotes"
                [placeholder]="'quran.revisionPlaceholder' | t" rows="5"></textarea>
            </div>

            <div class="form-actions">
              @if (editId) {
                <button type="button" class="btn btn-danger btn-sm" (click)="deleteEntry()">
                  {{ 'common.delete' | t }}
                </button>
              }
              <button type="submit" class="btn btn-primary" [disabled]="saving">
                {{ saving
                    ? ('common.saving' | t)
                    : (editId ? ('quran.updateSession' | t) : ('quran.saveSession' | t)) }}
              </button>
            </div>
          </form>
        }
      </div>

      <!-- History -->
      <div class="card">
        <div class="card-header">
          <span class="card-title">{{ 'quran.recentSessions' | t }}</span>
          <span class="badge badge-neutral">{{ 'english.last30' | t }}</span>
        </div>

        @if (recentEntries.length > 0) {
          <div class="quran-stats mb-16">
            <div class="qstat">
              <div class="qstat-val">{{ totalMinutes }}</div>
              <div class="qstat-lbl">{{ 'quran.totalMinutes' | t }}</div>
            </div>
            <div class="qstat">
              <div class="qstat-val">{{ recentEntries.length }}</div>
              <div class="qstat-lbl">{{ 'quran.sessions' | t }}</div>
            </div>
            <div class="qstat">
              <div class="qstat-val">{{ avgMinutes }}</div>
              <div class="qstat-lbl">{{ 'quran.avgSession' | t }}</div>
            </div>
          </div>
        }

        <div class="history-list">
          @for (entry of recentEntries; track entry.id) {
            <div class="history-item" [class.selected]="entry.date === selectedDate"
              (click)="selectEntry(entry)">
              <div class="history-header">
                <span class="history-date">{{ formatDate(entry.date) }}</span>
                <span class="badge badge-warning">{{ entry.durationMinutes }}m</span>
              </div>
              @if (entry.memorizedFrom || entry.memorizedTo) {
                <div class="history-range text-xs" style="color:var(--amber);margin-top:4px">
                  {{ entry.memorizedFrom }} → {{ entry.memorizedTo }}
                </div>
              }
              @if (entry.revisionNotes) {
                <div class="history-note text-xs text-muted"
                  style="margin-top:4px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">
                  {{ entry.revisionNotes }}
                </div>
              }
            </div>
          }
          @if (recentEntries.length === 0 && !loadingHistory) {
            <div class="empty-state" style="padding:24px">
              <p>{{ 'quran.noSessions' | t }}</p>
            </div>
          }
        </div>
      </div>
    </div>
  `,
  styles: [`
    .memorize-section {
      background: var(--bg-elevated); border:1px solid var(--border);
      border-radius:8px; padding:14px; margin-bottom:18px;
    }
    .memorize-label {
      font-size:0.8rem; font-weight:600; color:var(--amber);
      margin-bottom:12px; text-transform:uppercase; letter-spacing:.05em;
    }
    [dir="rtl"] .memorize-label { letter-spacing:0; }
    .form-actions { display:flex; justify-content:flex-end; gap:10px; margin-top:8px; }
    .quran-stats { display:grid; grid-template-columns:repeat(3,1fr); gap:12px; }
    .qstat {
      background:var(--bg-elevated); border:1px solid var(--border);
      border-radius:8px; padding:12px; text-align:center;
    }
    .qstat-val { font-size:1.4rem; font-weight:700; color:var(--amber); }
    .qstat-lbl { font-size:0.72rem; color:var(--text-muted); margin-top:2px; }
    .history-list { display:flex; flex-direction:column; gap:8px; max-height:480px; overflow-y:auto; }
    .history-item {
      padding:12px; border:1px solid var(--border);
      border-radius:8px; cursor:pointer; transition:all 0.15s;
    }
    .history-item:hover  { border-color:var(--amber); background:var(--bg-hover); }
    .history-item.selected { border-color:var(--amber); background:var(--amber-light); }
    .history-header { display:flex; align-items:center; justify-content:space-between; }
    .history-date { font-size:0.85rem; font-weight:600; color:var(--text-primary); }
  `]
})
export class QuranComponent implements OnInit {
  private readonly quranService = inject(QuranService);
  private readonly fb           = inject(FormBuilder);
  readonly ts                   = inject(TranslationService);

  form!: FormGroup;
  selectedDate  = new Date().toISOString().split('T')[0];
  editId: string | null = null;
  loadingEntry = false; loadingHistory = false; saving = false;
  successMsg = ''; errorMsg = '';
  recentEntries: QuranEntry[] = [];

  ngOnInit(): void { this.initForm(); this.loadDate(); this.loadHistory(); }

  initForm(entry?: QuranEntry): void {
    this.form = this.fb.group({
      durationMinutes: [entry?.durationMinutes ?? 30],
      memorizedFrom:   [entry?.memorizedFrom   ?? ''],
      memorizedTo:     [entry?.memorizedTo     ?? ''],
      revisionNotes:   [entry?.revisionNotes   ?? ''],
    });
  }

  loadDate(): void {
    this.loadingEntry = true; this.successMsg = ''; this.errorMsg = '';
    this.quranService.getByDate(this.selectedDate).subscribe({
      next: res => {
        this.loadingEntry = false;
        if (res.data) { this.editId = res.data.id; this.initForm(res.data); }
        else { this.editId = null; this.initForm(); }
      },
      error: () => { this.loadingEntry = false; this.editId = null; this.initForm(); }
    });
  }

  loadHistory(): void {
    this.loadingHistory = true;
    this.quranService.getRecent(30).subscribe({
      next: res => { this.recentEntries = res.data ?? []; this.loadingHistory = false; },
      error: ()  => { this.loadingHistory = false; }
    });
  }

  get totalMinutes(): number {
    return this.recentEntries.reduce((s, e) => s + e.durationMinutes, 0);
  }
  get avgMinutes(): number {
    return this.recentEntries.length
      ? Math.round(this.totalMinutes / this.recentEntries.length)
      : 0;
  }

  onDateChange(e: Event): void {
    this.selectedDate = (e.target as HTMLInputElement).value;
    this.loadDate();
  }

  onSubmit(): void {
    this.saving = true; this.successMsg = ''; this.errorMsg = '';
    const payload = { ...this.form.value, date: this.selectedDate };

    const req = this.editId
      ? this.quranService.update(this.editId, payload)
      : this.quranService.create(payload);

    req.subscribe({
      next: res => {
        this.saving = false;
        this.editId = res.data.id;
        this.successMsg = this.ts.t('quran.saveSession');
        this.loadHistory();
      },
      error: err => {
        this.saving = false;
        this.errorMsg = err?.error?.errors?.[0] ?? 'Save failed.';
      }
    });
  }

  deleteEntry(): void {
    if (!this.editId || !confirm(this.ts.t('common.delete') + '?')) return;
    this.quranService.delete(this.editId).subscribe({
      next: () => {
        this.editId = null;
        this.initForm();
        this.successMsg = 'Entry deleted.';
        this.loadHistory();
      }
    });
  }

  selectEntry(entry: QuranEntry): void {
    this.selectedDate = entry.date;
    this.loadDate();
  }

  formatDate(d: string): string {
    const locale = this.ts.lang() === 'ar' ? 'ar-EG' : 'en-US';
    return new Date(d + 'T00:00:00').toLocaleDateString(locale,
      { weekday: 'short', month: 'short', day: 'numeric' });
  }
}
