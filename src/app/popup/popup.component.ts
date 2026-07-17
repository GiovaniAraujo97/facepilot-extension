import { Component, ChangeDetectionStrategy } from '@angular/core';

/**
 * Componente raiz do popup da extensão Chrome
 * Interface principal do FacePilot
 */
@Component({
  selector: 'fp-popup',
  template: `
    <div class="popup-container">
      <header class="popup-header">
        <h1>FacePilot</h1>
      </header>

      <main class="popup-main">
        <!-- Status do rastreamento -->
        <div class="status-section">
          <div class="status-badge">
            <span class="indicator"></span>
            <span class="status-text">Inativo</span>
          </div>
        </div>

        <!-- Ações rápidas -->
        <div class="actions-section">
          <button class="action-btn">Iniciar Rastreamento</button>
          <button class="action-btn secondary">Configurações</button>
        </div>
      </main>

      <footer class="popup-footer">
        <span class="version">v0.1.0-beta</span>
      </footer>
    </div>
  `,
  styles: `
    .popup-container {
      width: 380px;
      padding: 1rem;
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
      font-family: system-ui, -apple-system, sans-serif;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      min-height: 300px;
    }

    .popup-header h1 {
      font-size: 1.5rem;
      margin: 0;
    }

    .status-section {
      display: flex;
      justify-content: center;
    }

    .status-badge {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      background: rgba(255, 255, 255, 0.2);
      padding: 0.5rem 1rem;
      border-radius: 2rem;
    }

    .indicator {
      width: 0.5rem;
      height: 0.5rem;
      background: #fbbf24;
      border-radius: 50%;
      animation: pulse 2s infinite;
    }

    .actions-section {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    .action-btn {
      padding: 0.75rem 1rem;
      border: none;
      border-radius: 0.5rem;
      background: rgba(255, 255, 255, 0.9);
      color: #667eea;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
    }

    .action-btn:hover {
      background: white;
      transform: translateY(-2px);
    }

    .action-btn.secondary {
      background: transparent;
      color: white;
      border: 1px solid white;
    }

    .action-btn.secondary:hover {
      background: rgba(255, 255, 255, 0.1);
    }

    .popup-footer {
      display: flex;
      justify-content: center;
      padding-top: 0.5rem;
      border-top: 1px solid rgba(255, 255, 255, 0.2);
      font-size: 0.75rem;
      opacity: 0.8;
    }

    @keyframes pulse {
      0%, 100% {
        opacity: 1;
      }
      50% {
        opacity: 0.5;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PopupComponent {}
