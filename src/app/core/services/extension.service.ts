import { Injectable } from '@angular/core';

/**
 * ExtensionService
 * 
 * Gerencia comunicação entre o popup/content scripts e o background service worker.
 * Implementa padrão message-based para Manifest V3.
 * 
 * Responsabilidades:
 * - Enviar mensagens para o background script
 * - Receber respostas de forma promise-based
 * - Gerenciar ciclo de vida de tracking e reconhecimento de voz
 * - Comunicação com content scripts
 */

export interface ExtensionMessage {
  type: string;
  payload?: unknown;
}

export interface ExtensionResponse {
  success: boolean;
  data?: unknown;
  error?: string;
  message?: string;
}

@Injectable({
  providedIn: 'root'
})
export class ExtensionService {
  /**
   * Verifica se está rodando como extensão Chrome
   */
  isExtensionContext(): boolean {
    return typeof chrome !== 'undefined' && 
           typeof chrome.runtime !== 'undefined' &&
           chrome.runtime.id !== undefined;
  }

  /**
   * Envia mensagem para o background script
   */
  sendMessage(message: ExtensionMessage): Promise<ExtensionResponse> {
    return new Promise((resolve, reject) => {
      if (!this.isExtensionContext()) {
        // Fallback em desenvolvimento
        console.log('[ExtensionService] Fallback response (não é extensão):', message);
        resolve({
          success: true,
          message: 'Development mode - no extension context'
        });
        return;
      }

      chrome.runtime.sendMessage(message, (response) => {
        if (chrome.runtime.lastError) {
          console.error('[ExtensionService] Erro ao enviar mensagem:', chrome.runtime.lastError);
          reject(chrome.runtime.lastError);
          return;
        }

        resolve(response || { success: true });
      });
    });
  }

  /**
   * Envia mensagem para content script na aba ativa
   */
  sendMessageToTab(tabId: number, message: ExtensionMessage): Promise<ExtensionResponse> {
    return new Promise((resolve, reject) => {
      if (!this.isExtensionContext()) {
        console.log('[ExtensionService] Fallback para tab (não é extensão):', message);
        resolve({
          success: true,
          message: 'Development mode - no extension context'
        });
        return;
      }

      chrome.tabs.sendMessage(tabId, message, (response) => {
        if (chrome.runtime.lastError) {
          console.warn('[ExtensionService] Erro ao enviar para tab:', chrome.runtime.lastError);
          reject(chrome.runtime.lastError);
          return;
        }

        resolve(response || { success: true });
      });
    });
  }

  async sendFaceMove(tabId: number, x: number, y: number): Promise<ExtensionResponse> {
    return this.sendMessageToTab(tabId, {
      type: 'FACE_MOVE',
      payload: { x, y }
    });
  }

  async sendFaceClick(tabId: number, x: number, y: number, button: 0 | 2): Promise<ExtensionResponse> {
    return this.sendMessageToTab(tabId, {
      type: 'FACE_CLICK',
      payload: { x, y, button }
    });
  }

  async sendNativeMessage(hostName: string, message: Record<string, unknown>): Promise<ExtensionResponse> {
    if (!this.isExtensionContext() || typeof chrome.runtime.sendNativeMessage !== 'function') {
      return { success: false, error: 'Native messaging não disponível neste contexto' };
    }

    return new Promise((resolve) => {
      try {
        const timeout = setTimeout(() => {
          console.warn('[ExtensionService] Timeout ao enviar mensagem nativa');
          resolve({ success: false, error: 'Timeout - host nativo não respondeu' });
        }, 5000);

        chrome.runtime.sendNativeMessage(hostName, message, (response) => {
          clearTimeout(timeout);

          if (chrome.runtime.lastError) {
            console.error('[ExtensionService] Erro ao enviar mensagem nativa:', chrome.runtime.lastError);
            resolve({ success: false, error: chrome.runtime.lastError.message || 'Erro desconhecido' });
            return;
          }

          resolve(response || { success: true });
        });
      } catch (error) {
        console.error('[ExtensionService] Exceção ao enviar mensagem nativa:', error);
        resolve({ success: false, error: String(error) });
      }
    });
  }

  async closeTab(tabId: number): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.isExtensionContext()) {
        console.log('[ExtensionService] Fallback closeTab (não é extensão):', tabId);
        resolve();
        return;
      }

      chrome.tabs.remove(tabId, () => {
        if (chrome.runtime.lastError) {
          reject(chrome.runtime.lastError);
          return;
        }

        resolve();
      });
    });
  }

  async openTab(url: string = 'about:blank'): Promise<chrome.tabs.Tab> {
    return new Promise((resolve, reject) => {
      if (!this.isExtensionContext()) {
        reject(new Error('Não está em contexto de extensão'));
        return;
      }

      chrome.tabs.create({ url }, (tab: chrome.tabs.Tab) => {
        if (chrome.runtime.lastError) {
          reject(chrome.runtime.lastError);
          return;
        }

        resolve(tab);
      });
    });
  }

  /**
   * Inicia rastreamento facial
   */
  async startTracking(): Promise<void> {
    const response = await this.sendMessage({
      type: 'START_TRACKING'
    });

    if (!response.success) {
      throw new Error(response.error || 'Falha ao iniciar rastreamento');
    }
  }

  /**
   * Para rastreamento facial
   */
  async stopTracking(): Promise<void> {
    const response = await this.sendMessage({
      type: 'STOP_TRACKING'
    });

    if (!response.success) {
      throw new Error(response.error || 'Falha ao parar rastreamento');
    }
  }

  /**
   * Obtém configurações armazenadas
   */
  async getSettings(): Promise<Record<string, unknown>> {
    const response = await this.sendMessage({
      type: 'GET_SETTINGS'
    });

    if (!response.success) {
      throw new Error(response.error || 'Falha ao obter configurações');
    }

    return response.data as Record<string, unknown>;
  }

  /**
   * Atualiza configurações
   */
  async updateSettings(settings: Record<string, unknown>): Promise<void> {
    const response = await this.sendMessage({
      type: 'UPDATE_SETTINGS',
      payload: settings
    });

    if (!response.success) {
      throw new Error(response.error || 'Falha ao atualizar configurações');
    }
  }

  /**
   * Inicia reconhecimento de voz
   */
  async startVoiceRecognition(): Promise<void> {
    const response = await this.sendMessage({
      type: 'START_VOICE'
    });

    if (!response.success) {
      throw new Error(response.error || 'Falha ao iniciar reconhecimento de voz');
    }
  }

  /**
   * Para reconhecimento de voz
   */
  async stopVoiceRecognition(): Promise<void> {
    const response = await this.sendMessage({
      type: 'STOP_VOICE'
    });

    if (!response.success) {
      throw new Error(response.error || 'Falha ao parar reconhecimento de voz');
    }
  }

  /**
   * Obtém status atual da extensão
   */
  async getStatus(): Promise<{ tracking: boolean; voiceRecognition: boolean }> {
    const response = await this.sendMessage({
      type: 'GET_STATUS'
    });

    if (!response.success) {
      throw new Error(response.error || 'Falha ao obter status');
    }

    return response.data as { tracking: boolean; voiceRecognition: boolean };
  }

  /**
   * Obtém a aba ativa do Chrome
   */
  async getActiveTab(): Promise<chrome.tabs.Tab | null> {
    return new Promise((resolve) => {
      if (!this.isExtensionContext()) {
        resolve(null);
        return;
      }

      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        resolve(tabs[0] || null);
      });
    });
  }
}

