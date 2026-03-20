import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { TranslatePipe } from '../../../core/pipes/translate.pipe';
import { TranslationService } from '../../../core/services/translation.service';
import { environment } from '../../../../environments/environment';

interface Chapter     { id: string; title: string; isCompleted: boolean; sortOrder: number; }
interface SessionNote { id: string; content: string; sessionDate: string; createdAt: string; }
interface Resource    { id: string; title: string; url?: string; resourceType: string; isCompleted: boolean; }

interface TopicDetail {
  id: string; title: string; level: string;
  progressPercentage: number; isCompleted: boolean;
  notes?: string; currentResource?: string; updatedAt: string;
  chapterCompletionPct: number;
  chapters:     Chapter[];
  sessionNotes: SessionNote[];
  resources:    Resource[];
}

interface AiSuggestion {
  suggestedChapters:  string[];
  suggestedResources: { title: string; resourceType: string; why: string }[];
}

@Component({
  selector: 'app-topic-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslatePipe],
  template: `
    @if (loading) { <div class="loading-overlay"><div class="spinner"></div></div> }

    @if (!loading && topic) {
      <!-- Header -->
      <div class="page-header">
        <div style="display:flex;align-items:center;gap:12px">
          <button class="btn-icon" (click)="goBack()">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="15 18 9 12 15 6"/>
            </svg>
          </button>
          <div>
            <h2>{{ topic.title }}</h2>
            <div style="display:flex;align-items:center;gap:8px;margin-top:4px">
              <span class="badge" [class]="levelBadge(topic.level)">{{ topic.level }}</span>
              <span class="text-muted text-sm">
                {{ topic.progressPercentage }}% overall
              </span>
            </div>
          </div>
        </div>

        <!-- AI Suggest button -->
        <button class="btn btn-secondary btn-sm" (click)="getAiSuggestions()"
          [disabled]="loadingAi">
          @if (loadingAi) {
            <div class="spinner" style="width:14px;height:14px"></div>
          } @else {
            <span>✨</span>
          }
          {{ loadingAi ? 'Thinking…' : 'AI Suggestions' }}
        </button>
      </div>

      <!-- Progress bar -->
      <div class="card card-sm mb-24">
        <div style="display:flex;align-items:center;gap:12px">
          <div class="progress-track" style="flex:1;height:10px">
            <div class="progress-fill"
              [style.width.%]="topic.chapterCompletionPct || topic.progressPercentage"
              [style.background]="progressColor(topic.chapterCompletionPct || topic.progressPercentage)">
            </div>
          </div>
          <span class="text-sm font-semibold" style="min-width:36px">
            {{ topic.chapterCompletionPct || topic.progressPercentage | number:'1.0-0' }}%
          </span>
          @if (topic.chapters.length > 0) {
            <span class="text-xs text-muted">
              {{ completedChapters }}/{{ topic.chapters.length }} chapters
            </span>
          }
        </div>
      </div>

      <!-- AI Suggestions panel -->
      @if (aiSuggestions) {
        <div class="card mb-24 ai-suggestions-panel">
          <div class="card-header">
            <span class="card-title">✨ AI Suggestions for "{{ topic.title }}"</span>
            <button class="btn-icon" (click)="aiSuggestions = null">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>

          @if (aiSuggestions.suggestedChapters.length > 0) {
            <div class="ai-section">
              <div class="ai-section-title">📚 Suggested Chapters</div>
              <div class="ai-chips">
                @for (ch of aiSuggestions.suggestedChapters; track ch) {
                  <button class="ai-chip" (click)="addChapterFromAi(ch)">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                      style="width:12px;height:12px">
                      <line x1="12" y1="5" x2="12" y2="19"/>
                      <line x1="5" y1="12" x2="19" y2="12"/>
                    </svg>
                    {{ ch }}
                  </button>
                }
              </div>
            </div>
          }

          @if (aiSuggestions.suggestedResources.length > 0) {
            <div class="ai-section">
              <div class="ai-section-title">🔗 Suggested Resources</div>
              <div style="display:flex;flex-direction:column;gap:8px">
                @for (res of aiSuggestions.suggestedResources; track res.title) {
                  <div class="ai-resource-row">
                    <span class="res-type-badge">{{ res.resourceType }}</span>
                    <div style="flex:1">
                      <div class="text-sm font-medium">{{ res.title }}</div>
                      <div class="text-xs text-muted">{{ res.why }}</div>
                    </div>
                    <button class="btn btn-ghost btn-sm" (click)="addResourceFromAi(res)">Add</button>
                  </div>
                }
              </div>
            </div>
          }
        </div>
      }

      <div class="detail-grid">

        <!-- LEFT: Chapters -->
        <div class="detail-left">
          <div class="card">
            <div class="card-header">
              <span class="card-title">
                <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>
                  <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
                </svg>
                Chapters
              </span>
              <span class="text-xs text-muted">
                {{ completedChapters }}/{{ topic.chapters.length }}
              </span>
            </div>

            <!-- Chapter list -->
            <div class="chapter-list">
              @for (ch of topic.chapters; track ch.id) {
                <div class="chapter-item" [class.done]="ch.isCompleted">
                  <label class="checkbox-wrap ch-check" (click)="toggleChapter(ch)">
                    <input type="checkbox" [checked]="ch.isCompleted"
                      (click)="$event.stopPropagation()">
                    <span class="checkbox-box"></span>
                  </label>
                  <span class="ch-title">{{ ch.title }}</span>
                  <button class="btn-icon ch-del" (click)="deleteChapter(ch.id)" title="Remove">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                    </svg>
                  </button>
                </div>
              }
              @if (topic.chapters.length === 0) {
                <p class="text-muted text-sm" style="padding:8px 0">
                  No chapters yet. Add them manually or use AI Suggestions ✨
                </p>
              }
            </div>

            <!-- Add chapter -->
            <div class="add-row">
              <input class="form-control" [(ngModel)]="newChapterTitle"
                placeholder="Add chapter…"
                (keydown.enter)="addChapter()">
              <button class="btn btn-secondary btn-sm"
                [disabled]="!newChapterTitle.trim()"
                (click)="addChapter()">Add</button>
            </div>
          </div>

          <!-- Resources -->
          <div class="card">
            <div class="card-header">
              <span class="card-title">
                <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/>
                  <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>
                </svg>
                Resources
              </span>
            </div>

            <div class="resource-list">
              @for (res of topic.resources; track res.id) {
                <div class="resource-item" [class.done]="res.isCompleted">
                  <label class="checkbox-wrap" (click)="toggleResource(res)">
                    <input type="checkbox" [checked]="res.isCompleted"
                      (click)="$event.stopPropagation()">
                    <span class="checkbox-box"></span>
                  </label>
                  <span class="res-type-badge">{{ res.resourceType }}</span>
                  <div style="flex:1">
                    @if (res.url) {
                      <a [href]="res.url" target="_blank" class="res-title link">{{ res.title }}</a>
                    } @else {
                      <span class="res-title">{{ res.title }}</span>
                    }
                  </div>
                  <button class="btn-icon" (click)="deleteResource(res.id)">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                    </svg>
                  </button>
                </div>
              }
            </div>

            <!-- Add resource -->
            <div class="add-resource-form">
              <div class="form-row">
                <input class="form-control" [(ngModel)]="newResTitle" placeholder="Resource title">
                <select class="form-control" [(ngModel)]="newResType" style="width:110px">
                  <option value="book">📖 Book</option>
                  <option value="course">🎓 Course</option>
                  <option value="article">📄 Article</option>
                  <option value="video">▶️ Video</option>
                  <option value="docs">📋 Docs</option>
                </select>
              </div>
              <div class="form-row">
                <input class="form-control" [(ngModel)]="newResUrl" placeholder="URL (optional)">
                <button class="btn btn-secondary btn-sm"
                  [disabled]="!newResTitle.trim()" (click)="addResource()">Add</button>
              </div>
            </div>
          </div>
        </div>

        <!-- RIGHT: Session Notes -->
        <div class="detail-right">
          <div class="card" style="height:100%">
            <div class="card-header">
              <span class="card-title">
                <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                </svg>
                Session Notes
              </span>
            </div>

            <!-- Add note -->
            <div class="add-note-form">
              <textarea class="form-control" [(ngModel)]="newNoteContent"
                placeholder="What did you learn today? Key takeaways, questions, code snippets…"
                rows="4"></textarea>
              <button class="btn btn-primary btn-sm"
                [disabled]="!newNoteContent.trim()" (click)="addNote()"
                style="margin-top:8px;align-self:flex-end">
                Save Note
              </button>
            </div>

            <div class="divider"></div>

            <!-- Notes list -->
            <div class="notes-list">
              @for (note of topic.sessionNotes; track note.id) {
                <div class="note-item">
                  <div class="note-header">
                    <span class="note-date">{{ note.sessionDate | date:'EEE, MMM d' }}</span>
                    <button class="btn-icon" (click)="deleteNote(note.id)">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polyline points="3 6 5 6 21 6"/>
                        <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
                      </svg>
                    </button>
                  </div>
                  <div class="note-content">{{ note.content }}</div>
                </div>
              }
              @if (topic.sessionNotes.length === 0) {
                <p class="text-muted text-sm" style="padding:8px 0">
                  No session notes yet. Start logging what you learn!
                </p>
              }
            </div>
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    .detail-grid { display:grid; grid-template-columns:1fr 1fr; gap:20px; align-items:start; }
    @media(max-width:900px) { .detail-grid { grid-template-columns:1fr; } }
    .detail-left  { display:flex; flex-direction:column; gap:20px; }
    .detail-right { display:flex; flex-direction:column; gap:20px; }

    /* Chapters */
    .chapter-list { display:flex; flex-direction:column; gap:4px; margin-bottom:14px; }
    .chapter-item {
      display:flex; align-items:center; gap:10px;
      padding:9px 12px; border-radius:8px;
      border:1px solid var(--border); background:var(--bg-card);
      transition:all 0.15s;
    }
    .chapter-item:hover .ch-del { opacity:1; }
    .chapter-item.done { opacity:0.6; }
    .chapter-item.done .ch-title { text-decoration:line-through; color:var(--text-muted); }
    .ch-check { margin:0; }
    .ch-title { flex:1; font-size:0.875rem; color:var(--text-primary); }
    .ch-del { opacity:0; transition:opacity 0.15s; }
    .add-row { display:flex; gap:8px; }
    .add-row .form-control { flex:1; }

    /* Resources */
    .resource-list { display:flex; flex-direction:column; gap:6px; margin-bottom:14px; }
    .resource-item {
      display:flex; align-items:center; gap:8px;
      padding:8px 12px; border-radius:8px;
      border:1px solid var(--border); background:var(--bg-card);
    }
    .resource-item.done { opacity:0.55; }
    .resource-item.done .res-title { text-decoration:line-through; }
    .res-title { font-size:0.85rem; color:var(--text-primary); }
    .res-title.link { color:var(--accent); text-decoration:none; }
    .res-title.link:hover { text-decoration:underline; }
    .res-type-badge {
      padding:2px 8px; border-radius:99px; font-size:0.7rem; font-weight:600;
      background:var(--bg-elevated); color:var(--text-muted);
      white-space:nowrap; text-transform:capitalize;
    }
    .add-resource-form { display:flex; flex-direction:column; gap:8px; }

    /* Notes */
    .add-note-form { display:flex; flex-direction:column; margin-bottom:4px; }
    .notes-list { display:flex; flex-direction:column; gap:12px; max-height:500px; overflow-y:auto; }
    .note-item {
      padding:12px 14px; background:var(--bg-elevated);
      border:1px solid var(--border); border-radius:8px;
    }
    .note-header { display:flex; align-items:center; justify-content:space-between; margin-bottom:8px; }
    .note-date { font-size:0.78rem; font-weight:600; color:var(--accent); }
    .note-content { font-size:0.875rem; color:var(--text-primary); line-height:1.65; white-space:pre-wrap; }

    /* AI panel */
    .ai-suggestions-panel { border-color:var(--accent-glow); }
    .ai-section { margin-bottom:16px; }
    .ai-section-title { font-size:0.82rem; font-weight:600; color:var(--text-secondary); margin-bottom:8px; text-transform:uppercase; letter-spacing:.05em; }
    .ai-chips { display:flex; flex-wrap:wrap; gap:8px; }
    .ai-chip {
      display:inline-flex; align-items:center; gap:5px;
      padding:5px 12px; background:var(--accent-light);
      border:1px solid var(--accent-glow); border-radius:99px;
      color:var(--accent); font-size:0.82rem; cursor:pointer;
      transition:all 0.15s;
    }
    .ai-chip:hover { background:var(--accent); color:#fff; }
    .ai-resource-row {
      display:flex; align-items:center; gap:10px;
      padding:10px 12px; background:var(--bg-elevated);
      border:1px solid var(--border); border-radius:8px;
    }
  `]
})
export class TopicDetailComponent implements OnInit {
  private readonly http   = inject(HttpClient);
  private readonly route  = inject(ActivatedRoute);
  private readonly router = inject(Router);
  readonly ts             = inject(TranslationService);

