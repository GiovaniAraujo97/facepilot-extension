import { Injectable, inject } from '@angular/core';
import { signal, Signal } from '@angular/core';

/**
 * ExtensionStorageService
 * 
 * Gerencia armazenamento persistente da extensão Chrome.
 * Utiliza chrome.storage.sync para sincronização entre abas e dispositivos.
 * 
 * Responsabilidades:
 * - Ler/escrever configurações no armazenamento do Chrome
 * - Converter entre tipos TypeScript e storage JSON
 * - Notificar componentes sobre mudanças de armazenamento
 */

export interface ExtensionSettings {
  visionEnabled: boolean;
  voiceEnabled: boolean;
  accessibilityMode: boolean;
  language: 'pt-BR' | 'en-US' | 'es';
  textSize: 'normal' | 'grande' | 'extra-grande';
  sensitivity: number;
  startOnBrowserOpen: boolean;
  notifications: boolean;
}

const DEFAULT_SETTINGS: ExtensionSettings = {
  visionEnabled: true,
  voiceEnabled: false,
  accessibilityMode: false,
  language: 'pt-BR',
  textSize: 'normal',
  sensitivity: 50,
  startOnBrowserOpen: false,
  notifications: true
};

@Injectable({
  providedIn: 'root'
})
export class ExtensionStorageService {
  private readonly storageKey = 'facepilot.settings';
  private settings = signal<ExtensionSettings>(DEFAULT_SETTINGS);
  private isInitialized = signal(false);

  constructor() {
    this.initializeStorage();
  }

  /**
   * Inicializa o serviço carregando configurações do armazenamento
   */
  private initializeStorage(): void {
    if (typeof chrome !== 'undefined' && chrome.storage) {
      chrome.storage.sync.get(null, (items) => {
        if (chrome.runtime.lastError) {
          console.error('[ExtensionStorageService] Erro ao carregar configurações:', chrome.runtime.lastError);
          this.settings.set(this.readLocalStorageFallback());
          this.isInitialized.set(true);
          return;
        }

        const loadedSettings = {
          ...DEFAULT_SETTINGS,
          ...items
        } as ExtensionSettings;

        this.settings.set(loadedSettings);
        this.isInitialized.set(true);
      });
    } else {
      const savedSettings = this.readLocalStorageFallback();
      this.settings.set(savedSettings);
      this.isInitialized.set(true);
    }
  }

  /**
   * Retorna um signal com as configurações atuais
   */
  getSettings(): Signal<ExtensionSettings> {
    return this.settings.asReadonly();
  }

  /**
   * Atualiza uma configuração específica
   */
  updateSetting<K extends keyof ExtensionSettings>(
    key: K,
    value: ExtensionSettings[K]
  ): Promise<void> {
    return new Promise((resolve, reject) => {
      const newSettings = {
        ...this.settings(),
        [key]: value
      };

      if (typeof chrome !== 'undefined' && chrome.storage) {
        chrome.storage.sync.set({ [key]: value }, () => {
          if (chrome.runtime.lastError) {
            console.error(`[ExtensionStorageService] Erro ao atualizar ${String(key)}:`, chrome.runtime.lastError);
            reject(chrome.runtime.lastError);
            return;
          }

          this.settings.set(newSettings);
          resolve();
        });
      } else {
        // Fallback para desenvolvimento
        this.settings.set(newSettings);
        this.writeLocalStorageFallback(newSettings);
        resolve();
      }
    });
  }

  /**
   * Atualiza múltiplas configurações de uma vez
   */
  updateSettings(updates: Partial<ExtensionSettings>): Promise<void> {
    return new Promise((resolve, reject) => {
      const newSettings = {
        ...this.settings(),
        ...updates
      };

      if (typeof chrome !== 'undefined' && chrome.storage) {
        chrome.storage.sync.set(updates, () => {
          if (chrome.runtime.lastError) {
            console.error('[ExtensionStorageService] Erro ao atualizar configurações:', chrome.runtime.lastError);
            reject(chrome.runtime.lastError);
            return;
          }

          this.settings.set(newSettings);
          resolve();
        });
      } else {
        // Fallback para desenvolvimento
        this.settings.set(newSettings);
        this.writeLocalStorageFallback(newSettings);
        resolve();
      }
    });
  }

  /**
   * Reseta todas as configurações para os padrões
   */
  resetToDefaults(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (typeof chrome !== 'undefined' && chrome.storage) {
        chrome.storage.sync.clear(() => {
          if (chrome.runtime.lastError) {
            console.error('[ExtensionStorageService] Erro ao resetar configurações:', chrome.runtime.lastError);
            reject(chrome.runtime.lastError);
            return;
          }

          this.settings.set(DEFAULT_SETTINGS);
          resolve();
        });
      } else {
        // Fallback para desenvolvimento
        this.writeLocalStorageFallback(DEFAULT_SETTINGS);
        this.settings.set(DEFAULT_SETTINGS);
        resolve();
      }
    });
  }

  private readLocalStorageFallback(): ExtensionSettings {
    try {
      const raw = localStorage.getItem(this.storageKey);
      if (!raw) {
        return DEFAULT_SETTINGS;
      }
      const parsed = JSON.parse(raw) as Partial<ExtensionSettings>;
      return {
        ...DEFAULT_SETTINGS,
        ...parsed
      };
    } catch (error) {
      console.warn('[ExtensionStorageService] Falha ao ler localStorage:', error);
      return DEFAULT_SETTINGS;
    }
  }

  private writeLocalStorageFallback(settings: ExtensionSettings): void {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(settings));
    } catch (error) {
      console.warn('[ExtensionStorageService] Falha ao gravar localStorage:', error);
    }
  }

  /**
   * Verifica se o serviço foi inicializado
   */
  isReady(): Signal<boolean> {
    return this.isInitialized.asReadonly();
  }

  /**
   * Obtém uma configuração específica
   */
  getSetting<K extends keyof ExtensionSettings>(key: K): ExtensionSettings[K] {
    return this.settings()[key];
  }
}
