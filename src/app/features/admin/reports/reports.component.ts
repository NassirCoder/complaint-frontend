import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
    selector: 'app-reports',
    standalone: true,
    imports: [CommonModule, RouterModule],
    template: `
    <div class="page-container">
      <div class="page-header">
        <h1 class="page-title">
          <span class="title-icon">📈</span>
          Reports & Analytics
        </h1>
      </div>
      <div class="placeholder-card card">
        <span class="placeholder-icon">📊</span>
        <h2>Reports Dashboard</h2>
        <p>View analytics, generate reports, and track system performance</p>
      </div>
    </div>
  `,
    styles: [`
    .page-container { max-width: 1000px; margin: 0 auto; padding: var(--space-6) var(--space-4); }
    .page-header { margin-bottom: var(--space-6); }
    .page-title { display: flex; align-items: center; gap: var(--space-3); font-size: var(--text-2xl); }
    .title-icon { font-size: 1.8rem; }
    .placeholder-card { text-align: center; padding: var(--space-12); }
    .placeholder-icon { font-size: 4rem; display: block; margin-bottom: var(--space-4); }
    h2 { margin-bottom: var(--space-2); }
    p { color: var(--color-text-muted); }
  `]
})
export class ReportsComponent { }
