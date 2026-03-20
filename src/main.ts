// ── Apply theme + language BEFORE Angular boots (fixes refresh flicker) ──────
(function () {
  const theme = localStorage.getItem('lj_theme') || 'dark';
  const lang  = localStorage.getItem('lj_lang')  || 'en';

  const html = document.documentElement;
  html.classList.add(`theme-${theme}`);
  html.setAttribute('lang', lang);
  html.setAttribute('dir',  lang === 'ar' ? 'rtl' : 'ltr');
  html.style.setProperty(
    '--font-body',
    lang === 'ar'
      ? "'Noto Kufi Arabic', 'Segoe UI', sans-serif"
      : "'Inter', system-ui, sans-serif"
  );
})();

import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { AppComponent } from './app/app.component';

bootstrapApplication(AppComponent, appConfig).catch(err => console.error(err));