import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { EnglishService } from '../../core/services/english.service';
import { EnglishEntry } from '../../core/models/api.model';
import { TranslatePipe } from '../../core/pipes/translate.pipe';
import { TranslationService } from '../../core/services/translation.service';

@Component({
  selector: 'app-english',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TranslatePipe],
  template: `
    <div class="page-header">
      <h2>{{ 'english.title' | t }}</h2>
      <p>{{ 'english.subtitle' | t }}</p>
    </div>

    <div class="grid-2-1">
      <!-- Left: Today's entry form -->
      <div class="card">
        <div class="card-header">
          <span class="card-title">
            <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
            </svg>
            {{ (editId ? 'english.editEntry' : 'english.todayEntry') | t }}
          </span>
          <input type="date" class="form-control" style="width:auto"
            [value]="selectedDate" (change)="onDateChange($event)">
        </div>

        @if (loadingEntry) { <div class="loading-overlay"><div class="spinner"></div></div> }

        @if (!loadingEntry) {
          @if (successMsg) { <div class="alert alert-success">{{ successMsg }}</div> }
          @if (errorMsg)   { <div class="alert alert-error">{{ errorMsg }}</div> }

          <form [formGroup]="form" (ngSubmit)="onSubmit()">
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">{{ 'english.listeningMinutes' | t }}</label>
                <input class="form-control" type="number" min="0" max="1440"
                  formControlName="listeningMinutes" placeholder="0">
              </div>
              <div class="form-group">
                <label class="form-label">{{ 'english.technicalTopic' | t }}</label>
                <input class="form-control" formControlName="technicalTopic"
                  [placeholder]="'english.topicPlaceholder' | t">
              </div>
            </div>

            <!-- Transport listening toggle -->
            <div class="form-group">
              <label class="toggle-row">
                <span class="form-label" style="margin:0">
                  {{ 'english.transportListening' | t }}
                </span>
                <div class="toggle" [class.on]="form.value.didTransportListening"
                  (click)="toggleField('didTransportListening')">
                  <div class="toggle-thumb"></div>
                </div>
              </label>
            </div>

            <!-- New words -->
            <div class="form-group">
              <label class="form-label">{{ 'english.newWords' | t }}</label>
              <div class="word-input-row">
                <input class="form-control" #wordInput
                  [placeholder]="'english.wordPlaceholder' | t"
                  (keydown.enter)="addWord(wordInput); $event.preventDefault()">
                <button type="button" class="btn btn-secondary btn-sm"
                  (click)="addWord(wordInput)">
                  {{ 'english.addWord' | t }}
                </button>
              </div>
              @if (newWords.length > 0) {
                <div class="word-chips">
                  @for (word of newWords; track word) {
                    <span class="word-chip">
                      {{ word }}
                      <button type="button" (click)="removeWord(word)">×</button>
                    </span>
                  }
                </div>
              }
            </div>

            <div class="form-group">
              <label class="form-label">{{ 'english.speakingNotes' | t }}</label>
              <textarea class="form-control" formControlName="speakingNotes"
                [placeholder]="'english.speakingPlaceholder' | t" rows="3"></textarea>
            </div>

            <div class="form-group">
              <label class="form-label">{{ 'english.dailyNotes' | t }}</label>
              <textarea class="form-control" formControlName="dailyNotes"
                [placeholder]="'english.dailyPlaceholder' | t" rows="3"></textarea>
            </div>

            <div class="form-actions">
              @if (editId) {
                <button type="button" class="btn btn-danger btn-sm" (click)="deleteEntry()">
                  {{ 'english.deleteEntry' | t }}
                </button>
              }
              <button type="submit" class="btn btn-primary" [disabled]="saving">
                {{ saving
                    ? ('common.saving' | t)
                    : (editId ? ('english.updateEntry' | t) : ('english.saveEntry' | t)) }}
              </button>
            </div>
          </form>
        }
      </div>

      <!-- Right: Recent history -->
      <div class="card">
        <div class="card-header">
          <span class="card-title">{{ 'english.recentEntries' | t }}</span>
          <span class="badge badge-neutral">{{ 'english.last30' | t }}</span>
        </div>
        @if (loadingHistory) { <div class="loading-overlay"><div class="spinner"></div></div> }
        <div class="history-list">
          @for (entry of recentEntries; track entry.id) {
            <div class="history-item" [class.selected]="entry.date === selectedDate"
              (click)="selectEntry(entry)">
              <div class="history-date">{{ formatDate(entry.date) }}</div>
              <div class="history-stats">
                <span class="badge badge-info">{{ entry.listeningMinutes }}m</span>
                @if (entry.newWords.length > 0) {
                  <span class="badge badge-success">
                    {{ entry.newWords.length }} {{ 'english.words' | t }}
                  </span>
                }
                @if (entry.didTransportListening) {
                  <span class="badge badge-neutral">{{ 'english.commute' | t }}</span>
                }
              </div>
              @if (entry.technicalTopic) {
                <div class="history-topic text-xs text-muted">{{ entry.technicalTopic }}</div>
              }
            </div>
          }
          @if (recentEntries.length === 0 && !loadingHistory) {
            <div class="empty-state" style="padding:24px">
              <p>{{ 'english.noEntries' | t }}</p>
            </div>
          }
        </div>
      </div>
    </div>
  `,
  styles: [`
    .toggle-row {
      display:flex; align-items:center; justify-content:space-between; cursor:pointer;
    }
    .toggle {
      width:42px; height:22px; border-radius:11px;
      background:var(--bg-elevated); border:1px solid var(--border);
      position:relative; transition:all 0.2s; flex-shrink:0; cursor:pointer;
    }
    .toggle.on { background:var(--green); border-color:var(--green); }
    .toggle-thumb {
      position:absolute; top:2px; inset-inline-start:2px;
      width:16px; height:16px; border-radius:50%;
      background:#fff; transition:inset-inline-start 0.2s;
    }
    .toggle.on .toggle-thumb { inset-inline-start:22px; }
    .word-input-row { display:flex; gap:8px; }
    .word-input-row .form-control { flex:1; }
    .word-chips { display:flex; flex-wrap:wrap; gap:6px; margin-top:8px; }
    .word-chip {
      display:inline-flex; align-items:center; gap:5px;
      padding:3px 10px; background:var(--accent-light);
      border:1px solid var(--accent-glow); border-radius:99px;
      font-size:0.8rem; color:var(--accent);
    }
    .word-chip button {
      background:none; border:none; cursor:pointer;
      color:var(--accent); font-size:1rem; line-height:1; padding:0;
    }
    .form-actions { display:flex; justify-content:flex-end; gap:10px; margin-top:8px; }
    .history-list { display:flex; flex-direction:column; gap:8px; max-height:520px; overflow-y:auto; }
    .history-item {
      padding:12px; border:1px solid var(--border);
      border-radius:8px; cursor:pointer; transition:all 0.15s;
    }
    .history-item:hover { border-color:var(--accent); background:var(--bg-hover); }
    .history-item.selected { border-color:var(--accent); background:var(--accent-light); }
    .history-date { font-size:0.85rem; font-weight:600; color:var(--text-primary); margin-bottom:6px; }
    .history-stats { display:flex; flex-wrap:wrap; gap:5px; margin-bottom:4px; }
    .history-topic { margin-top:4px; }
  `]
})
export class EnglishComponent implements OnInit {
  private readonly englishService = inject(EnglishService);
  private readonly fb             = inject(FormBuilder);
  readonly ts                     = inject(TranslationService);

