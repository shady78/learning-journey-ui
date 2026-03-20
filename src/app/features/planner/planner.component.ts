import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators, FormsModule } from '@angular/forms';
import { PlannerService } from '../../core/services/planner.service';
import { DailyTask } from '../../core/models/api.model';
import { TranslatePipe } from '../../core/pipes/translate.pipe';
import { TranslationService } from '../../core/services/translation.service';

interface TaskTemplate {
  id: string;
  name: string;
  createdAt: string;
  items: { id: string; title: string; category: string; sortOrder: number }[];
}

@Component({
  selector: 'app-planner',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, TranslatePipe],
  template: `
    <div class="page-header">
      <h2>{{ 'planner.title' | t }}</h2>
      <p>{{ 'planner.subtitle' | t }}</p>
    </div>

    <!-- Date bar -->
    <div class="date-bar card card-sm mb-16">
      <div class="date-nav">
        <button class="btn-icon" (click)="changeDate(-1)">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="15 18 9 12 15 6"/>
          </svg>
        </button>
        <div class="date-center">
          <span class="date-label">{{ displayDate }}</span>
          <input type="date" class="date-input" [value]="selectedDate" (change)="onDateChange($event)">
        </div>
        <button class="btn-icon" (click)="changeDate(1)">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="9 18 15 12 9 6"/>
          </svg>
        </button>
      </div>
      <div class="date-stats">
        <span class="badge badge-info">{{ completedCount }}/{{ tasks.length }} {{ 'planner.done' | t }}</span>
        <span class="progress-chip">
          <div class="progress-track" style="width:80px;height:5px">
            <div class="progress-fill" [style.width.%]="completionPct"></div>
          </div>
          <span class="text-xs text-muted">{{ completionPct | number:'1.0-0' }}%</span>
        </span>
        <!-- Templates button -->
        <button class="btn btn-secondary btn-sm" (click)="showTemplatesPanel = !showTemplatesPanel">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
            style="width:14px;height:14px">
            <rect x="3" y="3" width="7" height="7"/>
            <rect x="14" y="3" width="7" height="7"/>
            <rect x="14" y="14" width="7" height="7"/>
            <rect x="3" y="14" width="7" height="7"/>
          </svg>
          Templates
        </button>
      </div>
    </div>

    <!-- ── Templates panel ── -->
    @if (showTemplatesPanel) {
      <div class="templates-panel card mb-16">
        <div class="card-header">
          <span class="card-title">Task Templates</span>
          <button class="btn-icon" (click)="showTemplatesPanel = false">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="18" y1="6" x2="6" y2="18"/>
              <line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>

        @if (templateSuccess) { <div class="alert alert-success">{{ templateSuccess }}</div> }

        <!-- Apply existing template -->
        @if (templates.length > 0) {
          <div class="template-list">
            @for (tmpl of templates; track tmpl.id) {
              <div class="template-item">
                <div class="template-info">
                  <span class="template-name">{{ tmpl.name }}</span>
                  <span class="text-xs text-muted">{{ tmpl.items.length }} tasks</span>
                </div>
                <div class="template-actions">
                  <button class="btn btn-primary btn-sm" (click)="applyTemplate(tmpl)">
                    Apply to {{ displayDate }}
                  </button>
                  <button class="btn-icon" (click)="deleteTemplate(tmpl.id)" title="Delete template">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <polyline points="3 6 5 6 21 6"/>
                      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
                    </svg>
                  </button>
                </div>
              </div>
            }
          </div>
          <div class="divider"></div>
        }

        @if (templates.length === 0) {
          <p class="text-muted text-sm" style="margin-bottom:12px">
            No templates yet. Add tasks and save the day as a template!
          </p>
        }

        <!-- Save current day as template -->
        @if (tasks.length > 0) {
          <div class="save-template-row">
            <input class="form-control" [(ngModel)]="newTemplateName"
              placeholder="Template name e.g. My Daily Routine">
            <button class="btn btn-secondary btn-sm"
              [disabled]="!newTemplateName.trim()"
              (click)="saveDayAsTemplate()">
              Save Today as Template
            </button>
          </div>
        }
      </div>
    }

    @if (loading) { <div class="loading-overlay"><div class="spinner"></div></div> }

    @if (!loading) {
      @for (cat of categories; track cat) {
        @if (tasksByCategory(cat).length > 0) {
          <div class="cat-section mb-16">
            <div class="cat-section-header">
              <span class="badge" [class]="'badge-' + cat">
                {{ ('planner.cat.' + cat) | t }}
              </span>
              <span class="text-xs text-muted">
                {{ tasksByCategory(cat, true).length }}/{{ tasksByCategory(cat).length }}
              </span>
            </div>
            <div class="task-list">
              @for (task of tasksByCategory(cat); track task.id) {
                <div class="task-item" [class.completed]="task.isCompleted">
                  <label class="checkbox-wrap" (click)="toggleTask(task)">
                    <input type="checkbox" [checked]="task.isCompleted"
                      (click)="$event.stopPropagation()">
                    <span class="checkbox-box"></span>
                    <span class="task-title">{{ task.title }}</span>
                  </label>
                  <!-- Recurring badge -->
                  @if (task.recurrenceType && task.recurrenceType !== 'none') {
                    <span class="recurrence-badge">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                        style="width:10px;height:10px">
                        <polyline points="17 1 21 5 17 9"/>
                        <path d="M3 11V9a4 4 0 0 1 4-4h14"/>
                        <polyline points="7 23 3 19 7 15"/>
                        <path d="M21 13v2a4 4 0 0 1-4 4H3"/>
                      </svg>
                      {{ task.recurrenceType }}
                    </span>
                  }
                  @if (task.notes) {
                    <span class="task-note">{{ task.notes }}</span>
                  }
                  <div class="task-actions">
                    <button class="btn-icon" [title]="'common.edit' | t" (click)="openEdit(task)">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                      </svg>
                    </button>
                    <button class="btn-icon" [title]="'common.delete' | t" (click)="deleteTask(task.id)">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polyline points="3 6 5 6 21 6"/>
                        <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
                        <path d="M10 11v6"/><path d="M14 11v6"/>
                      </svg>
                    </button>
                  </div>
                </div>
              }
            </div>
          </div>
        }
      }

      @if (tasks.length === 0) {
        <div class="empty-state">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <rect x="3" y="4" width="18" height="18" rx="2"/>
            <line x1="3" y1="10" x2="21" y2="10"/>
          </svg>
          <p>{{ 'planner.noTasks' | t }}</p>
        </div>
      }

      <button class="btn btn-primary mt-16" (click)="openAdd()">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
          style="width:16px;height:16px">
          <line x1="12" y1="5" x2="12" y2="19"/>
          <line x1="5" y1="12" x2="19" y2="12"/>
        </svg>
        {{ 'planner.addTask' | t }}
      </button>
    }

    <!-- ── Add/Edit Modal ── -->
    @if (showModal) {
      <div class="modal-backdrop" (click)="closeModal()">
        <div class="modal" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <span class="modal-title">
              {{ (editId ? 'planner.editTask' : 'planner.newTask') | t }}
            </span>
            <button class="btn-icon" (click)="closeModal()">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="18" y1="6" x2="6" y2="18"/>
                <line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>

          @if (modalError) { <div class="alert alert-error">{{ modalError }}</div> }

          <form [formGroup]="taskForm" (ngSubmit)="saveTask()">
            <div class="form-group">
              <label class="form-label">{{ 'planner.taskTitle' | t }}</label>
              <input class="form-control" formControlName="title"
                placeholder="e.g. English listening 30 min">
              @if (tf['title'].invalid && tf['title'].touched) {
                <div class="form-error">Title is required.</div>
              }
            </div>

            <div class="form-row">
              <div class="form-group">
                <label class="form-label">{{ 'planner.category' | t }}</label>
                <select class="form-control" formControlName="category">
                  <option value="routine">{{ 'planner.cat.routine' | t }}</option>
                  <option value="english">{{ 'planner.cat.english' | t }}</option>
                  <option value="quran">{{ 'planner.cat.quran' | t }}</option>
                  <option value="technical">{{ 'planner.cat.technical' | t }}</option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">{{ 'planner.date' | t }}</label>
                <input class="form-control" type="date" formControlName="date">
              </div>
            </div>

            <!-- Recurrence section (only on create) -->
            @if (!editId) {
              <div class="recurrence-section">
                <div class="recurrence-header">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                    style="width:14px;height:14px;color:var(--accent)">
                    <polyline points="17 1 21 5 17 9"/>
                    <path d="M3 11V9a4 4 0 0 1 4-4h14"/>
                    <polyline points="7 23 3 19 7 15"/>
                    <path d="M21 13v2a4 4 0 0 1-4 4H3"/>
                  </svg>
                  Recurrence
                </div>

                <div class="recurrence-types">
                  @for (rt of recurrenceTypes; track rt.value) {
                    <label class="recurrence-radio">
                      <input type="radio" formControlName="recurrenceType" [value]="rt.value">
                      <span>{{ rt.label }}</span>
                    </label>
                  }
                </div>

                <!-- Day picker for weekly -->
                @if (taskForm.value.recurrenceType === 'weekly') {
                  <div class="day-picker">
                    @for (day of weekDays; track day.bit) {
                      <label class="day-btn"
                        [class.active]="isDaySelected(day.bit)"
                        (click)="toggleDay(day.bit)">
                        {{ day.label }}
                      </label>
                    }
                  </div>
                }
              </div>
            }

            <div class="form-group">
              <label class="form-label">{{ 'planner.notes' | t }}</label>
              <input class="form-control" formControlName="notes" placeholder="Optional note…">
            </div>

            <div class="modal-footer">
              <button type="button" class="btn btn-secondary" (click)="closeModal()">
                {{ 'planner.cancel' | t }}
              </button>
              <button type="submit" class="btn btn-primary" [disabled]="saving">
                {{ saving
                    ? ('planner.saving' | t)
                    : (editId ? ('planner.update' | t) : ('planner.addTask' | t)) }}
              </button>
            </div>
          </form>
        </div>
      </div>
    }
  `,
  styles: [`
    .date-bar { display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:12px; }
    .date-nav { display:flex; align-items:center; gap:12px; }
    .date-center { display:flex; flex-direction:column; align-items:center; gap:2px; position:relative; cursor:pointer; }
    .date-label { font-size:0.95rem; font-weight:600; color:var(--text-primary); }
    .date-center:hover .date-label { color:var(--accent); }
    .date-input { opacity:0; position:absolute; pointer-events:none; }
    .date-stats { display:flex; align-items:center; gap:10px; flex-wrap:wrap; }
    .progress-chip { display:flex; align-items:center; gap:6px; }

    /* Templates panel */
    .template-list { display:flex; flex-direction:column; gap:8px; margin-bottom:14px; }
    .template-item {
      display:flex; align-items:center; justify-content:space-between; gap:12px;
      padding:10px 14px; background:var(--bg-elevated);
      border:1px solid var(--border); border-radius:8px;
    }
    .template-info { display:flex; align-items:baseline; gap:8px; }
    .template-name { font-size:0.9rem; font-weight:600; color:var(--text-primary); }
    .template-actions { display:flex; align-items:center; gap:6px; }
    .save-template-row { display:flex; gap:8px; align-items:center; }
    .save-template-row .form-control { flex:1; }

    /* Task items */
    .cat-section-header { display:flex; align-items:center; gap:8px; margin-bottom:8px; }
    .task-list { display:flex; flex-direction:column; gap:2px; }
    .task-item {
      display:flex; align-items:center; gap:10px;
      padding:11px 14px; background:var(--bg-card);
      border:1px solid var(--border); border-radius:8px; transition:all 0.15s;
    }
    .task-item:hover { border-color:var(--border-focus); background:var(--bg-hover); }
    .task-item.completed { opacity:0.55; }
    .task-item .checkbox-wrap { flex:1; margin:0; }
    .task-title { font-size:0.9rem; color:var(--text-primary); }
    .task-item.completed .task-title { text-decoration:line-through; color:var(--text-muted); }
    .task-note { font-size:0.75rem; color:var(--text-muted); margin-inline-start:auto; max-width:200px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .task-actions { display:flex; gap:2px; opacity:0; transition:opacity 0.15s; }
    .task-item:hover .task-actions { opacity:1; }

    /* Recurrence badge */
    .recurrence-badge {
      display:inline-flex; align-items:center; gap:4px;
      padding:2px 8px; border-radius:99px;
      background:var(--accent-light); color:var(--accent);
      font-size:0.7rem; font-weight:500; white-space:nowrap;
    }

    /* Recurrence picker in modal */
    .recurrence-section {
      background:var(--bg-elevated); border:1px solid var(--border);
      border-radius:8px; padding:14px; margin-bottom:18px;
    }
    .recurrence-header {
      display:flex; align-items:center; gap:6px;
      font-size:0.8rem; font-weight:600; color:var(--text-secondary);
      margin-bottom:12px; text-transform:uppercase; letter-spacing:.05em;
    }
    .recurrence-types { display:flex; gap:8px; flex-wrap:wrap; margin-bottom:10px; }
    .recurrence-radio {
      display:flex; align-items:center; gap:6px;
      padding:6px 12px; border-radius:6px;
      background:var(--bg-surface); border:1px solid var(--border);
      cursor:pointer; font-size:0.85rem; color:var(--text-secondary);
    }
    .recurrence-radio:has(input:checked) {
      border-color:var(--accent); background:var(--accent-light); color:var(--text-primary);
    }
    .recurrence-radio input { display:none; }

    /* Day picker */
    .day-picker { display:flex; gap:6px; flex-wrap:wrap; }
    .day-btn {
      width:36px; height:36px; border-radius:50%; display:flex;
      align-items:center; justify-content:center; cursor:pointer;
      font-size:0.78rem; font-weight:600;
      background:var(--bg-surface); border:1.5px solid var(--border);
      color:var(--text-muted); transition:all 0.15s;
    }
    .day-btn.active { background:var(--accent); border-color:var(--accent); color:#fff; }
  `]
})
export class PlannerComponent implements OnInit {
  private readonly plannerService = inject(PlannerService);
  private readonly fb             = inject(FormBuilder);
  readonly ts                     = inject(TranslationService);

