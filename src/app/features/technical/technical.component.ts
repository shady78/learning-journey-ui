import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { TechnicalService } from '../../core/services/technical.service';
import { TechnicalTopic } from '../../core/models/api.model';
import { TranslatePipe } from '../../core/pipes/translate.pipe';
import { TranslationService } from '../../core/services/translation.service';

@Component({
  selector: 'app-technical',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TranslatePipe],
  template: `
    <div class="page-header">
      <div class="flex items-center justify-between">
        <div>
          <h2>{{ 'technical.title' | t }}</h2>
          <p>{{ 'technical.subtitle' | t }}</p>
        </div>
        <button class="btn btn-primary" (click)="openAdd()">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
            style="width:15px;height:15px">
            <line x1="12" y1="5" x2="12" y2="19"/>
            <line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          {{ 'technical.addTopic' | t }}
        </button>
      </div>
    </div>

    <!-- Summary bar -->
    @if (topics.length > 0) {
      <div class="summary-bar card card-sm mb-24">
        <div class="summary-item">
          <span class="summary-val">{{ completedCount }}</span>
          <span class="summary-lbl">{{ 'technical.completed' | t }}</span>
        </div>
        <div class="summary-divider"></div>
        <div class="summary-item">
          <span class="summary-val">{{ inProgressCount }}</span>
          <span class="summary-lbl">{{ 'technical.inProgress' | t }}</span>
        </div>
        <div class="summary-divider"></div>
        <div class="summary-item">
          <span class="summary-val">{{ overallProgress | number:'1.0-0' }}%</span>
          <span class="summary-lbl">{{ 'technical.overall' | t }}</span>
        </div>
        <div class="summary-progress">
          <div class="progress-track" style="height:8px">
            <div class="progress-fill" [style.width.%]="overallProgress"></div>
          </div>
        </div>
      </div>
    }

    @if (loading) { <div class="loading-overlay"><div class="spinner"></div></div> }

    @if (!loading) {
      <!-- In progress -->
      @if (inProgressTopics.length > 0) {
        <h4 class="section-label">{{ 'technical.inProgress' | t }}</h4>
        <div class="topic-grid mb-24">
          @for (t of inProgressTopics; track t.id) {
            <div class="topic-card" (click)="openDetail(t)">
              <div class="topic-card-header">
                <span class="topic-title">{{ t.title }}</span>
                <div class="topic-card-actions">
                  <span class="badge" [class]="levelBadge(t.level)">
                    {{ levelLabel(t.level) | t }}
                  </span>
                  <!-- Edit button — stops propagation so card click doesn't fire -->
                  <button class="btn-icon topic-edit-btn"
                    (click)="$event.stopPropagation(); openEdit(t)"
                    [title]="'common.edit' | t">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                    </svg>
                  </button>
                </div>
              </div>
              <div class="topic-progress">
                <div class="progress-track">
                  <div class="progress-fill"
                    [style.width.%]="t.progressPercentage"
                    [style.background]="progressColor(t.progressPercentage)">
                  </div>
                </div>
                <span class="topic-pct">{{ t.progressPercentage }}%</span>
              </div>
              @if (t.currentResource) {
                <div class="topic-resource">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                    style="width:12px;height:12px">
                    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>
                    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
                  </svg>
                  {{ t.currentResource }}
                </div>
              }
              <!-- Detail hint -->
              <div class="topic-detail-hint">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                  style="width:11px;height:11px">
                  <polyline points="9 18 15 12 9 6"/>
                </svg>
                View chapters & notes
              </div>
            </div>
          }
        </div>
      }

      <!-- Not started -->
      @if (notStartedTopics.length > 0) {
        <h4 class="section-label">{{ 'technical.notStarted' | t }}</h4>
        <div class="topic-grid mb-24">
          @for (t of notStartedTopics; track t.id) {
            <div class="topic-card dim" (click)="openDetail(t)">
              <div class="topic-card-header">
                <span class="topic-title">{{ t.title }}</span>
                <div class="topic-card-actions">
                  <span class="badge" [class]="levelBadge(t.level)">
                    {{ levelLabel(t.level) | t }}
                  </span>
                  <button class="btn-icon topic-edit-btn"
                    (click)="$event.stopPropagation(); openEdit(t)"
                    [title]="'common.edit' | t">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                    </svg>
                  </button>
                </div>
              </div>
              <div class="topic-progress">
                <div class="progress-track">
                  <div class="progress-fill" style="width:0%"></div>
                </div>
                <span class="topic-pct text-muted">0%</span>
              </div>
              <div class="topic-detail-hint">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                  style="width:11px;height:11px">
                  <polyline points="9 18 15 12 9 6"/>
                </svg>
                Add chapters & resources
              </div>
            </div>
          }
        </div>
      }

      <!-- Completed -->
      @if (completedTopics.length > 0) {
        <h4 class="section-label">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
            style="width:14px;height:14px;color:var(--green)">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
          {{ 'technical.completed' | t }}
        </h4>
        <div class="topic-grid">
          @for (t of completedTopics; track t.id) {
            <div class="topic-card completed" (click)="openDetail(t)">
              <div class="topic-card-header">
                <span class="topic-title">{{ t.title }}</span>
                <div class="topic-card-actions">
                  <span class="badge badge-success">✓</span>
                  <button class="btn-icon topic-edit-btn"
                    (click)="$event.stopPropagation(); openEdit(t)"
                    [title]="'common.edit' | t">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                    </svg>
                  </button>
                </div>
              </div>
              <div class="progress-track">
                <div class="progress-fill green" style="width:100%"></div>
              </div>
            </div>
          }
        </div>
      }

      @if (topics.length === 0) {
        <div class="empty-state">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <polyline points="16 18 22 12 16 6"/>
            <polyline points="8 6 2 12 8 18"/>
          </svg>
          <p>{{ 'technical.noTopics' | t }}</p>
        </div>
      }
    }

    <!-- Modal — Edit/Add (quick metadata only) -->
    @if (showModal) {
      <div class="modal-backdrop" (click)="closeModal()">
        <div class="modal" style="max-width:560px" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <span class="modal-title">
              {{ (editId ? 'technical.editTopic' : 'technical.newTopic') | t }}
            </span>
            <button class="btn-icon" (click)="closeModal()">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="18" y1="6" x2="6" y2="18"/>
                <line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>

          @if (modalError) { <div class="alert alert-error">{{ modalError }}</div> }

          <!-- Hint to use detail page for chapters -->
          @if (editId) {
            <div class="alert" style="background:var(--accent-light);border-color:var(--accent-glow);color:var(--accent);font-size:0.82rem;margin-bottom:16px">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                style="width:14px;height:14px;flex-shrink:0">
                <circle cx="12" cy="12" r="10"/>
                <line x1="12" y1="8" x2="12" y2="12"/>
                <line x1="12" y1="16" x2="12.01" y2="16"/>
              </svg>
              To manage chapters, notes and resources — click the card to open the detail page.
            </div>
          }

          <form [formGroup]="topicForm" (ngSubmit)="saveTopic()">
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">{{ 'technical.topicTitle' | t }}</label>
                <input class="form-control" formControlName="title"
                  placeholder="e.g. Domain Driven Design">
              </div>
              <div class="form-group">
                <label class="form-label">{{ 'technical.level' | t }}</label>
                <select class="form-control" formControlName="level">
                  <option value="beginner">{{ 'technical.beginner' | t }}</option>
                  <option value="intermediate">{{ 'technical.intermediate' | t }}</option>
                  <option value="advanced">{{ 'technical.advanced' | t }}</option>
                </select>
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">
                {{ 'technical.progress' | t }}: {{ tf['progressPercentage'].value }}%
              </label>
              <input type="range" min="0" max="100" class="range-input"
                formControlName="progressPercentage">
            </div>

            <div class="form-group">
              <label class="form-label">{{ 'technical.currentResource' | t }}</label>
              <input class="form-control" formControlName="currentResource"
                [placeholder]="'technical.resourcePh' | t">
            </div>

            <div class="form-group">
              <label class="form-label">{{ 'technical.notes' | t }}</label>
              <textarea class="form-control" formControlName="notes"
                [placeholder]="'technical.notesPh' | t" rows="3"></textarea>
            </div>

            <div class="form-group">
              <label class="checkbox-wrap">
                <input type="checkbox" formControlName="isCompleted">
                <span class="checkbox-box"></span>
                <span style="font-size:0.875rem;color:var(--text-primary)">
                  {{ 'technical.markCompleted' | t }}
                </span>
              </label>
            </div>

            <div class="modal-footer">
              @if (editId) {
                <button type="button" class="btn btn-danger btn-sm" (click)="deleteTopic()">
                  {{ 'common.delete' | t }}
                </button>
                <button type="button" class="btn btn-secondary btn-sm" (click)="openDetailFromModal()">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                    style="width:13px;height:13px">
                    <polyline points="9 18 15 12 9 6"/>
                  </svg>
                  Open Detail
                </button>
              }
              <button type="button" class="btn btn-secondary" (click)="closeModal()">
                {{ 'common.cancel' | t }}
              </button>
              <button type="submit" class="btn btn-primary" [disabled]="saving">
                {{ saving
                    ? ('common.saving' | t)
                    : (editId ? ('common.update' | t) : ('technical.addTopic' | t)) }}
              </button>
            </div>
          </form>
        </div>
      </div>
    }
  `,
  styles: [`
    .summary-bar { display:flex; align-items:center; gap:24px; flex-wrap:wrap; }
    .summary-item { text-align:center; }
    .summary-val { display:block; font-size:1.5rem; font-weight:700; color:var(--text-primary); }
    .summary-lbl { font-size:0.72rem; text-transform:uppercase; letter-spacing:.05em; color:var(--text-muted); }
    [dir="rtl"] .summary-lbl { letter-spacing:0; }
    .summary-divider { width:1px; height:40px; background:var(--border); }
    .summary-progress { flex:1; min-width:120px; }

    .section-label {
      display:flex; align-items:center; gap:6px;
      font-size:0.8rem; font-weight:600; text-transform:uppercase;
      letter-spacing:.06em; color:var(--text-muted); margin-bottom:12px;
    }
    [dir="rtl"] .section-label { letter-spacing:0; }

    .topic-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(240px,1fr)); gap:14px; }

    .topic-card {
      background:var(--bg-card); border:1px solid var(--border);
      border-radius:var(--radius-md); padding:16px; cursor:pointer;
      transition:all 0.15s; display:flex; flex-direction:column; gap:10px;
    }
    .topic-card:hover { border-color:var(--accent); transform:translateY(-1px); box-shadow:var(--shadow-sm); }
    .topic-card.completed { opacity:.7; }
    .topic-card.dim { opacity:.6; }

    .topic-card-header { display:flex; align-items:flex-start; justify-content:space-between; gap:8px; }
    .topic-card-actions { display:flex; align-items:center; gap:4px; flex-shrink:0; }
    .topic-title { font-size:0.9rem; font-weight:600; color:var(--text-primary); line-height:1.3; }

    /* Edit button — hidden by default, show on card hover */
    .topic-edit-btn { opacity:0; transition:opacity 0.15s; padding:3px; }
    .topic-card:hover .topic-edit-btn { opacity:1; }

    .topic-progress { display:flex; align-items:center; gap:8px; }
    .topic-progress .progress-track { flex:1; }
    .topic-pct { font-size:0.75rem; color:var(--text-muted); min-width:30px; text-align:end; }

    .topic-resource {
      display:flex; align-items:center; gap:5px;
      font-size:0.75rem; color:var(--text-muted);
      white-space:nowrap; overflow:hidden; text-overflow:ellipsis;
    }

    /* Detail hint at bottom of card */
    .topic-detail-hint {
      display:flex; align-items:center; gap:4px;
      font-size:0.72rem; color:var(--text-muted);
      opacity:0; transition:opacity 0.15s;
    }
    .topic-card:hover .topic-detail-hint { opacity:1; }

    .range-input { width:100%; accent-color:var(--accent); cursor:pointer; }
  `]
})
export class TechnicalComponent implements OnInit {
  private readonly technicalService = inject(TechnicalService);
  private readonly fb               = inject(FormBuilder);
  private readonly router           = inject(Router);
  readonly ts                       = inject(TranslationService);