  topic:  TopicDetail | null = null;
  loading   = true;
  loadingAi = false;
  topicId   = '';

  aiSuggestions: AiSuggestion | null = null;

  // Form state
  newChapterTitle = '';
  newNoteContent  = '';
  newResTitle     = '';
  newResUrl       = '';
  newResType      = 'course';

  get completedChapters(): number {
    return this.topic?.chapters.filter(c => c.isCompleted).length ?? 0;
  }

  ngOnInit(): void {
    this.topicId = this.route.snapshot.paramMap.get('id') ?? '';
    this.loadTopic();
  }

  loadTopic(): void {
    this.loading = true;
    this.http.get<any>(`${environment.apiUrl}/technical/${this.topicId}/detail`).subscribe({
      next: res => { this.topic = res.data; this.loading = false; },
      error: ()  => { this.loading = false; }
    });
  }

  goBack(): void { this.router.navigate(['/technical']); }

  // ── Chapters ──────────────────────────────────────────────────────────────

  addChapter(): void {
    if (!this.newChapterTitle.trim()) return;
    this.http.post<any>(`${environment.apiUrl}/technical/${this.topicId}/detail/chapters`,
      { title: this.newChapterTitle, sortOrder: this.topic?.chapters.length ?? 0 }
    ).subscribe({
      next: res => {
        this.topic?.chapters.push(res.data);
        this.newChapterTitle = '';
        this.refreshProgress();
      }
    });
  }