  tasks: DailyTask[] = [];
  templates: TaskTemplate[] = [];
  loading = false; saving = false;
  showModal = false; editId: string | null = null;
  showTemplatesPanel = false;
  modalError = '';
  taskForm!: FormGroup;
  selectedDate = new Date().toISOString().split('T')[0];
  categories = ['routine', 'english', 'quran', 'technical'];

  // Template state
  newTemplateName = '';
  templateSuccess = '';

  // Recurrence
  selectedDaysBitmask = 0;

  recurrenceTypes = [
    { value: 'none',   label: 'One-time' },
    { value: 'daily',  label: 'Every day' },
    { value: 'weekly', label: 'Weekly' },
  ];

  weekDays = [
    { label: 'Su', bit: 1 },
    { label: 'Mo', bit: 2 },
    { label: 'Tu', bit: 4 },
    { label: 'We', bit: 8 },
    { label: 'Th', bit: 16 },
    { label: 'Fr', bit: 32 },
    { label: 'Sa', bit: 64 },
  ];

  ngOnInit(): void { this.loadTasks(); this.loadTemplates(); }

  get displayDate(): string {
    const d     = new Date(this.selectedDate + 'T00:00:00');
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const diff  = Math.round((d.getTime() - today.getTime()) / 86400000);
    const lang  = this.ts.lang();
    if (diff === 0)  return this.ts.t('planner.today');
    if (diff === -1) return this.ts.t('planner.yesterday');
    if (diff === 1)  return this.ts.t('planner.tomorrow');
    return d.toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-US',
      { weekday: 'long', month: 'short', day: 'numeric' });
  }

  get completedCount(): number { return this.tasks.filter(t => t.isCompleted).length; }
  get completionPct():  number {
    return this.tasks.length ? (this.completedCount / this.tasks.length) * 100 : 0;
  }
  get tf() { return this.taskForm.controls; }

  tasksByCategory(cat: string, completedOnly = false): DailyTask[] {
    return this.tasks.filter(t => t.category === cat && (!completedOnly || t.isCompleted));
  }

  loadTasks(): void {
    this.loading = true;
    this.plannerService.getByDate(this.selectedDate).subscribe({
      next: res => { this.tasks = res.data ?? []; this.loading = false; },
      error: ()  => { this.loading = false; }
    });
  }

  loadTemplates(): void {
    this.plannerService.getTemplates().subscribe({
      next: (res: any) => { this.templates = res.data ?? []; }
    });
  }

  changeDate(days: number): void {
    const d = new Date(this.selectedDate + 'T00:00:00');
    d.setDate(d.getDate() + days);
    this.selectedDate = d.toISOString().split('T')[0];
    this.loadTasks();
  }

  onDateChange(event: Event): void {
    this.selectedDate = (event.target as HTMLInputElement).value;
    this.loadTasks();
  }

  toggleTask(task: DailyTask): void {
    this.plannerService.toggleComplete(task).subscribe({
      next: res => {
        const idx = this.tasks.findIndex(t => t.id === task.id);
        if (idx !== -1) this.tasks[idx] = res.data;
      }
    });
  }

  // ── Recurrence helpers ─────────────────────────────────────────────────────

  isDaySelected(bit: number): boolean { return (this.selectedDaysBitmask & bit) !== 0; }

  toggleDay(bit: number): void {
    this.selectedDaysBitmask ^= bit;
  }

  // ── Modal ──────────────────────────────────────────────────────────────────

  openAdd(): void {
    this.editId = null;
    this.selectedDaysBitmask = 0;
    this.taskForm = this.fb.group({
      title:          ['', Validators.required],
      category:       ['routine'],
      notes:          [''],
      date:           [this.selectedDate],
      recurrenceType: ['none'],
    });
    this.modalError = '';
    this.showModal = true;
  }

  openEdit(task: DailyTask): void {
    this.editId = task.id;
    this.taskForm = this.fb.group({
      title:          [task.title, Validators.required],
      category:       [task.category],
      notes:          [task.notes ?? ''],
      date:           [task.date],
      recurrenceType: ['none'],
    });
    this.modalError = '';
    this.showModal = true;
  }

  saveTask(): void {
    if (this.taskForm.invalid) { this.taskForm.markAllAsTouched(); return; }
    this.saving = true; this.modalError = '';
    const val = this.taskForm.value;

    if (this.editId) {
      this.plannerService.update(this.editId,
        { title: val.title, category: val.category, notes: val.notes }
      ).subscribe({
        next: res => {
          const idx = this.tasks.findIndex(t => t.id === this.editId);
          if (idx !== -1) this.tasks[idx] = res.data;
          this.closeModal(); this.saving = false;
        },
        error: err => { this.modalError = err?.error?.errors?.[0] ?? 'Update failed.'; this.saving = false; }
      });
    } else {
      this.plannerService.create({
        title: val.title, category: val.category,
        notes: val.notes, date: val.date,
        recurrenceType: val.recurrenceType,
        recurrenceDays: val.recurrenceType === 'weekly' ? this.selectedDaysBitmask : undefined,
      }).subscribe({
        next: res => {
          if (res.data.date === this.selectedDate) this.tasks.push(res.data);
          this.closeModal(); this.saving = false;
        },
        error: err => { this.modalError = err?.error?.errors?.[0] ?? 'Create failed.'; this.saving = false; }
      });
    }
  }

  deleteTask(id: string): void {
    if (!confirm(this.ts.t('planner.confirmDelete'))) return;
    this.plannerService.delete(id).subscribe({
      next: () => { this.tasks = this.tasks.filter(t => t.id !== id); }
    });
  }

  closeModal(): void { this.showModal = false; this.editId = null; }

  // ── Templates ──────────────────────────────────────────────────────────────

  applyTemplate(tmpl: TaskTemplate): void {
    this.plannerService.applyTemplate(tmpl.id, this.selectedDate).subscribe({
      next: (res: any) => {
        this.tasks.push(...(res.data ?? []));
        this.templateSuccess = `${res.data?.length ?? 0} tasks applied from "${tmpl.name}"`;
        setTimeout(() => this.templateSuccess = '', 3000);
      }
    });
  }

  deleteTemplate(id: string): void {
    if (!confirm('Delete this template?')) return;
    this.plannerService.deleteTemplate(id).subscribe({
      next: () => { this.templates = this.templates.filter(t => t.id !== id); }
    });
  }

  saveDayAsTemplate(): void {
    if (!this.newTemplateName.trim()) return;
    this.plannerService.saveDayAsTemplate(this.selectedDate, this.newTemplateName).subscribe({
      next: (res: any) => {
        this.templates.push(res.data);
        this.templateSuccess = `Template "${res.data.name}" saved!`;
        this.newTemplateName = '';
        setTimeout(() => this.templateSuccess = '', 3000);
      }
    });
  }
}
