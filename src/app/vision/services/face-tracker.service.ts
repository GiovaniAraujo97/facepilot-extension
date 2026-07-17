import { Injectable, inject, signal } from '@angular/core';
import { ExtensionService } from '../../core/services/extension.service';
import { FilesetResolver, FaceLandmarker } from '@mediapipe/tasks-vision';
import type { FaceLandmarkerOptions, NormalizedLandmark } from '@mediapipe/tasks-vision';

/**
 * FaceTrackerService
 * 
 * Gerencia rastreamento facial usando MediaPipe FaceLandmarker.
 * Responsável por inicializar a câmera, detectar rosto, nariz e piscadas.
 * 
 * Funcionalidades implementadas:
 * - Inicialização de câmera + modelo MediaPipe
 * - Extração de landmarks faciais reais
 * - Rastreamento do nariz para controle de ponteiro
 * - Detecção de piscadas de olho esquerdo/direito
 * - Ação de clique via content script
 * - Abertura/fechamento de abas via background script
 */

export interface FaceLandmarks {
  x: number;
  y: number;
  z: number;
  visibility?: number;
}

export interface FaceDetectionResult {
  detected: boolean;
  confidence: number;
  landmarks?: FaceLandmarks[];
  faceCount: number;
  timestamp: number;
}

type BlinkMode = 'none' | 'left' | 'right' | 'both';

@Injectable({
  providedIn: 'root'
})
export class FaceTrackerService {
  private extensionService = inject(ExtensionService);
  private videoStream = signal<MediaStream | null>(null);
  private isInitialized = signal(false);
  private isTracking = signal(false);
  private lastDetectionResult = signal<FaceDetectionResult>({
    detected: false,
    confidence: 0,
    faceCount: 0,
    timestamp: Date.now()
  });

  private videoElement: HTMLVideoElement | null = null;
  private animationFrameId: number | null = null;
  private faceLandmarker: FaceLandmarker | null = null;
  private nativeHostName = 'com.facepilot.native';
  private pointerPosition = signal({ x: 0.5, y: 0.5 });
  private faceBox = signal({ cx: 0.5, cy: 0.5, w: 0.25, h: 0.3 });
  private lastSentPointer = { x: 0.5, y: 0.5 };
  private nosePosition = signal({ x: 0.5, y: 0.3 });
  private lastAction = signal('Aguardando rastreamento...');
  private nativeHostStatus = signal('Host nativo não testado');
  private blinkStartTime = 0;
  private blinkMode: BlinkMode = 'none';

  constructor() {}

  /**
   * Inicializa o serviço e solicita acesso à câmera
   */
  async initialize(): Promise<void> {
    try {
      if (this.isInitialized()) {
        console.log('[FaceTrackerService] Já inicializado, retornando');
        return;
      }

      console.log('[FaceTrackerService] Iniciando...');
      console.log('[FaceTrackerService] Context:', window.location.href);
      console.log('[FaceTrackerService] Has mediaDevices:', !!navigator.mediaDevices);
      console.log('[FaceTrackerService] Has getUserMedia:', !!navigator.mediaDevices?.getUserMedia);

      await this.ensureCameraPermission();

      const requestCamera = async (): Promise<MediaStream> => {
        console.log('[FaceTrackerService] Solicitando permissão de câmera...');
        this.lastAction.set('Solicitando acesso à câmera...');
        return navigator.mediaDevices.getUserMedia({
          video: {
            width: { ideal: 1280 },
            height: { ideal: 720 },
            facingMode: 'user'
          },
          audio: false
        });
      };

      let stream: MediaStream;
      try {
        stream = await requestCamera();
        console.log('[FaceTrackerService] ✅ Câmera acessada! Tracks:', stream.getTracks().length);
        console.log('[FaceTrackerService] Video tracks:', stream.getVideoTracks().length);
        stream.getTracks().forEach(track => {
          console.log(`[FaceTrackerService] Track: ${track.kind} - Estado: ${track.readyState}`);
        });
      } catch (cameraError: unknown) {
        const error = cameraError as DOMException;
        console.error('[FaceTrackerService] ❌ Erro ao acessar câmera:', {
          name: error?.name,
          message: error?.message,
          code: (error as any)?.code
        });

        throw this.buildCameraError(cameraError);
      }

      this.videoStream.set(stream);
      console.log('[FaceTrackerService] Stream armazenado');
      await this.loadFaceLandmarker();
      this.isInitialized.set(true);
      console.log('[FaceTrackerService] ✅ Câmera e modelo inicializados com sucesso');
    } catch (error) {
      console.error('[FaceTrackerService] Erro ao inicializar:', error);
      const message = error instanceof Error ? error.message : 'Não foi possível inicializar o rastreamento facial.';
      this.lastAction.set(message);
      throw error instanceof Error
        ? error
        : new Error('Não foi possível inicializar o rastreamento facial.');
    }
  }

