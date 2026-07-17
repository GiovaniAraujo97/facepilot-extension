import { Component, output, input, ChangeDetectionStrategy } from '@angular/core';

/**
 * ModalComponent
 * 
 * Componente para exibir modals/diálogos com conteúdo customizável.
 * Gerencia estado aberto/fechado e callbacks.
 * 
 * Uso:
 * ```html
 * <fp-modal
 *   [isOpen]="isModalOpen()"
 *   title="Título do Modal"
 *   (dismissed)="isModalOpen.set(false)">
 *   <p>Conteúdo aqui</p>
 * </fp-modal>
 * ```
 */

@Component({
  selector: 'fp-modal',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (isOpen()) {
      <div class="fp-modal-overlay" (click)="onOverlayClick()">
        <div class="fp-modal-content" (click)="$event.stopPropagation()">
          <div class="fp-modal-header">
            <h2 class="fp-modal-title">{{ title() }}</h2>
            <button 
              class="fp-modal-close"
              aria-label="Fechar modal"
              (click)="dismiss()">
              ✕
            </button>
          </div>
          
          <div class="fp-modal-body">
            <ng-content></ng-content>
          </div>

          <div class="fp-modal-footer">
            <button 
              class="fp-modal-cancel"
              (click)="dismiss()">
              {{ cancelText() }}
            </button>
            @if (showConfirm()) {
              <button 
                class="fp-modal-confirm"
                (click)="confirm()">
                {{ confirmText() }}
              </button>
            }
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    .fp-modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.7);
      backdrop-filter: blur(4px);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
      animation: fadeIn 0.3s ease;
    }

    .fp-modal-content {
      background: linear-gradient(135deg, rgba(30, 30, 40, 0.95), rgba(40, 30, 50, 0.95));
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 16px;
      backdrop-filter: blur(20px);
      box-shadow: 0 20px 60px rgba(102, 126, 234, 0.2);
      max-width: 90%;
      width: 100%;
      max-height: 90vh;
      overflow-y: auto;
      animation: slideUp 0.3s ease;
    }

    .fp-modal-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 1.5rem;
      border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    }

    .fp-modal-title {
      margin: 0;
      font-size: 1.25rem;
      font-weight: 600;
      color: #fff;
    }

    .fp-modal-close {
      background: none;
      border: none;
      color: rgba(255, 255, 255, 0.6);
      font-size: 1.5rem;
      cursor: pointer;
      padding: 0.5rem;
      width: 2.5rem;
      height: 2.5rem;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 8px;
      transition: all 0.2s ease;
    }

    .fp-modal-close:hover {
      background: rgba(255, 255, 255, 0.1);
      color: #fff;
    }

    .fp-modal-body {
      padding: 1.5rem;
      color: rgba(255, 255, 255, 0.8);
      line-height: 1.6;
    }

    .fp-modal-footer {
      display: flex;
      gap: 1rem;
      padding: 1.5rem;
      border-top: 1px solid rgba(255, 255, 255, 0.1);
      justify-content: flex-end;
    }

    .fp-modal-cancel,
    .fp-modal-confirm {
      padding: 0.75rem 1.5rem;
      border-radius: 8px;
      border: none;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s ease;
      font-size: 0.875rem;
    }

    .fp-modal-cancel {
      background: rgba(255, 255, 255, 0.1);
      color: rgba(255, 255, 255, 0.8);
      border: 1px solid rgba(255, 255, 255, 0.2);
    }

    .fp-modal-cancel:hover {
      background: rgba(255, 255, 255, 0.15);
      color: #fff;
    }

    .fp-modal-confirm {
      background: linear-gradient(135deg, #667eea, #764ba2);
      color: white;
    }

    .fp-modal-confirm:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 20px rgba(102, 126, 234, 0.3);
    }

    @keyframes fadeIn {
      from {
        opacity: 0;
      }
      to {
        opacity: 1;
      }
    }

    @keyframes slideUp {
      from {
        transform: translateY(20px);
        opacity: 0;
      }
      to {
        transform: translateY(0);
        opacity: 1;
      }
    }

    @media (max-width: 640px) {
      .fp-modal-content {
        max-width: 95%;
        width: 95%;
        max-height: 95vh;
      }

      .fp-modal-header,
      .fp-modal-body,
      .fp-modal-footer {
        padding: 1rem;
      }

      .fp-modal-title {
        font-size: 1.125rem;
      }

      .fp-modal-footer {
        flex-direction: column-reverse;
      }
    }
  `]
})
export class ModalComponent {
  isOpen = input(false);
  title = input.required<string>();
  showConfirm = input(true);
  cancelText = input('Cancelar');
  confirmText = input('Confirmar');
  closeOnOverlayClick = input(true);

  dismissed = output<void>();
  confirmed = output<void>();

  onOverlayClick(): void {
    if (this.closeOnOverlayClick()) {
      this.dismiss();
    }
  }

  dismiss(): void {
    this.dismissed.emit();
  }

  confirm(): void {
    this.confirmed.emit();
  }
}