  toggleChapter(ch: Chapter): void {
    this.http.put<any>(
      `${environment.apiUrl}/technical/${this.topicId}/chapters/${ch.id}`,
      { isCompleted: !ch.isCompleted }
    ).subscribe({
      next: res => {
        const idx = this.topic?.chapters.findIndex(c => c.id === ch.id) ?? -1;
        if (idx !== -1 && this.topic) {
          this.topic.chapters[idx].isCompleted = res.data.isCompleted;
          this.refreshProgress();
        }
      }
    });
  }

  deleteChapter(id: string): void {
    this.http.delete<any>(
      `${environment.apiUrl}/technical/${this.topicId}/chapters/${id}`
    ).subscribe({
      next: () => {
        if (this.topic) {
          this.topic.chapters = this.topic.chapters.filter(c => c.id !== id);
          this.refreshProgress();
        }
      }
    });
  }

  // ── Notes ─────────────────────────────────────────────────────────────────

  addNote(): void {
    if (!this.newNoteContent.trim()) return;
    this.http.post<any>(`${environment.apiUrl}/technical/${this.topicId}/detail/notes`,
      { content: this.newNoteContent }
    ).subscribe({
      next: res => {
        this.topic?.sessionNotes.unshift(res.data);
        this.newNoteContent = '';
      }
    });
  }

