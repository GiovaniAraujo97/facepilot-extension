import { Injectable, signal, output } from '@angular/core';

/**
 * VoiceRecognitionService
 * 
 * Gerencia reconhecimento de voz usando Web Speech API.
 * Responsável por iniciar/parar reconhecimento e processar comandos de voz.
 * 
 * Responsabilidades:
 * - Inicializar Web Speech Recognition
 * - Capturar áudio do microfone
 * - Processar comandos de voz
 * - Gerenciar estado de listening
 * - Emitir eventos de comandos detectados
 */

export interface VoiceCommand {
  text: string;
  confidence: number;
  language: string;
  timestamp: number;
}

export interface VoiceRecognitionConfig {
  language: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
}

declare global {
  interface Window {
    webkitSpeechRecognition: any;
    SpeechRecognition: any;
  }
}

@Injectable({
  providedIn: 'root'
})
export class VoiceRecognitionService {
  private recognition: any = null;
  private isListening = signal(false);
  private lastCommand = signal<VoiceCommand | null>(null);
  private transcript = signal<string>('');
  private isSupported = signal<boolean>(false);

  private commandPatterns = new Map<RegExp, string>([
    [/voltar|volte|voltar página/i, 'NAVIGATE_BACK'],
    [/próxima|próxima página|avançar/i, 'NAVIGATE_FORWARD'],
    [/início|ir para casa|home/i, 'NAVIGATE_HOME'],
    [/abrir configurações|configurar|settings/i, 'OPEN_SETTINGS'],
    [/fechar|sair|exit/i, 'CLOSE_APP'],
    [/iniciar rastreamento|começar rastreamento|rastrear/i, 'START_TRACKING'],
    [/parar rastreamento|parar/i, 'STOP_TRACKING'],
    [/aumentar zoom|zoom|maior/i, 'ZOOM_IN'],
    [/diminuir zoom|zoom out|menor/i, 'ZOOM_OUT'],
    [/ler página|ler conteúdo/i, 'READ_PAGE'],
  ]);

  constructor() {
    this.initializeSpeechRecognition();
  }

  /**
   * Inicializa Web Speech Recognition
   */
  private initializeSpeechRecognition(): void {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      console.warn('[VoiceRecognitionService] Web Speech API não suportado');
      this.isSupported.set(false);
      return;
    }

    this.isSupported.set(true);
    this.recognition = new SpeechRecognition();
    this.configureRecognition();
  }

  /**
   * Configura os callbacks do reconhecimento de voz
   */
  private configureRecognition(): void {
    if (!this.recognition) return;

    this.recognition.onstart = () => {
      console.log('[VoiceRecognitionService] Escutando...');
      this.isListening.set(true);
    };

    this.recognition.onresult = (event: any) => {
      let interimTranscript = '';
      let finalTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;

        if (event.results[i].isFinal) {
          finalTranscript += transcript + ' ';
        } else {
          interimTranscript += transcript;
        }
      }

      this.transcript.set(interimTranscript || finalTranscript);

      if (finalTranscript) {
        this.processCommand(finalTranscript, event.results[event.results.length - 1][0].confidence);
      }
    };

    this.recognition.onerror = (event: any) => {
      console.error('[VoiceRecognitionService] Erro no reconhecimento:', event.error);
    };

    this.recognition.onend = () => {
      console.log('[VoiceRecognitionService] Escuta encerrada');
      this.isListening.set(false);
    };
  }

  /**
   * Processa comando de voz e identifica ação
   */
  private processCommand(text: string, confidence: number): void {
    console.log(`[VoiceRecognitionService] Comando recebido: "${text}" (confiança: ${confidence})`);

    const command: VoiceCommand = {
      text,
      confidence,
      language: this.recognition?.lang || 'pt-BR',
      timestamp: Date.now()
    };

    this.lastCommand.set(command);

    // Tentar encontrar padrão correspondente
    for (const [pattern, action] of this.commandPatterns) {
      if (pattern.test(text)) {
        console.log(`[VoiceRecognitionService] Ação identificada: ${action}`);
        this.executeCommand(action, text);
        break;
      }
    }
  }

  /**
   * Executa ação baseada no comando
   */
  private executeCommand(action: string, originalText: string): void {
    // TODO: Integrar com AppStateService para executar ações
    console.log(`[VoiceRecognitionService] Executando: ${action} (original: "${originalText}")`);
  }

  /**
   * Inicia reconhecimento de voz
   */
  startListening(language: string = 'pt-BR'): void {
    if (!this.isSupported()) {
      console.error('[VoiceRecognitionService] Web Speech API não suportado');
      return;
    }

    if (!this.recognition) {
      this.initializeSpeechRecognition();
    }

    this.recognition.lang = language;
    this.recognition.continuous = true;
    this.recognition.interimResults = true;
    this.recognition.maxAlternatives = 1;

    this.recognition.start();
  }

  /**
   * Para o reconhecimento de voz
   */
  stopListening(): void {
    if (!this.recognition || !this.isListening()) {
      return;
    }

    this.recognition.stop();
    this.transcript.set('');
  }

  /**
   * Retorna estado de escuta (readonly)
   */
  getIsListening() {
    return this.isListening.asReadonly();
  }

  /**
   * Retorna último comando detectado
   */
  getLastCommand() {
    return this.lastCommand.asReadonly();
  }

  /**
   * Retorna transcript interim
   */
  getTranscript() {
    return this.transcript.asReadonly();
  }

  /**
   * Verifica suporte a Web Speech API
   */
  isWebSpeechSupported() {
    return this.isSupported.asReadonly();
  }

  /**
   * Limpa recursos
   */
  cleanup(): void {
    if (this.recognition) {
      this.recognition.stop();
      this.recognition = null;
    }
    this.isListening.set(false);
    this.transcript.set('');
  }

  /**
   * Adiciona padrão customizado de comando
   */
  addCommandPattern(pattern: RegExp, action: string): void {
    this.commandPatterns.set(pattern, action);
  }

  /**
   * Toca feedback de áudio
   */
  playAudioFeedback(type: 'start' | 'end' | 'error' = 'start'): void {
    // TODO: Implementar feedback de áudio
    const frequencies = {
      start: 800,
      end: 600,
      error: 400
    };

    console.log(`[VoiceRecognitionService] Feedback de áudio: ${type} (${frequencies[type]}Hz)`);
  }

  /**
   * Obtém idiomas suportados
   */
  getSupportedLanguages(): string[] {
    return [
      'pt-BR', // Português Brasil
      'en-US', // English US
      'es-ES', // Español
      'fr-FR', // Français
      'de-DE', // Deutsch
      'it-IT', // Italiano
      'ja-JP', // 日本語
      'zh-CN', // 中文
    ];
  }
}