  form!: FormGroup;
  newWords: string[] = [];
  selectedDate  = new Date().toISOString().split('T')[0];
  editId: string | null = null;
  loadingEntry = false; loadingHistory = false;
  saving = false;
  successMsg = ''; errorMsg = '';
  recentEntries: EnglishEntry[] = [];

  ngOnInit(): void { this.initForm(); this.loadDate(); this.loadHistory(); }

  initForm(entry?: EnglishEntry): void {
    this.newWords = entry?.newWords ? [...entry.newWords] : [];
    this.form = this.fb.group({
      listeningMinutes:      [entry?.listeningMinutes      ?? 0,    [Validators.min(0), Validators.max(1440)]],
      technicalTopic:        [entry?.technicalTopic        ?? ''],
      speakingNotes:         [entry?.speakingNotes         ?? ''],
      dailyNotes:            [entry?.dailyNotes            ?? ''],
      didTransportListening: [entry?.didTransportListening ?? false],
    });
  }

  loadDate(): void {
    this.loadingEntry = true; this.successMsg = ''; this.errorMsg = '';
    this.englishService.getByDate(this.selectedDate).subscribe({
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
    this.englishService.getRecent(30).subscribe({
      next: res => { this.recentEntries = res.data ?? []; this.loadingHistory = false; },
      error: ()  => { this.loadingHistory = false; }
    });
  }

  onDateChange(e: Event): void {
    this.selectedDate = (e.target as HTMLInputElement).value;
    this.loadDate();
  }

  toggleField(field: string): void {
    this.form.patchValue({ [field]: !this.form.value[field] });
  }

  addWord(input: HTMLInputElement): void {
    const w = input.value.trim();
    if (w && !this.newWords.includes(w)) { this.newWords.push(w); input.value = ''; }
  }

  removeWord(word: string): void {
    this.newWords = this.newWords.filter(w => w !== word);
  }

  onSubmit(): void {
    this.saving = true; this.successMsg = ''; this.errorMsg = '';
    const payload = { ...this.form.value, newWords: this.newWords, date: this.selectedDate };

    const req = this.editId
      ? this.englishService.update(this.editId, payload)
      : this.englishService.create(payload);

    req.subscribe({
      next: res => {
        this.saving = false;
        this.editId = res.data.id;
        this.successMsg = this.ts.t(this.editId ? 'english.updateEntry' : 'english.saveEntry');
        this.loadHistory();
      },
      error: err => {
        this.saving = false;
        this.errorMsg = err?.error?.errors?.[0] ?? 'Save failed.';
      }
    });
  }

  deleteEntry(): void {
    if (!this.editId || !confirm(this.ts.t('english.deleteEntry') + '?')) return;
    this.englishService.delete(this.editId).subscribe({
      next: () => {
        this.editId = null;
        this.initForm();
        this.successMsg = this.ts.t('english.deleteEntry');
        this.loadHistory();
      }
    });
  }

  selectEntry(entry: EnglishEntry): void {
    this.selectedDate = entry.date;
    this.loadDate();
  }

  formatDate(d: string): string {
    const locale = this.ts.lang() === 'ar' ? 'ar-EG' : 'en-US';
    return new Date(d + 'T00:00:00').toLocaleDateString(locale,
      { weekday: 'short', month: 'short', day: 'numeric' });
  }
}
