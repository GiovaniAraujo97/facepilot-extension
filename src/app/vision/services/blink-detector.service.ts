import { Injectable, signal } from '@angular/core';

/**
 * BlinkDetectorService
 * 
 * Detecta piscadas de olho usando landmarks faciais de MediaPipe.
 * Útil para acessibilidade e controle mãos-livres.
 * 
 * TODO: Implementar com landmarks reais de FaceTrackerService
 */

export interface BlinkEvent {
  timestamp: number;
  duration: number; // em ms
  confidence: number;
  eye: 'left' | 'right' | 'both';
}

@Injectable({
  providedIn: 'root'
})
export class BlinkDetectorService {
  private blinkThreshold = signal(0.2); // Limite de distância entre pálpebras
  private lastBlinkTime = signal<number | null>(null);
  private blinkCount = signal(0);
  private isEyeOpen = signal(true);

  private blinkEvents: BlinkEvent[] = [];
  private maxBlinkHistory = 100;

  constructor() {}

  /**
   * Processa landmarks para detectar piscadas
   * TODO: Implementar com landmarks reais
   */
  processFrame(landmarks: any): void {
    // TODO: Extrair coordenadas dos olhos dos landmarks
    // e calcular razão de aspecto do olho (EAR - Eye Aspect Ratio)
    
    // Por enquanto, apenas log
    console.log('[BlinkDetectorService] Processando frame');
  }

  /**
   * Retorna o limite de detecção
   */
  getBlinkThreshold() {
    return this.blinkThreshold.asReadonly();
  }

  /**
   * Define um novo limite de detecção
   */
  setBlinkThreshold(value: number): void {
    this.blinkThreshold.set(Math.max(0, Math.min(1, value)));
  }

  /**
   * Retorna histórico de piscadas
   */
  getBlinkHistory(): BlinkEvent[] {
    return [...this.blinkEvents];
  }

  /**
   * Limpa histórico de piscadas
   */
  clearBlinkHistory(): void {
    this.blinkEvents = [];
    this.blinkCount.set(0);
  }

  /**
   * Retorna total de piscadas detectadas
   */
  getBlinkCount() {
    return this.blinkCount.asReadonly();
  }

  /**
   * Retorna se olhos estão abertos
   */
  getEyeState() {
    return this.isEyeOpen.asReadonly();
  }

  /**
   * Calcula taxa de piscadas por minuto
   */
  getBlinkRate(): number {
    if (this.blinkEvents.length < 2) return 0;

    const timeSpan = this.blinkEvents[this.blinkEvents.length - 1].timestamp - this.blinkEvents[0].timestamp;
    const minutes = timeSpan / (1000 * 60);

    return minutes > 0 ? this.blinkEvents.length / minutes : 0;
  }

  /**
   * Detecta comportamento anormal de piscada (útil para fadiga)
   */
  detectAbnormalBlinking(): boolean {
    const rate = this.getBlinkRate();
    
    // Taxa normal: 12-15 piscadas/minuto
    // Taxa anormal: < 5 ou > 30 piscadas/minuto
    return rate < 5 || rate > 30;
  }

  /**
   * Registra um evento de piscada manualmente
   */
  recordBlink(duration: number, eye: 'left' | 'right' | 'both' = 'both', confidence: number = 1): void {
    const blinkEvent: BlinkEvent = {
      timestamp: Date.now(),
      duration,
      confidence: Math.max(0, Math.min(1, confidence)),
      eye
    };

    this.blinkEvents.push(blinkEvent);
    this.blinkCount.update(count => count + 1);

    // Manter histórico limitado
    if (this.blinkEvents.length > this.maxBlinkHistory) {
      this.blinkEvents.shift();
    }

    console.log(`[BlinkDetectorService] Piscada registrada: ${eye} (${duration}ms)`);
  }

  /**
   * Limpa recursos
   */
  cleanup(): void {
    this.clearBlinkHistory();
    this.lastBlinkTime.set(null);
    this.blinkCount.set(0);
    this.isEyeOpen.set(true);
  }
}
