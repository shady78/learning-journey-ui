import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { TranslatePipe } from '../../core/pipes/translate.pipe';
import { TranslationService } from '../../core/services/translation.service';
import { environment } from '../../../environments/environment';

interface DayActivity {
  date: string;
  completionPct: number;
  englishMinutes: number;
  quranMinutes: number;
  completedTasks: number;
  totalTasks: number;
  hasEnglish: boolean;
  hasQuran: boolean;
  activityScore: number; // 0–4
}

interface MonthData {
  year: number;
  month: number;
  days: DayActivity[];
  totalActiveDays: number;
  avgCompletionPct: number;
  totalEnglishMinutes: number;
  totalQuranMinutes: number;
}

@Component({
  selector: 'app-calendar',
  standalone: true,
  imports: [CommonModule, TranslatePipe],
  template: `
    <div class="page-header">
      <h2>{{ 'calendar.title' | t }}</h2>
      <p>{{ 'calendar.subtitle' | t }}</p>
    </div>

    <!-- Month nav -->
    <div class="month-nav card card-sm mb-24">
      <button class="btn-icon" (click)="prevMonth()">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="15 18 9 12 15 6"/>
        </svg>
      </button>
      <span class="month-label">{{ monthName }} {{ year }}</span>
      <button class="btn-icon" (click)="nextMonth()" [disabled]="isCurrentMonth">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="9 18 15 12 9 6"/>
        </svg>
      </button>
      <button class="btn btn-ghost btn-sm" (click)="goToToday()">Today</button>
    </div>

    @if (loading) { <div class="loading-overlay"><div class="spinner"></div></div> }

    @if (!loading && data) {
      <!-- Summary stats -->
      <div class="cal-stats mb-24">
        <div class="cal-stat">
          <div class="cal-stat-val">{{ data.totalActiveDays }}</div>
          <div class="cal-stat-lbl">{{ 'calendar.activeDays' | t }}</div>
        </div>
        <div class="cal-stat">
          <div class="cal-stat-val">{{ data.avgCompletionPct | number:'1.0-0' }}%</div>
          <div class="cal-stat-lbl">{{ 'calendar.avgCompletion' | t }}</div>
        </div>
        <div class="cal-stat">
          <div class="cal-stat-val">{{ data.totalEnglishMinutes }}</div>
          <div class="cal-stat-lbl">{{ 'calendar.englishMin' | t }}</div>
        </div>
        <div class="cal-stat">
          <div class="cal-stat-val">{{ data.totalQuranMinutes }}</div>
          <div class="cal-stat-lbl">{{ 'calendar.quranMin' | t }}</div>
        </div>
      </div>

      <!-- Calendar grid -->
      <div class="card mb-24">
        <!-- Day of week headers -->
        <div class="cal-weekdays">
          @for (d of weekDays; track d) {
            <div class="cal-weekday">{{ d }}</div>
          }
        </div>

        <!-- Days grid -->
        <div class="cal-grid">
          <!-- Empty cells before month start -->
          @for (e of emptyStart; track $index) {
            <div class="cal-day empty"></div>
          }

          <!-- Actual days -->
          @for (day of data.days; track day.date) {
            <div
              class="cal-day"
              [class]="'score-' + day.activityScore"
              [class.today]="isToday(day.date)"
              [class.selected]="selectedDate === day.date"
              (click)="selectDay(day)">
              <span class="cal-day-num">{{ getDayNum(day.date) }}</span>

              <!-- Dots for types of activity -->
              <div class="cal-dots">
                @if (day.hasEnglish)  { <span class="dot dot-english"></span> }
                @if (day.hasQuran)    { <span class="dot dot-quran"></span> }
                @if (day.completedTasks > 0) { <span class="dot dot-task"></span> }
              </div>
            </div>
          }
        </div>

        <!-- Legend -->
        <div class="cal-legend">
          <span class="legend-label">{{ 'calendar.less' | t }}</span>
          @for (s of [0,1,2,3,4]; track s) {
            <div class="legend-box" [class]="'score-' + s"></div>
          }
          <span class="legend-label">{{ 'calendar.more' | t }}</span>
          <div class="legend-dots">
            <span class="dot dot-english"></span><span class="legend-dot-lbl">English</span>
            <span class="dot dot-quran"></span><span class="legend-dot-lbl">Quran</span>
            <span class="dot dot-task"></span><span class="legend-dot-lbl">Tasks</span>
          </div>
        </div>
      </div>

      <!-- Day detail panel -->
      @if (selectedDay) {
        <div class="card day-detail">
          <div class="card-header">
            <span class="card-title">{{ formatSelectedDate() }}</span>
            <button class="btn-icon" (click)="selectedDay = null; selectedDate = ''">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>

          @if (selectedDay.activityScore === 0) {
            <div class="empty-state" style="padding:24px">
              <p>{{ 'calendar.noActivity' | t }}</p>
            </div>
          } @else {
            <div class="detail-grid">
              <!-- Tasks -->
              <div class="detail-item">
                <div class="detail-icon" style="background:var(--blue-light);color:var(--blue)">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <rect x="3" y="4" width="18" height="18" rx="2"/>
                    <line x1="3" y1="10" x2="21" y2="10"/>
                  </svg>
                </div>
                <div class="detail-info">
                  <div class="detail-val">
                    {{ selectedDay.completedTasks }}/{{ selectedDay.totalTasks }}
                  </div>
                  <div class="detail-lbl">{{ 'planner.title' | t }}</div>
                  @if (selectedDay.totalTasks > 0) {
                    <div class="detail-bar">
                      <div class="progress-track" style="height:4px">
                        <div class="progress-fill"
                          [style.width.%]="selectedDay.completionPct"
                          [style.background]="scoreColor(selectedDay.activityScore)">
                        </div>
                      </div>
                      <span class="text-xs text-muted">
                        {{ selectedDay.completionPct | number:'1.0-0' }}%
                      </span>
                    </div>
                  }
                </div>
              </div>

              <!-- English -->
              <div class="detail-item">
                <div class="detail-icon" style="background:var(--green-light);color:var(--green)">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                  </svg>
                </div>
                <div class="detail-info">
                  <div class="detail-val">{{ selectedDay.englishMinutes }} min</div>
                  <div class="detail-lbl">{{ 'english.title' | t }}</div>
                </div>
              </div>

              <!-- Quran -->
              <div class="detail-item">
                <div class="detail-icon" style="background:var(--amber-light);color:var(--amber)">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>
                    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
                  </svg>
                </div>
                <div class="detail-info">
                  <div class="detail-val">{{ selectedDay.quranMinutes }} min</div>
                  <div class="detail-lbl">{{ 'quran.title' | t }}</div>
                </div>
              </div>
            </div>
          }
        </div>
      }
    }
  `,
  styles: [`
    /* Month nav */
    .month-nav {
      display: flex; align-items: center; gap: 12px;
    }
    .month-label {
      font-size: 1.05rem; font-weight: 600;
      color: var(--text-primary); min-width: 160px; text-align: center;
    }

    /* Stats row */
    .cal-stats {
      display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px;
    }
    @media(max-width:700px) { .cal-stats { grid-template-columns: repeat(2,1fr); } }
    .cal-stat {
      background: var(--bg-card); border: 1px solid var(--border);
      border-radius: var(--radius-md); padding: 16px; text-align: center;
    }
    .cal-stat-val { font-size: 1.6rem; font-weight: 700; color: var(--accent); }
    .cal-stat-lbl { font-size: 0.75rem; color: var(--text-muted); margin-top: 4px; text-transform: uppercase; letter-spacing:.04em; }

    /* Calendar */
    .cal-weekdays {
      display: grid; grid-template-columns: repeat(7,1fr);
      margin-bottom: 8px;
    }
    .cal-weekday {
      text-align: center; font-size: 0.72rem; font-weight: 600;
      text-transform: uppercase; letter-spacing:.05em; color: var(--text-muted);
      padding: 6px 0;
    }
    .cal-grid {
      display: grid; grid-template-columns: repeat(7,1fr); gap: 4px;
    }
    .cal-day {
      aspect-ratio: 1; border-radius: 8px;
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      cursor: pointer; transition: all 0.15s; position: relative;
      border: 1.5px solid transparent;
    }
    .cal-day.empty { cursor: default; }
    .cal-day:not(.empty):hover { border-color: var(--accent); transform: scale(1.05); }
    .cal-day.selected { border-color: var(--accent) !important; }
    .cal-day.today { box-shadow: 0 0 0 2px var(--accent); }

    /* Heatmap scores */
    .score-0 { background: var(--bg-elevated); }
    .score-1 { background: rgba(108,99,255,0.15); }
    .score-2 { background: rgba(108,99,255,0.35); }
    .score-3 { background: rgba(108,99,255,0.60); }
    .score-4 { background: rgba(108,99,255,0.85); }
    .score-4 .cal-day-num { color: #fff; }
    .score-3 .cal-day-num { color: #fff; }

    .cal-day-num { font-size: 0.75rem; font-weight: 500; color: var(--text-secondary); }

    /* Activity dots */
    .cal-dots { display: flex; gap: 2px; margin-top: 3px; }
    .dot { width: 5px; height: 5px; border-radius: 50%; flex-shrink: 0; }
    .dot-english { background: var(--green); }
    .dot-quran   { background: var(--amber); }
    .dot-task    { background: var(--blue); }

    /* Legend */
    .cal-legend {
      display: flex; align-items: center; gap: 6px;
      margin-top: 16px; padding-top: 16px;
      border-top: 1px solid var(--border);
      flex-wrap: wrap;
    }
    .legend-label { font-size: 0.75rem; color: var(--text-muted); }
    .legend-box { width: 14px; height: 14px; border-radius: 3px; }
    .legend-dots { display: flex; align-items: center; gap: 6px; margin-inline-start: 16px; }
    .legend-dot-lbl { font-size: 0.72rem; color: var(--text-muted); }

    /* Day detail */
    .detail-grid { display: grid; grid-template-columns: repeat(3,1fr); gap: 16px; }
    @media(max-width:700px) { .detail-grid { grid-template-columns: 1fr; } }
    .detail-item { display: flex; align-items: flex-start; gap: 12px; }
    .detail-icon {
      width: 40px; height: 40px; border-radius: 10px; flex-shrink: 0;
      display: flex; align-items: center; justify-content: center;
    }
    .detail-icon svg { width: 18px; height: 18px; }
    .detail-info { flex: 1; }
    .detail-val { font-size: 1.1rem; font-weight: 700; color: var(--text-primary); }
    .detail-lbl { font-size: 0.75rem; color: var(--text-muted); margin-bottom: 6px; }
    .detail-bar { display: flex; align-items: center; gap: 6px; }
    .detail-bar .progress-track { flex: 1; }
  `]
})
export class CalendarComponent implements OnInit {
  private readonly http = inject(HttpClient);
  readonly ts           = inject(TranslationService);