  topics: TechnicalTopic[] = [];
  loading = false; saving = false;
  showModal = false; editId: string | null = null;
  topicForm!: FormGroup; modalError = '';

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading = true;
    this.technicalService.getAll().subscribe({
      next: res => { this.topics = res.data ?? []; this.loading = false; },
      error: ()  => { this.loading = false; }
    });
  }

  get completedTopics():  TechnicalTopic[] { return this.topics.filter(t => t.isCompleted); }
  get inProgressTopics(): TechnicalTopic[] { return this.topics.filter(t => !t.isCompleted && t.progressPercentage > 0); }
  get notStartedTopics(): TechnicalTopic[] { return this.topics.filter(t => !t.isCompleted && t.progressPercentage === 0); }
  get completedCount():   number           { return this.completedTopics.length; }
  get inProgressCount():  number           { return this.inProgressTopics.length; }
  get overallProgress():  number {
    if (!this.topics.length) return 0;
    return this.topics.reduce((s, t) => s + (t.isCompleted ? 100 : t.progressPercentage), 0) / this.topics.length;
  }

  get tf() { return this.topicForm.controls; }

  // ── Navigation ────────────────────────────────────────────────────────────

  openDetail(t: TechnicalTopic): void {
    this.router.navigate(['/technical', t.id]);
  }

  openDetailFromModal(): void {
    if (!this.editId) return;
    this.closeModal();
    this.router.navigate(['/technical', this.editId]);
  }

  // ── Modal ─────────────────────────────────────────────────────────────────

  levelBadge(level: string): string {
    return ({ beginner: 'badge-info', intermediate: 'badge-warning', advanced: 'badge-danger' }[level] ?? 'badge-neutral');
  }

  levelLabel(level: string): string {
    return ({ beginner: 'technical.beginner', intermediate: 'technical.intermediate', advanced: 'technical.advanced' }[level] ?? level);
  }

  progressColor(p: number): string {
    if (p >= 75) return 'var(--green)';
    if (p >= 40) return 'var(--accent)';
    return 'var(--amber)';
  }

  openAdd(): void {
    this.editId = null;
    this.topicForm = this.fb.group({
      title:              ['', Validators.required],
      level:              ['beginner'],
      progressPercentage: [0],
      currentResource:    [''],
      notes:              [''],
      isCompleted:        [false]
    });
    this.modalError = '';
    this.showModal = true;
  }

  openEdit(t: TechnicalTopic): void {
    this.editId = t.id;
    this.topicForm = this.fb.group({
      title:              [t.title, Validators.required],
      level:              [t.level],
      progressPercentage: [t.progressPercentage],
      currentResource:    [t.currentResource ?? ''],
      notes:              [t.notes ?? ''],
      isCompleted:        [t.isCompleted]
    });
    this.modalError = '';
    this.showModal = true;
  }

  saveTopic(): void {
    if (this.topicForm.invalid) { this.topicForm.markAllAsTouched(); return; }
    this.saving = true; this.modalError = '';
    const val = this.topicForm.value;

    const req = this.editId
      ? this.technicalService.update(this.editId, val)
      : this.technicalService.create(val);

    req.subscribe({
      next: res => {
        this.saving = false;
        if (this.editId) {
          const i = this.topics.findIndex(t => t.id === this.editId);
          if (i !== -1) this.topics[i] = res.data;
        } else {
          this.topics.push(res.data);
        }
        this.closeModal();
      },
      error: err => {
        this.saving = false;
        this.modalError = err?.error?.errors?.[0] ?? 'Save failed.';
      }
    });
  }

  deleteTopic(): void {
    if (!this.editId || !confirm(this.ts.t('common.delete') + '?')) return;
    this.technicalService.delete(this.editId).subscribe({
      next: () => { this.topics = this.topics.filter(t => t.id !== this.editId); this.closeModal(); }
    });
  }

  closeModal(): void { this.showModal = false; this.editId = null; }
}
