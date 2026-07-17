import { Component, input } from '@angular/core';

/**
 * LoadingComponent
 * 
 * Componente para exibir indicadores de carregamento com variantes.
 * Útil para estados de loading durante operações assíncronas.
 * 
 * Uso:
 * ```html
 * <fp-loading [text]="'Carregando...'"></fp-loading>
 * <fp-loading variant="skeleton"></fp-loading>
 * ```
 */

type LoadingVariant = 'spinner' | 'dots' | 'bars' | 'pulse';
type LoadingSize = 'sm' | 'md' | 'lg';

@Component({
  selector: 'fp-loading',
  standalone: true,
  template: `
    <div class="fp-loading" [class]="'fp-loading--' + size()">
      <div class="fp-loading-indicator" [class]="'fp-loading-' + variant()"></div>
      @if (text()) {
        <p class="fp-loading-text">{{ text() }}</p>
      }
    </div>
  `,
  styles: [`
    .fp-loading {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 1rem;
      padding: 2rem;
    }

    .fp-loading--sm {
      padding: 1rem;
      gap: 0.5rem;
    }

    .fp-loading--lg {
      padding: 3rem;
      gap: 1.5rem;
    }

    .fp-loading-indicator {
      display: flex;
      align-items: center;
      justify-content: center;
    }

    /* Spinner variant */
    .fp-loading-spinner {
      width: 2rem;
      height: 2rem;
      border: 3px solid rgba(255, 255, 255, 0.1);
      border-top-color: #667eea;
      border-right-color: #764ba2;
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }

    .fp-loading--sm .fp-loading-spinner {
      width: 1.25rem;
      height: 1.25rem;
      border-width: 2px;
    }

    .fp-loading--lg .fp-loading-spinner {
      width: 2.75rem;
      height: 2.75rem;
      border-width: 4px;
    }

    /* Dots variant */
    .fp-loading-dots {
      display: flex;
      gap: 0.5rem;
    }

    .fp-loading-dots::before,
    .fp-loading-dots::after,
    .fp-loading-dots span {
      width: 0.75rem;
      height: 0.75rem;
      background: linear-gradient(135deg, #667eea, #764ba2);
      border-radius: 50%;
      animation: pulse-dot 1.4s infinite;
    }

    .fp-loading-dots::before {
      content: '';
      animation-delay: -0.32s;
    }

    .fp-loading-dots::after {
      content: '';
      animation-delay: -0.16s;
    }

    /* Bars variant */
    .fp-loading-bars {
      display: flex;
      gap: 0.375rem;
      height: 2rem;
    }

    .fp-loading-bars span {
      width: 0.375rem;
      background: linear-gradient(180deg, #667eea, #764ba2);
      border-radius: 2px;
      animation: grow 1.2s ease-in-out infinite;
    }

    .fp-loading-bars span:nth-child(1) {
      animation-delay: 0s;
    }

    .fp-loading-bars span:nth-child(2) {
      animation-delay: 0.2s;
    }

    .fp-loading-bars span:nth-child(3) {
      animation-delay: 0.4s;
    }

    /* Pulse variant */
    .fp-loading-pulse {
      width: 2rem;
      height: 2rem;
      background: linear-gradient(135deg, #667eea, #764ba2);
      border-radius: 50%;
      animation: pulse 2s ease-in-out infinite;
    }

    .fp-loading--sm .fp-loading-pulse {
      width: 1.25rem;
      height: 1.25rem;
    }

    .fp-loading--lg .fp-loading-pulse {
      width: 2.75rem;
      height: 2.75rem;
    }

    .fp-loading-text {
      margin: 0;
      font-size: 0.875rem;
      color: rgba(255, 255, 255, 0.8);
      font-weight: 500;
    }

    /* Animations */
    @keyframes spin {
      to {
        transform: rotate(360deg);
      }
    }

    @keyframes pulse-dot {
      0%, 80%, 100% {
        opacity: 0.3;
        transform: scale(0.8);
      }
      40% {
        opacity: 1;
        transform: scale(1);
      }
    }

    @keyframes grow {
      0%, 100% {
        height: 0.375rem;
      }
      50% {
        height: 2rem;
      }
    }

    @keyframes pulse {
      0%, 100% {
        opacity: 0.3;
        transform: scale(1);
      }
      50% {
        opacity: 1;
        transform: scale(1.1);
      }
    }
  `]
})
export class LoadingComponent {
  variant = input<LoadingVariant>('spinner');
  size = input<LoadingSize>('md');
  text = input<string>();
}
