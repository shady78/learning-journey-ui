import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslationService, Theme, Language } from '../../../core/services/translation.service';
import { TranslatePipe } from '../../../core/pipes/translate.pipe';

@Component({
  selector: 'app-settings-panel',
  standalone: true,
  imports: [CommonModule, TranslatePipe],
  template: `
    <!-- Trigger button -->
    <button class="btn-icon" (click)="toggle()" [title]="'settings.title' | t">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="12" cy="12" r="3"/>
        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06
                 a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09
                 A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83
                 l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09
                 A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83
                 l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09
                 a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83
                 l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09
                 a1.65 1.65 0 0 0-1.51 1z"/>
      </svg>
    </button>

    <!-- Backdrop + panel -->
    @if (open()) {
      <div class="settings-backdrop" (click)="toggle()"></div>

      <aside class="settings-panel">
        <div class="sp-header">
          <span class="sp-title">{{ 'settings.title' | t }}</span>
          <button class="btn-icon" (click)="toggle()">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="18" y1="6" x2="6" y2="18"/>
              <line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>

        <!-- ── Theme ──────────────────────────────────────────────────── -->
        <div class="sp-section">
          <div class="sp-section-title">{{ 'settings.theme' | t }}</div>
          <div class="theme-grid">
            @for (item of themes; track item.value) {
              <button
                class="theme-btn"
                [class.active]="ts.theme() === item.value"
                (click)="selectTheme(item.value)">
                <span class="theme-preview" [class]="'preview-' + item.value">
                  <span class="preview-sidebar"></span>
                  <span class="preview-body">
                    <span class="preview-card"></span>
                    <span class="preview-card"></span>
                  </span>
                </span>
                <span class="theme-label">{{ item.labelKey | t }}</span>
                @if (ts.theme() === item.value) {
                  <span class="theme-check">
                    <svg viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3">
                      <polyline points="20 6 9 17 4 12"/>
                    </svg>
                  </span>
                }
              </button>
            }
          </div>
        </div>

        <!-- ── Language ───────────────────────────────────────────────── -->
        <div class="sp-section">
          <div class="sp-section-title">{{ 'settings.language' | t }}</div>
          <div class="lang-grid">
            @for (item of languages; track item.value) {
              <button
                class="lang-btn"
                [class.active]="ts.lang() === item.value"
                (click)="selectLang(item.value)">
                <span class="lang-flag">{{ item.flag }}</span>
                <div class="lang-info">
                  <span class="lang-name">{{ item.labelKey | t }}</span>
                  <span class="lang-native">{{ item.native }}</span>
                </div>
                @if (ts.lang() === item.value) {
                  <span class="lang-check">
                    <svg viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3">
                      <polyline points="20 6 9 17 4 12"/>
                    </svg>
                  </span>
                }
              </button>
            }
          </div>
        </div>

        <!-- Saved feedback -->
        @if (saved()) {
          <div class="sp-saved">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
              style="width:15px;height:15px;flex-shrink:0">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
            {{ 'settings.saved' | t }}
          </div>
        }
      </aside>
    }
  `,
  styles: [`
    .settings-backdrop {
      position: fixed; inset: 0; z-index: 200;
      background: rgba(0,0,0,0.4);
    }
    .settings-panel {
      position: fixed; top: 0; bottom: 0; width: 300px;
      z-index: 201;
      background: var(--bg-surface);
      border-inline-start: 1px solid var(--border);
      display: flex; flex-direction: column;
      overflow-y: auto;
      animation: slide-in 0.2s ease;
    }
    :host-context([dir="ltr"]) .settings-panel { right: 0; }
    :host-context([dir="rtl"]) .settings-panel { left: 0; }

    @keyframes slide-in {
      from { opacity: 0; transform: translateX(100%); }
      to   { opacity: 1; transform: translateX(0); }
    }
    :host-context([dir="rtl"]) .settings-panel {
      animation-name: slide-in-rtl;
    }
    @keyframes slide-in-rtl {
      from { opacity: 0; transform: translateX(-100%); }
      to   { opacity: 1; transform: translateX(0); }
    }

    .sp-header {
      display: flex; align-items: center; justify-content: space-between;
      padding: 20px 20px 16px; border-bottom: 1px solid var(--border);
    }
    .sp-title { font-size: 1rem; font-weight: 600; color: var(--text-primary); }

    .sp-section { padding: 20px; border-bottom: 1px solid var(--border); }
    .sp-section-title {
      font-size: 0.72rem; font-weight: 600; text-transform: uppercase;
      letter-spacing: .08em; color: var(--text-muted); margin-bottom: 14px;
    }
    [dir="rtl"] .sp-section-title { letter-spacing: 0; }

    /* Theme grid */
    .theme-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
    .theme-btn {
      position: relative; display: flex; flex-direction: column;
      align-items: center; gap: 8px; padding: 10px 8px;
      border-radius: 10px; cursor: pointer;
      background: var(--bg-elevated); border: 1.5px solid var(--border);
      transition: all 0.15s; font-family: inherit;
    }
    .theme-btn:hover  { border-color: var(--accent); }
    .theme-btn.active { border-color: var(--accent); background: var(--accent-light); }

    .theme-preview {
      width: 100%; height: 48px; border-radius: 6px; overflow: hidden;
      display: flex; border: 1px solid rgba(255,255,255,0.08);
    }
    .preview-sidebar { width: 28%; flex-shrink: 0; }
    .preview-body { flex: 1; padding: 4px; display: flex; flex-direction: column; gap: 3px; }
    .preview-card { flex: 1; border-radius: 2px; }

    .preview-dark  { background: #0F1117; }
    .preview-dark  .preview-sidebar { background: #171B26; }
    .preview-dark  .preview-card    { background: #1E2334; }

    .preview-light { background: #F1F5F9; }
    .preview-light .preview-sidebar { background: #E2E8F0; }
    .preview-light .preview-card    { background: #FFFFFF; }

    .preview-ocean { background: #0C1A2E; }
    .preview-ocean .preview-sidebar { background: #0F2340; }
    .preview-ocean .preview-card    { background: #132B4D; }

    .preview-rose  { background: #1A0F14; }
    .preview-rose  .preview-sidebar { background: #261219; }
    .preview-rose  .preview-card    { background: #2E1520; }

    .theme-label { font-size: 0.78rem; font-weight: 500; color: var(--text-secondary); }
    .theme-check {
      position: absolute; top: 5px; inset-inline-end: 5px;
      width: 16px; height: 16px; border-radius: 50%;
      background: var(--accent);
      display: flex; align-items: center; justify-content: center;
    }
    .theme-check svg { width: 10px; height: 10px; }

    /* Language list */
    .lang-grid { display: flex; flex-direction: column; gap: 8px; }
    .lang-btn {
      display: flex; align-items: center; gap: 12px;
      padding: 11px 14px; border-radius: 10px; cursor: pointer;
      background: var(--bg-elevated); border: 1.5px solid var(--border);
      transition: all 0.15s; font-family: inherit; width: 100%;
    }
    .lang-btn:hover  { border-color: var(--accent); }
    .lang-btn.active { border-color: var(--accent); background: var(--accent-light); }

    .lang-flag { font-size: 1.5rem; line-height: 1; }
    .lang-info { flex: 1; text-align: start; }
    .lang-name   { display: block; font-size: 0.875rem; font-weight: 600; color: var(--text-primary); }
    .lang-native { display: block; font-size: 0.75rem; color: var(--text-muted); margin-top: 1px; }
    .lang-check {
      width: 18px; height: 18px; border-radius: 50%;
      background: var(--accent);
      display: flex; align-items: center; justify-content: center; flex-shrink: 0;
    }
    .lang-check svg { width: 11px; height: 11px; }

    /* Saved toast */
    .sp-saved {
      display: flex; align-items: center; gap: 8px;
      margin: 16px 20px; padding: 10px 14px;
      background: var(--green-light); color: var(--green);
      border: 1px solid rgba(34,197,94,0.3); border-radius: 8px;
      font-size: 0.875rem; font-weight: 500;
      animation: fade-in 0.2s ease;
    }
    @keyframes fade-in {
      from { opacity: 0; transform: translateY(4px); }
      to   { opacity: 1; transform: translateY(0); }
    }
  `]
})
export class SettingsPanelComponent {
  readonly ts = inject(TranslationService);

  open  = signal(false);
  saved = signal(false);

  toggle(): void { this.open.update(v => !v); }

  themes: { value: Theme; labelKey: string }[] = [
    { value: 'dark',  labelKey: 'settings.dark'  },
    { value: 'light', labelKey: 'settings.light' },
    { value: 'ocean', labelKey: 'settings.ocean' },
    { value: 'rose',  labelKey: 'settings.rose'  },
  ];

  languages: { value: Language; labelKey: string; native: string; flag: string }[] = [
    { value: 'en', labelKey: 'settings.english', native: 'English',  flag: '🇬🇧' },
    { value: 'ar', labelKey: 'settings.arabic',  native: 'العربية', flag: '🇸🇦' },
  ];

  selectTheme(t: Theme): void {
    this.ts.setTheme(t);
    this.showSaved();
  }

  selectLang(l: Language): void {
    this.ts.setLanguage(l);
    this.showSaved();
  }

  private showSaved(): void {
    this.saved.set(true);
    setTimeout(() => this.saved.set(false), 2000);
  }
}
