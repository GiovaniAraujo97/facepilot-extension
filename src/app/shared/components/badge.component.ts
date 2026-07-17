import { Component, input } from '@angular/core';

/**
 * BadgeComponent
 * 
 * Componente para exibir badges/labels com variantes de status.
 * Útil para indicar status, categorias, ou tags.
 * 
 * Uso:
 * ```html
 * <fp-badge text="Active" variant="success"></fp-badge>
 * <fp-badge text="Error" variant="danger"></fp-badge>
 * ```
 */

type BadgeVariant = 'default' | 'success' | 'warning' | 'danger' | 'info' | 'primary';
type BadgeSize = 'sm' | 'md' | 'lg';

@Component({
  selector: 'fp-badge',
  standalone: true,
  template: `
    <span class="fp-badge" [class]="'fp-badge--' + variant() + ' fp-badge--' + size()">
      {{ text() }}
    </span>
  `,
  styles: [`
    .fp-badge {
      display: inline-block;
      border-radius: 9999px;
      font-weight: 600;
      white-space: nowrap;
      letter-spacing: 0.3px;
    }

    .fp-badge--sm {
      padding: 0.25rem 0.75rem;
      font-size: 0.75rem;
    }

    .fp-badge--md {
      padding: 0.375rem 1rem;
      font-size: 0.875rem;
    }

    .fp-badge--lg {
      padding: 0.5rem 1.25rem;
      font-size: 1rem;
    }

    /* Default variant */
    .fp-badge--default {
      background: rgba(255, 255, 255, 0.1);
      color: rgba(255, 255, 255, 0.8);
      border: 1px solid rgba(255, 255, 255, 0.2);
    }

    /* Success variant */
    .fp-badge--success {
      background: rgba(16, 185, 129, 0.15);
      color: #10b981;
      border: 1px solid rgba(16, 185, 129, 0.3);
    }

    /* Warning variant */
    .fp-badge--warning {
      background: rgba(251, 146, 60, 0.15);
      color: #fb923c;
      border: 1px solid rgba(251, 146, 60, 0.3);
    }

    /* Danger variant */
    .fp-badge--danger {
      background: rgba(239, 68, 68, 0.15);
      color: #ef4444;
      border: 1px solid rgba(239, 68, 68, 0.3);
    }

    /* Info variant */
    .fp-badge--info {
      background: rgba(59, 130, 246, 0.15);
      color: #3b82f6;
      border: 1px solid rgba(59, 130, 246, 0.3);
    }

    /* Primary variant */
    .fp-badge--primary {
      background: linear-gradient(135deg, rgba(102, 126, 234, 0.2), rgba(118, 75, 162, 0.2));
      color: #a78bfa;
      border: 1px solid rgba(167, 139, 250, 0.3);
    }
  `]
})
export class BadgeComponent {
  text = input.required<string>();
  variant = input<BadgeVariant>('default');
  size = input<BadgeSize>('md');
}
