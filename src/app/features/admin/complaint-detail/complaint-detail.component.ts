import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
    selector: 'app-complaint-detail',
    standalone: true,
    imports: [CommonModule, RouterModule],
    template: `
    <div class="page-container">
      <a routerLink="/admin/complaints" class="back-link">← Back to Complaints</a>
      <div class="placeholder-card card">
        <span class="placeholder-icon">📋</span>
        <h2>Complaint Detail</h2>
        <p>Full complaint details with citizen info, history, and management options</p>
      </div>
    </div>
  `,
    styles: [`
    .page-container { max-width: 800px; margin: 0 auto; padding: var(--space-6) var(--space-4); }
    .back-link { display: block; margin-bottom: var(--space-4); color: var(--color-text-secondary); }
    .placeholder-card { text-align: center; padding: var(--space-12); }
    .placeholder-icon { font-size: 4rem; display: block; margin-bottom: var(--space-4); }
    h2 { margin-bottom: var(--space-2); }
    p { color: var(--color-text-muted); }
  `]
})
export class ComplaintDetailComponent { }
