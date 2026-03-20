import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-stat-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="stat-card" [style.--accent-color]="color">
      <div class="stat-header">
        <span class="stat-label">{{ label }}</span>
        <span class="stat-icon" [innerHTML]="icon"></span>
      </div>
      <div class="stat-value">{{ value }}</div>
      @if (sub) {
        <div class="stat-sub">{{ sub }}</div>
      }
      @if (showProgress) {
        <div class="stat-progress">
          <div class="progress-track">
            <div class="progress-fill"
              [style.width.%]="progressValue"
              [style.background]="color">
            </div>
          </div>
          <span class="progress-label">{{ progressValue | number:'1.0-0' }}%</span>
        </div>
      }
    </div>
  `,
  styles: [`
    .stat-card {
      background: var(--bg-card);
      border: 1px solid var(--border);
      border-radius: var(--radius-lg);
      padding: 20px;
      position: relative;
      overflow: hidden;
      transition: border-color 0.2s;
    }
    .stat-card::before {
      content: '';
      position: absolute;
      top: 0; left: 0; right: 0;
      height: 2px;
      background: var(--accent-color, var(--accent));
    }
    .stat-card:hover { border-color: var(--accent-color, var(--accent)); }

    .stat-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 12px;
    }
    .stat-label {
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--text-muted);
    }
    .stat-icon {
      width: 32px; height: 32px;
      border-radius: 8px;
      background: color-mix(in srgb, var(--accent-color, var(--accent)) 15%, transparent);
      display: flex; align-items: center; justify-content: center;
      color: var(--accent-color, var(--accent));
    }
    .stat-icon :global(svg) { width: 16px; height: 16px; }

    .stat-value {
      font-size: 1.9rem;
      font-weight: 700;
      color: var(--text-primary);
      line-height: 1;
      margin-bottom: 4px;
    }
    .stat-sub {
      font-size: 0.8rem;
      color: var(--text-muted);
      margin-bottom: 12px;
    }
    .stat-progress {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-top: 12px;
    }
    .stat-progress .progress-track { flex: 1; height: 4px; }
    .progress-label { font-size: 0.75rem; color: var(--text-muted); min-width: 32px; text-align: right; }
  `]
})
export class StatCardComponent {
  @Input() label = '';
  @Input() value: string | number = '';
  @Input() sub = '';
  @Input() icon = '';
  @Input() color = 'var(--accent)';
  @Input() showProgress = false;
  @Input() progressValue = 0;
}