  data: MonthData | null = null;
  loading = false;

  year  = new Date().getFullYear();
  month = new Date().getMonth() + 1;

  selectedDate = '';
  selectedDay: DayActivity | null = null;

  readonly weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  readonly monthNames = [
    'January','February','March','April','May','June',
    'July','August','September','October','November','December'
  ];

  get monthName(): string { return this.monthNames[this.month - 1]; }

  get isCurrentMonth(): boolean {
    const now = new Date();
    return this.year === now.getFullYear() && this.month === now.getMonth() + 1;
  }

  get emptyStart(): number[] {
    // What day of week does the 1st fall on?
    const firstDay = new Date(this.year, this.month - 1, 1).getDay();
    return Array(firstDay).fill(0);
  }

  ngOnInit(): void { this.loadMonth(); }

  loadMonth(): void {
    this.loading = true;
    this.selectedDay = null;
    this.selectedDate = '';

    this.http
      .get<any>(`${environment.apiUrl}/calendar/${this.year}/${this.month}`)
      .subscribe({
        next: res => { this.data = res.data; this.loading = false; },
        error: ()  => { this.loading = false; }
      });
  }

  prevMonth(): void {
    if (this.month === 1) { this.month = 12; this.year--; }
    else { this.month--; }
    this.loadMonth();
  }

