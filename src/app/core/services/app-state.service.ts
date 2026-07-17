import { Injectable, signal, computed } from '@angular/core';

/**
 * AppStateService
 * 
 * Gerencia estado global da aplicação usando Angular Signals.
 * Centraliza informações sobre rastreamento, reconhecimento de voz, 
 * e status geral da extensão.
 * 
 * Responsabilidades:
 * - Manter estado de rastreamento facial
 * - Manter estado de reconhecimento de voz
 * - Manter status da extensão
 * - Fornecer computed signals para estado derivado
 */

export interface TrackingState {
  active: boolean;
  startedAt?: Date;
  faceDetected: boolean;
  confidence: number; // 0-1
}

export interface VoiceState {
  active: boolean;
  listening: boolean;
  lastCommand?: string;
  lastCommandAt?: Date;
}

export interface ExtensionStatus {
  initialized: boolean;
  error?: string;
  lastSync?: Date;
}

@Injectable({
  providedIn: 'root'
})
export class AppStateService {
  // Tracking state
  private tracking = signal<TrackingState>({
    active: false,
    faceDetected: false,
    confidence: 0
  });

  // Voice state
  private voice = signal<VoiceState>({
    active: false,
    listening: false
  });

  // Extension status
  private status = signal<ExtensionStatus>({
    initialized: false
  });

  // Computed signals para estado derivado
  isAnyFeatureActive = computed(() => 
    this.tracking().active || this.voice().active
  );

  systemHealth = computed(() => {
    const trackingOk = !this.tracking().active || this.tracking().confidence > 0.3;
    const voiceOk = !this.voice().active || !this.voice().listening;
    return trackingOk && voiceOk;
  });

  /**
   * Retorna o estado de rastreamento (readonly)
   */
  getTracking() {
    return this.tracking.asReadonly();
  }

  /**
   * Inicia rastreamento facial
   */
  startTracking(): void {
    this.tracking.update(state => ({
      ...state,
      active: true,
      startedAt: new Date(),
      faceDetected: false,
      confidence: 0
    }));
  }

  /**
   * Para rastreamento facial
   */
  stopTracking(): void {
    this.tracking.update(state => ({
      ...state,
      active: false,
      startedAt: undefined
    }));
  }

  /**
   * Atualiza confiança de detecção facial
   */
  updateFaceDetection(confidence: number, detected: boolean): void {
    this.tracking.update(state => ({
      ...state,
      confidence: Math.max(0, Math.min(1, confidence)),
      faceDetected: detected
    }));
  }

  /**
   * Retorna o estado de voz (readonly)
   */
  getVoice() {
    return this.voice.asReadonly();
  }

  /**
   * Inicia reconhecimento de voz
   */
  startVoiceRecognition(): void {
    this.voice.update(state => ({
      ...state,
      active: true,
      listening: true
    }));
  }

  /**
   * Para reconhecimento de voz
   */
  stopVoiceRecognition(): void {
    this.voice.update(state => ({
      ...state,
      active: false,
      listening: false
    }));
  }

  /**
   * Registra um comando de voz detectado
   */
  recordVoiceCommand(command: string): void {
    this.voice.update(state => ({
      ...state,
      lastCommand: command,
      lastCommandAt: new Date()
    }));
  }

  /**
   * Atualiza status de listening
   */
  setListening(listening: boolean): void {
    this.voice.update(state => ({
      ...state,
      listening
    }));
  }

  /**
   * Retorna status da extensão (readonly)
   */
  getStatus() {
    return this.status.asReadonly();
  }

  /**
   * Marca extensão como inicializada
   */
  markInitialized(): void {
    this.status.update(state => ({
      ...state,
      initialized: true,
      lastSync: new Date()
    }));
  }

  /**
   * Define erro de extensão
   */
  setError(error: string): void {
    this.status.update(state => ({
      ...state,
      error
    }));
  }

  /**
   * Limpa erro
   */
  clearError(): void {
    this.status.update(state => ({
      ...state,
      error: undefined
    }));
  }

  /**
   * Reseta todo o estado
   */
  reset(): void {
    this.tracking.set({
      active: false,
      faceDetected: false,
      confidence: 0
    });

    this.voice.set({
      active: false,
      listening: false
    });

    this.status.set({
      initialized: false
    });
  }
}