  async ensureCameraPermission(): Promise<boolean> {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      return false;
    }

    try {
      const permissionStatus = await this.getCameraPermissionStatus();
      return permissionStatus !== 'denied';
    } catch (error) {
      console.warn('[FaceTrackerService] Falha ao verificar permissão de câmera:', error);
      return true;
    }
  }

  private buildCameraError(error: unknown): Error {
    const cameraError = error as DOMException;
    const name = cameraError?.name;
    const message = cameraError?.message || 'erro desconhecido';

    if (name === 'NotAllowedError') {
      return new Error('Permissão de câmera negada. Abra o popup novamente e aceite a permissão de câmera no navegador.');
    }

    if (name === 'NotFoundError') {
      return new Error('Nenhuma câmera encontrada. Verifique se sua câmera está conectada.');
    }

    if (name === 'NotReadableError') {
      return new Error('Câmera em uso por outro aplicativo. Feche outros programas que usam câmera.');
    }

    return new Error(`Erro ao acessar câmera: ${message}`);
  }

  private async loadFaceLandmarker(): Promise<void> {
    if (this.faceLandmarker) {
      return;
    }

    const wasmFileset = await FilesetResolver.forVisionTasks(
      'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision/wasm',
      false
    );

    const options: FaceLandmarkerOptions = {
      baseOptions: {
        modelAssetPath:
          'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task'
      },
      runningMode: 'VIDEO',
      numFaces: 1,
      outputFaceBlendshapes: false,
      minFaceDetectionConfidence: 0.5,
      minFacePresenceConfidence: 0.5,
      minTrackingConfidence: 0.5
    };

    this.faceLandmarker = await FaceLandmarker.createFromOptions(wasmFileset, options);
    console.log('[FaceTrackerService] FaceLandmarker carregado');
  }

  /**
   * Inicia o rastreamento facial
   */
  async startTracking(videoElement: HTMLVideoElement): Promise<void> {
    console.log('[FaceTrackerService] startTracking chamado');
    if (!this.isInitialized()) {
      console.log('[FaceTrackerService] Não inicializado, inicializando...');
      await this.initialize();
    }

    const stream = this.videoStream();
    console.log('[FaceTrackerService] Stream disponível?', !!stream);
    if (!stream) {
      throw new Error('Stream de vídeo não disponível');
    }

    console.log('[FaceTrackerService] Conectando stream ao videoElement');
    console.log('[FaceTrackerService] videoElement.srcObject antes:', videoElement.srcObject);
    this.videoElement = videoElement;
    this.videoElement.srcObject = stream;
    console.log('[FaceTrackerService] videoElement.srcObject depois:', this.videoElement.srcObject);
    this.videoElement.muted = true;
    this.videoElement.playsInline = true;

    console.log('[FaceTrackerService] Chamando play()...');
    await this.videoElement.play();
    console.log('[FaceTrackerService] ✅ play() resolvido');
    await this.waitForVideoFrame(this.videoElement);
    console.log('[FaceTrackerService] ✅ Frame recebido');

    this.isTracking.set(true);

    console.log('[FaceTrackerService] Rastreamento iniciado');
    this.processFrame();
  }

  /**
   * Para o rastreamento facial
   */
  stopTracking(): void {
    this.isTracking.set(false);
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
    console.log('[FaceTrackerService] Rastreamento parado');
  }

  /**
   * Processa cada frame do vídeo para detecção facial
   * TODO: Implementar com MediaPipe FaceMesh
   */
  private processFrame(): void {
    if (!this.isTracking() || !this.videoElement || !this.faceLandmarker) {
      return;
    }

    try {
      const now = performance.now();
      const result = this.faceLandmarker.detectForVideo(this.videoElement, now);
      const detected = !!result?.faceLandmarks?.length;
      const landmarks = detected ? result.faceLandmarks[0] : [];
      const confidence = detected ? 0.85 : 0;
      const faceCount = detected ? result.faceLandmarks.length : 0;
      const mappedLandmarks = landmarks.map((landmark) => ({
        x: landmark.x,
        y: landmark.y,
        z: landmark.z
      }));

      // compute face bounding box from landmarks
      if (mappedLandmarks.length) {
        let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
        for (const p of mappedLandmarks) {
          if (p.x < minX) minX = p.x;
          if (p.y < minY) minY = p.y;
          if (p.x > maxX) maxX = p.x;
          if (p.y > maxY) maxY = p.y;
        }
        const cx = (minX + maxX) / 2;
        const cy = (minY + maxY) / 2;
        const w = Math.max(0.02, maxX - minX);
        const h = Math.max(0.02, maxY - minY);
        this.faceBox.set({ cx, cy, w, h });
        // nose tip is at index 1 in MediaPipe Face Landmarks
        const nose = mappedLandmarks.length > 1 ? mappedLandmarks[1] : mappedLandmarks[0];

        if (nose) {
          // store raw nose position for overlay (not smoothed)
          this.nosePosition.set({ x: nose.x, y: nose.y });
        }
      }

      const nose = this.getCentralLandmark(mappedLandmarks) ?? mappedLandmarks[Math.floor(mappedLandmarks.length / 2)];
      const leftEyeClosed = this.isEyeClosed(mappedLandmarks, 'left');
      const rightEyeClosed = this.isEyeClosed(mappedLandmarks, 'right');

      const detectionResult: FaceDetectionResult = {
        detected,
        confidence,
        faceCount,
        landmarks: mappedLandmarks,
        timestamp: now
      };

      this.lastDetectionResult.set(detectionResult);

      if (detected && nose) {
        this.updatePointerPosition(nose);
        this.handleEyeBlink(mappedLandmarks, leftEyeClosed, rightEyeClosed, now);
        this.sendFaceMoveToActiveTab();
      } else {
        this.lastAction.set('Aguardando detecção de face...');
      }
    } catch (error) {
      console.error('[FaceTrackerService] Erro ao processar frame:', error);
      this.lastDetectionResult.set({
        detected: false,
        confidence: 0,
        faceCount: 0,
        timestamp: Date.now()
      });
      this.lastAction.set('Erro de rastreamento.');
    }

    this.animationFrameId = requestAnimationFrame(() => this.processFrame());
  }

  /**
   * Obtém o último resultado de detecção
   */
  getLastDetection() {
    return this.lastDetectionResult.asReadonly();
  }

  getPointerPosition() {
    return this.pointerPosition.asReadonly();
  }

  getNosePosition() {
    return this.nosePosition.asReadonly();
  }

  getLastAction() {
    return this.lastAction.asReadonly();
  }

  getNativeHostStatus() {
    return this.nativeHostStatus.asReadonly();
  }

  getFaceBox() {
    return this.faceBox.asReadonly();
  }

  async pingNativeHost(): Promise<void> {
    try {
      const response = await this.extensionService.sendNativeMessage(this.nativeHostName, {
        type: 'PING'
      });

      if (response.success) {
        this.nativeHostStatus.set('Host nativo disponível');
        this.lastAction.set('Host nativo respondeu com sucesso.');
      } else {
        this.nativeHostStatus.set(`Host nativo falhou: ${response.error ?? 'erro desconhecido'}`);
        this.lastAction.set('Falha ao contatar o host nativo.');
      }
    } catch (error) {
      this.nativeHostStatus.set(`Host nativo indisponível: ${String(error)}`);
      this.lastAction.set('Host nativo indisponível.');
    }
  }

  /**
   * Verifica se está rastreando
   */
  isTrackingActive() {
    return this.isTracking.asReadonly();
  }

  /**
   * Verifica se foi inicializado
   */
  isReady() {
    return this.isInitialized.asReadonly();
  }

  /**
   * Retorna o stream de vídeo
   */
  getVideoStream() {
    return this.videoStream.asReadonly();
  }

  private updatePointerPosition(nose: FaceLandmarks): void {
    // map nose position relative to detected face size for stable control
    const fb = this.faceBox();
    const faceCenterX = fb.cx;
    const faceCenterY = fb.cy;
    const faceSize = Math.max(fb.w, fb.h);

    // difference from face center
    const dx = nose.x - faceCenterX;
    const dy = nose.y - faceCenterY;

    // scale movement inversely with face size (closer faces -> larger sensitivity)
    const sensitivity = Math.min(1.6, Math.max(0.6, 0.9 / (faceSize || 0.15)));

    const targetX = 0.5 + dx * sensitivity;
    const targetY = 0.5 + dy * sensitivity;

    const clampedX = Math.min(0.95, Math.max(0.05, targetX));
    const clampedY = Math.min(0.95, Math.max(0.05, targetY));

    const current = this.pointerPosition();
    const x = current.x + (clampedX - current.x) * 0.18;
    const y = current.y + (clampedY - current.y) * 0.18;
    this.pointerPosition.set({ x, y });
    this.lastAction.set('Movendo o cursor com o nariz...');
  }

  private handleEyeBlink(
    landmarks: FaceLandmarks[],
    leftClosed: boolean,
    rightClosed: boolean,
    now: number
  ): void {
    const bothClosed = leftClosed && rightClosed;

    if (bothClosed && this.blinkMode !== 'both') {
      this.blinkMode = 'both';
      this.blinkStartTime = now;
      this.lastAction.set('Ambos os olhos fechados. Preparando comando...');
    } else if (leftClosed && !rightClosed && this.blinkMode !== 'left') {
      this.blinkMode = 'left';
      this.blinkStartTime = now;
      this.lastAction.set('Piscada esquerda detectada. Solte para clicar.');
    } else if (rightClosed && !leftClosed && this.blinkMode !== 'right') {
      this.blinkMode = 'right';
      this.blinkStartTime = now;
      this.lastAction.set('Piscada direita detectada. Solte para clicar.');
    }

    if (!leftClosed && !rightClosed && this.blinkMode === 'left') {
      const duration = now - this.blinkStartTime;
      this.performBlinkAction('left', duration);
      this.blinkMode = 'none';
    }

    if (!leftClosed && !rightClosed && this.blinkMode === 'right') {
      const duration = now - this.blinkStartTime;
      this.performBlinkAction('right', duration);
      this.blinkMode = 'none';
    }

    if (!leftClosed && !rightClosed && this.blinkMode === 'both') {
      const duration = now - this.blinkStartTime;

      if (duration >= 1200) {
        this.performTabAction('open');
      } else if (duration >= 600) {
        this.performTabAction('close');
      } else {
        this.lastAction.set('Piscar natural detectada. Nenhuma ação executada.');
      }

      this.blinkMode = 'none';
    }
  }

  private performBlinkAction(eye: 'left' | 'right', duration: number): void {
    const button = eye === 'left' ? 0 : 2;
    this.sendFaceClick(button, eye);
  }

  private async sendFaceMoveToActiveTab(): Promise<void> {
    try {
      const tab = await this.extensionService.getActiveTab();
      const position = this.pointerPosition();
      const delta = Math.hypot(position.x - this.lastSentPointer.x, position.y - this.lastSentPointer.y);
      if (delta < 0.015) {
        return;
      }

      this.lastSentPointer = { ...position };

      if (tab?.id != null) {
        await this.extensionService.sendFaceMove(tab.id, position.x, position.y);
      }

      await this.sendFaceMoveToNativeHost(position.x, position.y);
    } catch (error) {
      console.warn('[FaceTrackerService] Falha ao enviar movimento do rosto:', error);
    }
  }

  private async sendFaceMoveToNativeHost(x: number, y: number): Promise<void> {
    try {
      await this.extensionService.sendNativeMessage(this.nativeHostName, {
        type: 'FACE_MOVE',
        payload: { x, y }
      });
    } catch (error) {
      console.warn('[FaceTrackerService] Native host não disponível ou falhou:', error);
    }
  }

  private async performTabAction(action: 'close' | 'open'): Promise<void> {
    try {
      if (action === 'close') {
        const tab = await this.extensionService.getActiveTab();
        if (!tab?.id) {
          this.lastAction.set('Não foi possível obter a aba ativa para fechar.');
          return;
        }
        await this.extensionService.closeTab(tab.id);
        this.lastAction.set('Aba atual fechada.');
      } else {
        await this.extensionService.openTab('about:blank');
        this.lastAction.set('Nova aba aberta.');
      }
    } catch (error) {
      console.error('[FaceTrackerService] Erro ao executar ação de aba:', error);
      this.lastAction.set('Falha ao controlar aba.');
    }
  }

  private async sendFaceClick(button: 0 | 2, eye: 'left' | 'right'): Promise<void> {
    const tab = await this.extensionService.getActiveTab();
    const position = this.pointerPosition();
    const description = eye === 'left' ? 'esquerdo' : 'direito';

    try {
      if (tab?.id != null) {
        await this.extensionService.sendFaceClick(tab.id, position.x, position.y, button);
      }

      await this.extensionService.sendNativeMessage(this.nativeHostName, {
        type: 'FACE_CLICK',
        payload: { x: position.x, y: position.y, button }
      });

      this.lastAction.set(`Clique ${description} enviado.`);
    } catch (error) {
      console.error('[FaceTrackerService] Erro ao enviar clique:', error);
      this.lastAction.set(`Falha ao enviar clique ${description}.`);
    }
  }

  private getLandmarkByIndex(landmarks: FaceLandmarks[], index: number): FaceLandmarks | null {
    return landmarks[index] ?? null;
  }

  private getCentralLandmark(landmarks: FaceLandmarks[]): FaceLandmarks | null {
    if (!landmarks || landmarks.length === 0) return null;
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const p of landmarks) {
      if (p.x < minX) minX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.x > maxX) maxX = p.x;
      if (p.y > maxY) maxY = p.y;
    }

    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2;

    let best: FaceLandmarks | null = null;
    let bestDist = Infinity;
    for (const p of landmarks) {
      const d = Math.hypot(p.x - cx, p.y - cy);
      if (d < bestDist) {
        bestDist = d;
        best = p;
      }
    }

    return best;
  }

  private distance(a: FaceLandmarks, b: FaceLandmarks): number {
    return Math.hypot(a.x - b.x, a.y - b.y);
  }

  private async waitForVideoFrame(videoElement: HTMLVideoElement): Promise<void> {
    if (!videoElement.readyState || videoElement.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
      return;
    }

    await new Promise<void>((resolve) => {
      const onData = () => {
        videoElement.removeEventListener('loadeddata', onData);
        resolve();
      };

      videoElement.addEventListener('loadeddata', onData, { once: true });
      setTimeout(() => {
        videoElement.removeEventListener('loadeddata', onData);
        resolve();
      }, 3000);
    });
  }

  private isEyeClosed(landmarks: FaceLandmarks[], eye: 'left' | 'right'): boolean {
    const indices = eye === 'left'
      ? [33, 160, 158, 133, 153, 144]
      : [362, 385, 387, 263, 373, 380];

    const points = indices.map(index => this.getLandmarkByIndex(landmarks, index));
    if (points.some(point => point === null)) {
      return false;
    }

    const [outer, topOuter, topInner, inner, bottomInner, bottomOuter] = points as FaceLandmarks[];
    const vertical = (this.distance(topOuter, bottomOuter) + this.distance(topInner, bottomInner)) / 2;
    const horizontal = this.distance(outer, inner);
    const ratio = vertical / (horizontal || 1);

    return ratio < 0.22;
  }

  private async cleanupFaceLandmarker(): Promise<void> {
    if (this.faceLandmarker) {
      this.faceLandmarker.close();
      this.faceLandmarker = null;
    }
  }

  /**
   * Limpa recursos e para o rastreamento
   */
  async cleanup(): Promise<void> {
    this.stopTracking();
    await this.cleanupFaceLandmarker();

    if (this.videoStream()) {
      this.videoStream()!.getTracks().forEach(track => track.stop());
      this.videoStream.set(null);
    }

    this.isInitialized.set(false);
    console.log('[FaceTrackerService] Recursos limpos');
  }

  /**
   * Verifica o status da permissão da câmera via Permissions API quando disponível
   */
  async getCameraPermissionStatus(): Promise<'granted' | 'denied' | 'prompt' | 'unsupported'> {
    if (typeof navigator === 'undefined' || !navigator.permissions || typeof navigator.permissions.query !== 'function') {
      return 'unsupported';
    }

    try {
      // @ts-ignore - some browsers support 'camera' in the Permissions API
      const status = await navigator.permissions.query({ name: 'camera' as any });
      if (status && status.state) {
        return status.state as 'granted' | 'denied' | 'prompt';
      }
    } catch (err) {
      // ignore unsupported permissions query for camera
    }

    return 'unsupported';
  }

  /**
   * Calcula ângulo de cabeça a partir de landmarks
   * TODO: Implementar com landmarks reais de MediaPipe
   */
  calculateHeadPose(landmarks: FaceLandmarks[]): { yaw: number; pitch: number; roll: number } {
    return {
      yaw: 0,
      pitch: 0,
      roll: 0
    };
  }

  /**
   * Detecta piscada de olho
   * TODO: Implementar com landmarks reais
   */
  detectBlink(): boolean {
    return false;
  }

  /**
   * Detecta sorriso
   * TODO: Implementar com landmarks reais
   */
  detectSmile(): boolean {
    return false;
  }

  /**
   * Detecta abertura da boca
   * TODO: Implementar com landmarks reais
   */
  detectMouthOpen(): boolean {
    return false;
  }
}