  nextMonth(): void {
    if (this.isCurrentMonth) return;
    if (this.month === 12) { this.month = 1; this.year++; }
    else { this.month++; }
    this.loadMonth();
  }

  goToToday(): void {
    const now = new Date();
    this.year  = now.getFullYear();
    this.month = now.getMonth() + 1;
    this.loadMonth();
  }

  selectDay(day: DayActivity): void {
    if (this.selectedDate === day.date) {
      this.selectedDay = null;
      this.selectedDate = '';
    } else {
      this.selectedDate = day.date;
      this.selectedDay  = day;
    }
  }

  getDayNum(date: string): number {
    return new Date(date + 'T00:00:00').getDate();
  }

  isToday(date: string): boolean {
    return date === new Date().toISOString().split('T')[0];
  }

  formatSelectedDate(): string {
    if (!this.selectedDate) return '';
    const locale = this.ts.lang() === 'ar' ? 'ar-EG' : 'en-US';
    return new Date(this.selectedDate + 'T00:00:00')
      .toLocaleDateString(locale, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
  }

  scoreColor(score: number): string {
    const colors = ['var(--bg-elevated)', 'rgba(108,99,255,0.3)', 'rgba(108,99,255,0.5)', 'rgba(108,99,255,0.7)', 'var(--accent)'];
    return colors[score] ?? 'var(--accent)';
  }
}