  deleteNote(id: string): void {
    this.http.delete<any>(
      `${environment.apiUrl}/technical/${this.topicId}/notes/${id}`
    ).subscribe({
      next: () => {
        if (this.topic)
          this.topic.sessionNotes = this.topic.sessionNotes.filter(n => n.id !== id);
      }
    });
  }

  // ── Resources ─────────────────────────────────────────────────────────────

  addResource(): void {
    if (!this.newResTitle.trim()) return;
    this.http.post<any>(`${environment.apiUrl}/technical/${this.topicId}/detail/resources`, {
      title: this.newResTitle, url: this.newResUrl || undefined, resourceType: this.newResType
    }).subscribe({
      next: res => {
        this.topic?.resources.push(res.data);
        this.newResTitle = ''; this.newResUrl = '';
      }
    });
  }

  toggleResource(res: Resource): void {
    this.http.put<any>(
      `${environment.apiUrl}/technical/${this.topicId}/resources/${res.id}`,
      { isCompleted: !res.isCompleted }
    ).subscribe({
      next: r => {
        const idx = this.topic?.resources.findIndex(x => x.id === res.id) ?? -1;
        if (idx !== -1 && this.topic)
          this.topic.resources[idx].isCompleted = r.data.isCompleted;
      }
    });
  }

