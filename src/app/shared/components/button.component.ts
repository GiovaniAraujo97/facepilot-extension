import { Component, input, output, ChangeDetectionStrategy, HostListener } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  standalone: true,
  selector: 'fp-button',
  imports: [RouterLink],
  template: `
    <button 
      class="fp-button" 
      [class.secondary]="variant() === 'secondary'"
      [class.small]="size() === 'small'"
      [routerLink]="routerLink()"
      [type]="type()">
      <span class="button-content">{{ label() }}</span>
    </button>
  `,
  styles: `
    .fp-button {
      padding: 0.75rem 1.5rem;
      border: none;
      border-radius: 0.5rem;
      background: rgba(255, 255, 255, 0.9);
      color: #667eea;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
      font-size: 1rem;

      &:hover {
        background: white;
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
      }

      &:active {
        transform: translateY(0);
      }

      &.secondary {
        background: transparent;
        color: white;
        border: 1px solid white;

        &:hover {
          background: rgba(255, 255, 255, 0.1);
        }
      }

      &.small {
        padding: 0.5rem 1rem;
        font-size: 0.875rem;
      }
    }

    .button-content {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ButtonComponent {
  label = input.required<string>();
  variant = input<'primary' | 'secondary'>('primary');
  size = input<'normal' | 'small'>('normal');
  type = input<'button' | 'submit' | 'reset'>('button');
  routerLink = input<string | any[] | null>(null);
  clicked = output<void>();

  @HostListener('click')
  onClick(): void {
    this.clicked.emit();
  }
}
