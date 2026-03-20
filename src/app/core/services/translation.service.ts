import { Injectable, signal, computed, effect } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { en } from '../../../i18n/en';
import { ar } from '../../../i18n/ar';
import { environment } from '../../../environments/environment';

export type Language = 'en' | 'ar';
export type Theme    = 'dark' | 'light' | 'ocean' | 'rose';

const LANG_KEY  = 'lj_lang';
const THEME_KEY = 'lj_theme';

const translations: Record<Language, Record<string, string>> = { en, ar };

@Injectable({ providedIn: 'root' })
export class TranslationService {
  private readonly _lang  = signal<Language>(
    (localStorage.getItem(LANG_KEY) as Language) ?? 'en'
  );
  private readonly _theme = signal<Theme>(
    (localStorage.getItem(THEME_KEY) as Theme) ?? 'dark'
  );

  readonly lang  = this._lang.asReadonly();
  readonly theme = this._theme.asReadonly();
  readonly isRtl = computed(() => this._lang() === 'ar');

  constructor(private http: HttpClient) {
    // Apply immediately on construction
    this.applyLanguage(this._lang());
    this.applyTheme(this._theme());

    // Re-apply on every change
    effect(() => this.applyLanguage(this._lang()));
    effect(() => this.applyTheme(this._theme()));
  }

  /** Translate a key — falls back to English, then to the key itself */
  t(key: string): string {
    return translations[this._lang()][key]
        ?? translations['en'][key]
        ?? key;
  }

  setLanguage(lang: Language): void {
    localStorage.setItem(LANG_KEY, lang);
    this._lang.set(lang);
    this.updateStoredUser({ preferredLanguage: lang }); 
    this.persistToServer({ preferredLanguage: lang });
  }

  setTheme(theme: Theme): void {
    localStorage.setItem(THEME_KEY, theme);
    this._theme.set(theme);
    this.updateStoredUser({ preferredTheme: theme }); 
    this.persistToServer({ preferredTheme: theme });
  }
  
private updateStoredUser(patch: Partial<{ preferredLanguage: string; preferredTheme: string }>): void {
  try {
    const raw = localStorage.getItem('lj_user');
    if (!raw) return;
    const user = JSON.parse(raw);
    const updated = { ...user, ...patch };
    localStorage.setItem('lj_user', JSON.stringify(updated));
  } catch { }
}

  /** Called after login / register to sync server preferences locally */
  applyServerPreferences(lang: string, theme: string): void {
    const l = (lang  as Language) ?? 'en';
    const t = (theme as Theme)    ?? 'dark';
    localStorage.setItem(LANG_KEY,  l);
    localStorage.setItem(THEME_KEY, t);
    this._lang.set(l);
    this._theme.set(t);
  }

  // ── Private ────────────────────────────────────────────────────────────────

  private applyLanguage(lang: Language): void {
    const html = document.documentElement;
    html.setAttribute('lang', lang);
    html.setAttribute('dir',  lang === 'ar' ? 'rtl' : 'ltr');
    html.style.setProperty(
      '--font-body',
      lang === 'ar'
        ? "'Noto Kufi Arabic', 'Segoe UI', sans-serif"
        : "'Inter', system-ui, sans-serif"
    );
  }

  private applyTheme(theme: Theme): void {
    const root = document.documentElement;
    root.classList.remove('theme-dark', 'theme-light', 'theme-ocean', 'theme-rose');
    root.classList.add(`theme-${theme}`);
  }

  private persistToServer(payload: {
    preferredLanguage?: string;
    preferredTheme?: string;
  }): void {
    const token = localStorage.getItem('lj_token');
    if (!token) return;
    this.http
      .patch(`${environment.apiUrl}/auth/preferences`, payload)
      .subscribe({ error: () => {} }); // fire-and-forget, ignore errors
  }
}
