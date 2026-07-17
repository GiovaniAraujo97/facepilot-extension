import { Component, input } from '@angular/core';

/**
 * CardComponent
 * 
 * Componente genérico para exibir conteúdo em cards com estilo consistente.
 * Suporta variantes de tema e espaçamento.
 * 
 * Uso:
 * ```html
 * <fp-card
 *   title="Título do Card"
 *   [variant]="'default'"
 *   [padding]="'md'">
 *   <p>Conteúdo aqui</p>
 * </fp-card>
 * ```
 */

type CardVariant = 'default' | 'elevated' | 'outlined' | 'filled';
type CardPadding = 'sm' | 'md' | 'lg';

@Component({
  selector: 'fp-card',
  standalone: true,
  template: `
    <div class="fp-card" [class]="'fp-card--' + variant()">
      <div class="fp-card-content" [class]="'fp-card-content--' + padding()">
        @if (title()) {
          <h3 class="fp-card-title">{{ title() }}</h3>
        }
        <ng-content></ng-content>
      </div>
    </div>
  `,
  styles: [`
    .fp-card {
      border-radius: 12px;
      overflow: hidden;
      transition: all 0.3s ease;
    }

    .fp-card--default {
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.1);
      backdrop-filter: blur(10px);
    }

    .fp-card--elevated {
      background: linear-gradient(135deg, rgba(255, 255, 255, 0.1), rgba(255, 255, 255, 0.05));
      box-shadow: 0 8px 32px rgba(102, 126, 234, 0.1);
      border: 1px solid rgba(255, 255, 255, 0.2);
    }

    .fp-card--outlined {
      background: transparent;
      border: 2px solid rgba(255, 255, 255, 0.2);
    }

    .fp-card--filled {
      background: rgba(102, 126, 234, 0.1);
      border: 1px solid rgba(102, 126, 234, 0.3);
    }

    .fp-card-content {
      color: rgba(255, 255, 255, 0.9);
      line-height: 1.6;
    }

    .fp-card-content--sm {
      padding: 0.75rem;
    }

    .fp-card-content--md {
      padding: 1.25rem;
    }

    .fp-card-content--lg {
      padding: 2rem;
    }

    .fp-card-title {
      margin: 0 0 0.75rem 0;
      font-size: 1rem;
      font-weight: 600;
      color: rgba(255, 255, 255, 1);
    }

    @media (hover: hover) {
      .fp-card:hover {
        transform: translateY(-2px);
        box-shadow: 0 12px 32px rgba(102, 126, 234, 0.15);
      }
    }
  `]
})
export class CardComponent {
  title = input<string>();
  variant = input<CardVariant>('default');
  padding = input<CardPadding>('md');
}
