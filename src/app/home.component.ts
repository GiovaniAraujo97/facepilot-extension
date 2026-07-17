import { AfterViewInit, Component, ChangeDetectionStrategy, ElementRef, ViewChild, inject, signal, OnDestroy } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ButtonComponent } from './shared/components/button.component';
import { FaceTrackerService } from './vision/services/face-tracker.service';

@Component({
  standalone: true,
  selector: 'fp-home',
  imports: [CommonModule, DecimalPipe, RouterLink, ButtonComponent],
  template: `
    <div class="home-container">
      <header class="home-header">
        <div class="logo">🎭</div>
        <h1>FacePilot</h1>
      </header>

      <main class="home-main">
        <section class="welcome-section">
          <p class="tagline">Controle com seu rosto e sua voz</p>
          <p class="description">
            Controle o cursor e execute ações com o rosto, os olhos e a voz.
          </p>
        </section>


        <section class="actions-section">
          <fp-button
            label="⚙️ Configurações"
            variant="secondary"
            routerLink="/settings">
          </fp-button>
          <fp-button
            [label]="isTracking() ? '⏹️ Parar Rastreamento' : '🚀 Iniciar Rastreamento'"
            (clicked)="toggleTracking()">
          </fp-button>
          <fp-button
            label="🧪 Testar Host Nativo"
            variant="secondary"
            (clicked)="testNativeHost()">
          </fp-button>
        </section>

        <section class="tracking-panel" [hidden]="!isTracking()" aria-live="polite">
          <div class="camera-container">
            <div class="camera-wrapper">
              <div class="tracking-overlay" aria-hidden="true">
                <div
                  class="tracking-pointer"
                  [style.left.%]="nosePosition().x * 100"
                  [style.top.%]="nosePosition().y * 100"
                ></div>
                <div
                  class="tracking-face-square"
                  title="Face tracking"
                  [style.left.%]="faceBox().cx * 100"
                  [style.top.%]="faceBox().cy * 100"
                  [style.width.%]="faceBox().w * 220"
                  [style.height.%]="faceBox().h * 150"
                ></div>
              </div>
              <video
                #videoElement
                autoplay
                muted
                playsinline
                class="camera-feed"
                aria-label="Prévia da câmera para rastreamento facial"
              ></video>
              <div class="calibration-controls" *ngIf="isTracking()">
                <button 
                  *ngIf="!isCalibrated()"
                  class="calibrate-btn"
                  (click)="calibrateFace()">
                  📍 Calibrar
                </button>
                <div *ngIf="isCalibrated()" class="calibrate-adjust">
                  <button class="adjust-btn" (click)="adjustCalibration(-0.05)">−</button>
                  <span class="calibrate-status">✓ Calibrado</span>
                  <button class="adjust-btn" (click)="adjustCalibration(0.05)">+</button>
                </div>
              </div>
            </div>
          </div>
          <div class="tracking-summary">
            <p role="status" class="tracking-status">
              Status: {{ lastDetection().detected ? 'Face detectada' : 'Aguardando detecção...' }}
            </p>
            <p>Ação do mouse: {{ lastAction() }}</p>
            <p>Confiança: {{ (lastDetection().detected ? lastDetection().confidence * 100 : 0) | number:'1.0-0' }}%</p>
            <p>Faces: {{ lastDetection().faceCount }}</p>
          </div>
        </section>
      </main>

      <footer class="home-footer">
        <p class="version">v0.1.0-beta</p>
      </footer>
    </div>
  `,
  styles: `
    .home-container {
      display: flex;
      flex-direction: column;
      align-items: stretch;
      justify-content: flex-start;
      min-height: 100%;
      width: var(--fp-width);
      padding: 12px;
      background: var(--fp-bg);
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
      color: #0f172a;
      border-radius: var(--fp-radius);
      box-shadow: 0 6px 18px rgba(15,23,42,0.08);
      overflow: hidden;
    }

    .home-header {
      text-align: left;
      margin-bottom: 0.5rem;
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .logo {
      width: 40px;
      height: 40px;
      border-radius: 8px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      background: var(--fp-accent);
      color: #fff;
      font-size: 18px;
      flex: 0 0 40px;
    }

    h1 {
      font-size: 16px;
      font-weight: 700;
      margin: 0;
      color: #0f172a;
    }

    .home-main {
      text-align: left;
      width: 100%;
      margin-bottom: 0.5rem;
    }

    .welcome-section {
      margin-bottom: 2rem;
    }

    .tagline {
      font-size: 13px;
      font-weight: 600;
      margin: 0 0 6px 0;
    }

    .description {
      font-size: 12px;
      line-height: 1.4;
      margin: 0;
      color: var(--fp-muted);
    }

    .actions-section {
      display: flex;
      flex-direction: column;
      gap: 8px;
      align-items: stretch;
      width: 100%;
    }

    .open-tab {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      background: transparent;
      border: 1px solid rgba(15,23,42,0.06);
      padding: 8px 10px;
      border-radius: 8px;
      font-size: 12px;
      color: var(--fp-accent);
      cursor: pointer;
    }

    .tracking-panel {
      position: relative;
      display: flex;
      flex-direction: column;
      align-items: stretch;
      gap: 8px;
      width: 100%;
      max-width: 300px;
      margin: 8px auto 0;
      padding: 0;
      border-radius: 8px;
      background: transparent;
    }

    .camera-container {
      position: relative;
      width: 100%;
      height: auto;
      flex-shrink: 0;
    }

    .camera-wrapper {
      position: relative;
      width: 100%;
      max-width: 340px;
      height: 480px;
      margin: 0 auto;
      overflow: hidden;
      border-radius: 18px;
      border: 1px solid rgba(15,23,42,0.06);
      box-shadow: 0 14px 34px rgba(2,6,23,0.10);
      flex-shrink: 0;
    }

    .tracking-overlay {
      position: absolute;
      inset: 0;
      pointer-events: none;
      z-index: 10;
    }

    .tracking-pointer {
      position: absolute;
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: #ff4444;
      box-shadow: 0 4px 12px rgba(255,68,68,0.3);
      transform: translate(-50%, -50%);
      border: 2px solid #fff;
      transition: left 120ms linear, top 120ms linear, transform 120ms linear;
      z-index: 12;
    }

    .fixed-face-square {
      position: absolute;
      transform: translate(-50%, -50%);
      border: 3px solid #0066ff;
      border-radius: 6px;
      pointer-events: none;
      box-shadow: 0 6px 18px rgba(0,102,255,0.15);
      background: rgba(0,102,255,0.02);
      transition: none;
      opacity: 1;
      z-index: 11;
    }

    .tracking-face-square {
      position: absolute;
      transform: translate(-50%, -50%);
      border: 2px dashed var(--fp-accent);
      border-radius: 6px;
      pointer-events: none;
      box-shadow: 0 6px 18px rgba(15,23,42,0.06);
      background: rgba(85,99,247,0.02);
      transition: left 160ms linear, top 160ms linear, width 240ms ease, height 240ms ease;
      opacity: 0.7;
      z-index: 10;
    }

    .calibrate-btn {
      position: absolute;
      bottom: 10px;
      right: 10px;
      padding: 8px 12px;
      background: rgba(0,102,255,0.9);
      color: white;
      border: none;
      border-radius: 6px;
      cursor: pointer;
      font-size: 12px;
      font-weight: 600;
      z-index: 15;
      transition: background 200ms ease;
    }

    .calibrate-btn:hover {
      background: rgba(0,102,255,1);
    }

    .calibration-controls {
      position: absolute;
      bottom: 10px;
      right: 10px;
      z-index: 15;
    }

    .calibrate-adjust {
      display: flex;
      gap: 4px;
      align-items: center;
      background: rgba(0,102,255,0.95);
      padding: 6px 8px;
      border-radius: 6px;
    }

    .adjust-btn {
      width: 24px;
      height: 24px;
      padding: 0;
      background: rgba(255,255,255,0.2);
      color: white;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      font-size: 12px;
      font-weight: 600;
      transition: background 150ms ease;
    }

    .adjust-btn:hover {
      background: rgba(255,255,255,0.4);
    }

    .calibrate-status {
      color: white;
      font-size: 12px;
      font-weight: 600;
      white-space: nowrap;
    }

    .camera-feed {
      width: 100%;
      height: 100%;
      display: block;
      object-fit: cover;
      background: #000;
    }

    .tracking-summary {
      margin-top: 12px;
      width: 100%;
      text-align: left;
      padding: 8px;
      border-radius: 6px;
      border: 1px solid rgba(15,23,42,0.04);
      background: #fff;
      font-size: 12px;
      color: #0f172a;
      flex-shrink: 0;
    }

    .tracking-summary p {
      margin: 0.5rem 0;
      line-height: 1.6;
      font-size: 1rem;
    }

    .tracking-summary .tracking-status {
      font-weight: 700;
      color: #0f172a;
    }

    .home-footer {
      margin-top: 1rem;
    }

    .version {
      font-size: 0.85rem;
      opacity: 0.7;
      margin: 0;
    }

    @keyframes fadeInDown {
      from {
        opacity: 0;
        transform: translateY(-20px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }
    
    @keyframes bounce {
      0%, 100% {
        transform: translateY(0);
      }
      50% {
        transform: translateY(-10px);
      }
    }

    @keyframes pulse {
      0%, 100% {
        opacity: 1;
      }
      50% {
        opacity: 0.5;
      }
    }

    @media (max-width: 600px) {
      h1 {
        font-size: 2rem;
      }

      .tagline {
        font-size: 1.2rem;
      }

      .actions-section {
        width: 100%;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeComponent implements AfterViewInit, OnDestroy {
  private faceTracker = inject(FaceTrackerService);

  @ViewChild('videoElement', { static: false })
  videoElement?: ElementRef<HTMLVideoElement>;

  isTracking = signal(false);
  lastDetection = this.faceTracker.getLastDetection();
  pointerPosition = this.faceTracker.getPointerPosition();
  nosePosition = this.faceTracker.getNosePosition();
  lastAction = this.faceTracker.getLastAction();
  nativeHostStatus = this.faceTracker.getNativeHostStatus();
  faceBox = this.faceTracker.getFaceBox();
  isCalibrated = signal(false);
  calibratedFaceBox = signal({ cx: 0.5, cy: 0.5, w: 0.25, h: 0.3 });

  ngAfterViewInit(): void {
    // Waiting for user action to start camera tracking
  }

  calibrateFace(): void {
    const currentBox = this.faceBox();
    this.calibratedFaceBox.set(currentBox);
    this.isCalibrated.set(true);
  }

  adjustCalibration(delta: number): void {
    const current = this.calibratedFaceBox();
    const newW = Math.max(0.1, current.w + delta);
    const newH = Math.max(0.1, current.h + delta);
    this.calibratedFaceBox.set({
      cx: current.cx,
      cy: current.cy,
      w: newW,
      h: newH
    });
  }

  async toggleTracking(): Promise<void> {
    console.log('[HomeComponent] toggleTracking: isTracking =', this.isTracking());
    if (this.isTracking()) {
      console.log('[HomeComponent] Parando rastreamento');
      this.faceTracker.stopTracking();
      this.isTracking.set(false);
      this.isCalibrated.set(false);
      return;
    }

    try {
      if (!this.videoElement) {
        console.error('[HomeComponent] Elemento de vídeo não encontrado');
        return;
      }
      console.log('[HomeComponent] videoElement encontrado:', this.videoElement);

      console.log('[HomeComponent] Chamando faceTracker.initialize()...');
      await this.faceTracker.initialize();
      console.log('[HomeComponent] ✅ initialize() resolvido');

      console.log('[HomeComponent] Chamando faceTracker.startTracking()...');
      await this.faceTracker.startTracking(this.videoElement.nativeElement);
      console.log('[HomeComponent] ✅ startTracking() resolvido');
      
      this.isTracking.set(true);
      console.log('[HomeComponent] ✅ Rastreamento iniciado');
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : String(error);
      console.error('[HomeComponent] Erro ao iniciar rastreamento:', errorMsg);
      
      // Só mostra alerta se não foi por permissão negada (user clicou não)
      if (!errorMsg.includes('Permissão')) {
        console.warn('[HomeComponent]', errorMsg);
      }
    }
  }

  async testNativeHost(): Promise<void> {
    await this.faceTracker.pingNativeHost();
  }

  openInNewTab() {
    const url = 'about:blank';
    try {
      chrome.tabs.create({ url });
    } catch (e) {
      // fallback for environments where chrome.tabs is not available
      window.open(url, '_blank');
    }
  }

  ngOnDestroy(): void {
    if (this.isTracking()) {
      this.faceTracker.cleanup();
    }
  }
}