  deleteResource(id: string): void {
    this.http.delete<any>(
      `${environment.apiUrl}/technical/${this.topicId}/resources/${id}`
    ).subscribe({
      next: () => {
        if (this.topic)
          this.topic.resources = this.topic.resources.filter(r => r.id !== id);
      }
    });
  }

  // ── AI Suggestions ────────────────────────────────────────────────────────

  getAiSuggestions(): void {
    this.loadingAi = true;
    const lang = this.ts.lang();
    this.http.get<any>(
      `${environment.apiUrl}/technical/${this.topicId}/detail/ai-suggestions`
    ).subscribe({
      next: res => { this.aiSuggestions = res.data; this.loadingAi = false; },
      error: ()  => { this.loadingAi = false; }
    });
  }

  addChapterFromAi(title: string): void {
    this.newChapterTitle = title;
    this.addChapter();
    // Remove from suggestions
    if (this.aiSuggestions)
      this.aiSuggestions.suggestedChapters =
        this.aiSuggestions.suggestedChapters.filter(c => c !== title);
  }

  addResourceFromAi(res: { title: string; resourceType: string; why: string }): void {
    this.newResTitle = res.title;
    this.newResType  = res.resourceType;
    this.addResource();
    if (this.aiSuggestions)
      this.aiSuggestions.suggestedResources =
        this.aiSuggestions.suggestedResources.filter(r => r.title !== res.title);
  }

  // ── Helpers ───────────────────────────────────────────────────────────────

  private refreshProgress(): void {
    if (!this.topic) return;
    const total     = this.topic.chapters.length;
    const completed = this.topic.chapters.filter(c => c.isCompleted).length;
    this.topic.chapterCompletionPct = total > 0
      ? Math.round(completed / total * 100) : 0;
  }

  levelBadge(level: string): string {
    return ({ beginner: 'badge-info', intermediate: 'badge-warning', advanced: 'badge-danger' }
      [level] ?? 'badge-neutral');
  }

  progressColor(p: number): string {
    if (p >= 75) return 'var(--green)';
    if (p >= 40) return 'var(--accent)';
    return 'var(--amber)';
  }
}
