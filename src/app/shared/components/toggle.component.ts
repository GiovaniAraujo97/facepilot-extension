import { Component, input, output, signal, ChangeDetectionStrategy, OnChanges, SimpleChanges } from '@angular/core';

@Component({
  standalone: true,
  selector: 'fp-toggle',
  template: `
    <div class="toggle-container">
      <label class="toggle-label">
        <span class="label-text">{{ label() }}</span>
      </label>
      <button
        class="toggle-switch"
        [class.active]="isActive()"
        (click)="toggle()"
        [attr.aria-pressed]="isActive()">
        <span class="toggle-dot"></span>
      </button>
    </div>
  `,
  styles: `
    .toggle-container {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 1rem;
      background: rgba(255, 255, 255, 0.05);
      border-radius: 0.5rem;
      border: 1px solid rgba(255, 255, 255, 0.1);
    }

    .toggle-label {
      font-size: 1rem;
      font-weight: 500;
      cursor: pointer;
    }

    .label-text {
      color: white;
    }

    .toggle-switch {
      width: 3rem;
      height: 1.5rem;
      background: rgba(255, 255, 255, 0.2);
      border: none;
      border-radius: 1rem;
      cursor: pointer;
      position: relative;
      transition: background 0.3s ease;
      display: flex;
      align-items: center;
      padding: 0.25rem;

      &.active {
        background: #10b981;
      }

      &:focus {
        outline: 2px solid white;
        outline-offset: 2px;
      }
    }

    .toggle-dot {
      width: 1rem;
      height: 1rem;
      background: white;
      border-radius: 50%;
      transition: transform 0.3s ease;
      display: block;

      .toggle-switch.active & {
        transform: translateX(1.5rem);
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ToggleComponent implements OnChanges {
  label = input.required<string>();
  initialValue = input<boolean>(false);
  isActive = signal(false);
  changed = output<boolean>();

  ngOnChanges(_changes: SimpleChanges): void {
    this.isActive.set(this.initialValue());
  }

  toggle(): void {
    const newValue = !this.isActive();
    this.isActive.set(newValue);
    this.changed.emit(newValue);
  }
}
