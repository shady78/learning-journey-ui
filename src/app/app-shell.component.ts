import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SidebarComponent } from './shared/components/sidebar/sidebar.component';
import { TopbarComponent } from './shared/components/topbar/topbar.component';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [RouterOutlet, SidebarComponent, TopbarComponent],
  template: `
    <div class="app-shell">

      <!-- Mobile overlay — tap to close sidebar -->
      <div
        class="sidebar-overlay"
        [class.visible]="sidebarOpen()"
        (click)="closeSidebar()">
      </div>

      <!-- Sidebar — receives open state -->
      <app-sidebar
        [isOpen]="sidebarOpen()"
        (closeRequest)="closeSidebar()" />

      <!-- Main content -->
      <div class="main-content">
        <app-topbar (menuToggle)="toggleSidebar()" />
        <main class="page-body">
          <router-outlet />
        </main>
      </div>

    </div>
  `
})
export class AppShellComponent {
  sidebarOpen = signal(false);

  toggleSidebar(): void { this.sidebarOpen.update(v => !v); }
  closeSidebar():  void { this.sidebarOpen.set(false); }
}
