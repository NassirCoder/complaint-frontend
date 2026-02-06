import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'app-loading-spinner',
    standalone: true,
    imports: [CommonModule],
    template: `
    <div class="spinner-container" [class.overlay]="overlay" [class.inline]="!overlay">
      <div class="spinner" [class.small]="size === 'small'" [class.large]="size === 'large'">
        <div class="bolt">⚡</div>
      </div>
      @if (message) {
        <p class="spinner-message">{{ message }}</p>
      }
    </div>
  `,
    styles: [`
    .spinner-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: var(--space-4);
    }

    .spinner-container.overlay {
      position: fixed;
      inset: 0;
      background: rgba(10, 14, 39, 0.9);
      backdrop-filter: blur(8px);
      z-index: var(--z-modal);
    }

    .spinner-container.inline {
      padding: var(--space-8);
    }

    .spinner {
      width: 60px;
      height: 60px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 50%;
      background: linear-gradient(135deg, var(--color-primary), var(--color-accent));
      animation: spinnerPulse 1.5s ease-in-out infinite;
    }

    .spinner.small {
      width: 40px;
      height: 40px;
    }

    .spinner.large {
      width: 80px;
      height: 80px;
    }

    .bolt {
      font-size: 2rem;
      animation: boltFlash 1s ease-in-out infinite;
    }

    .spinner.small .bolt {
      font-size: 1.2rem;
    }

    .spinner.large .bolt {
      font-size: 2.5rem;
    }

    .spinner-message {
      font-size: var(--text-base);
      color: var(--color-text-secondary);
      text-align: center;
      margin: 0;
    }

    @keyframes spinnerPulse {
      0%, 100% {
        box-shadow: 0 0 20px var(--color-primary-glow), 0 0 40px var(--color-primary-glow);
        transform: scale(1);
      }
      50% {
        box-shadow: 0 0 40px var(--color-accent-glow), 0 0 80px var(--color-accent-glow);
        transform: scale(1.1);
      }
    }

    @keyframes boltFlash {
      0%, 100% {
        opacity: 1;
        filter: drop-shadow(0 0 10px rgba(255, 255, 255, 0.5));
      }
      50% {
        opacity: 0.6;
        filter: drop-shadow(0 0 20px rgba(255, 255, 255, 0.8));
      }
    }
  `]
})
export class LoadingSpinnerComponent {
    @Input() overlay = false;
    @Input() size: 'small' | 'medium' | 'large' = 'medium';
    @Input() message?: string;
}
