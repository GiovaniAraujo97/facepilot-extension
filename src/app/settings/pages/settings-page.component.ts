import { Component, ChangeDetectionStrategy, inject, effect, signal } from '@angular/core';
import { NgIf } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { ButtonComponent } from '../../shared/components/button.component';
import { ToggleComponent } from '../../shared/components/toggle.component';
import { ExtensionStorageService, ExtensionSettings } from '../../core/services/extension-storage.service';

@Component({
  standalone: true,
  selector: 'fp-settings-page',
  imports: [NgIf, RouterLink, ButtonComponent, ToggleComponent],
  template: `
    <div class="settings-container">
      <header class="settings-header">
        <a routerLink="/" class="back-btn">← Voltar</a>
        <h1>⚙️ Configurações</h1>
      </header>

      <main class="settings-main" *ngIf="isReady(); else loadingBlock">
          <!-- Vision Settings -->
          <section class="settings-section">
            <h2>👁️ Visão Computacional</h2>
            <fp-toggle
              label="Ativar rastreamento facial"
              [initialValue]="visionEnabled()"
              (changed)="onVisionToggle($event)">
            </fp-toggle>
          <div class="setting-item">
            <label>Sensibilidade: {{ sensitivity() }}%</label>
            <input 
              type="range" 
              min="0" 
              max="100" 
              [value]="sensitivity()" 
              (change)="onSensitivityChange($event)"
              class="slider" />
          </div>
        </section>

        <!-- Voice Settings -->
        <section class="settings-section">
          <h2>🎤 Reconhecimento de Voz</h2>
          <fp-toggle
            label="Ativar comandos de voz"
            [initialValue]="voiceEnabled()"
            (changed)="onVoiceToggle($event)">
          </fp-toggle>
          <div class="setting-item">
            <label>Idioma</label>
            <select 
              class="select-input"
              [value]="language()"
              (change)="onLanguageChange($event)">
              <option value="pt-BR">Português (Brasil)</option>
              <option value="en-US">English</option>
              <option value="es">Español</option>
            </select>
          </div>
        </section>

        <!-- Accessibility Settings -->
        <section class="settings-section">
          <h2>♿ Acessibilidade</h2>
          <fp-toggle
            label="Modo de alto contraste"
            [initialValue]="accessibilityMode()"
            (changed)="onAccessibilityToggle($event)">
          </fp-toggle>
          <div class="setting-item">
            <label>Tamanho de texto</label>
            <select 
              class="select-input"
              [value]="textSize()"
              (change)="onTextSizeChange($event)">
              <option value="normal">Normal</option>
              <option value="grande">Grande</option>
              <option value="extra-grande">Extra Grande</option>
            </select>
          </div>
        </section>

        <!-- General Settings -->
        <section class="settings-section">
          <h2>⚡ Geral</h2>
          <fp-toggle
            label="Iniciar ao abrir navegador"
            [initialValue]="startOnBrowserOpen()"
            (changed)="onStartOnBrowserOpenToggle($event)">
          </fp-toggle>
          <div class="setting-item">
            <label>
              <input 
                type="checkbox" 
                [checked]="notifications()"
                (change)="onNotificationsToggle($event)" />
              Notificações
            </label>
          </div>
        </section>

        <div *ngIf="isSaving()" class="saving-message">💾 Salvando...</div>
        <div *ngIf="saveError()" class="error-message">❌ {{ saveError() }}</div>
      </main>

      <footer class="settings-footer">
        <fp-button
          label="💾 Salvar Configurações"
          (clicked)="saveSettings()">
        </fp-button>
      </footer>
    </div>

    <ng-template #loadingBlock>
      <div class="loading-screen">Carregando configurações...</div>
    </ng-template>
  `,
  styles: `
    .settings-container {
      min-height: 100vh;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      padding: 2rem 1rem;
      font-family: system-ui, -apple-system, sans-serif;
      color: white;
    }

    .settings-header {
      margin-bottom: 2rem;
      position: relative;
    }

    .back-btn {
      display: inline-block;
      color: white;
      text-decoration: none;
      margin-bottom: 1rem;
      font-weight: 500;
      transition: opacity 0.3s ease;

      &:hover {
        opacity: 0.8;
      }
    }

    .settings-header h1 {
      margin: 0;
      font-size: 2rem;
    }

    .settings-main {
      max-width: 600px;
      margin: 0 auto 2rem;
    }

    .settings-section {
      background: rgba(255, 255, 255, 0.1);
      backdrop-filter: blur(10px);
      border-radius: 1rem;
      padding: 1.5rem;
      margin-bottom: 1.5rem;
      border: 1px solid rgba(255, 255, 255, 0.2);

      h2 {
        margin: 0 0 1.5rem 0;
        font-size: 1.1rem;
      }
    }

    .setting-item {
      margin-bottom: 1.5rem;

      &:last-child {
        margin-bottom: 0;
      }

      label {
        display: block;
        margin-bottom: 0.5rem;
        font-weight: 500;
        font-size: 0.95rem;
      }
    }

    .slider,
    .select-input {
      width: 100%;
      padding: 0.5rem;
      border: 1px solid rgba(255, 255, 255, 0.3);
      border-radius: 0.5rem;
      background: rgba(255, 255, 255, 0.1);
      color: white;
      font-size: 1rem;

      &:focus {
        outline: none;
        border-color: white;
        background: rgba(255, 255, 255, 0.15);
      }

      option {
        background: #333;
        color: white;
      }
    }

    input[type="checkbox"] {
      width: 1.25rem;
      height: 1.25rem;
      cursor: pointer;
    }

    .settings-footer {
      max-width: 600px;
      margin: 0 auto;
      text-align: center;
    }

    @media (max-width: 600px) {
      .settings-container {
        padding: 1rem;
      }

      .settings-header h1 {
        font-size: 1.5rem;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsPageComponent {
  private storage = inject(ExtensionStorageService);
  private router = inject(Router);

  settings = this.storage.getSettings();
  isReady = this.storage.isReady();

  visionEnabled = signal(false);
  voiceEnabled = signal(false);
  accessibilityMode = signal(false);
  language = signal<ExtensionSettings['language']>('pt-BR');
  textSize = signal<ExtensionSettings['textSize']>('normal');
  sensitivity = signal(50);
  startOnBrowserOpen = signal(false);
  notifications = signal(true);

  isSaving = signal(false);
  saveError = signal<string | null>(null);

  constructor() {
    effect(() => {
      if (!this.isReady()) {
        return;
      }

      const settings = this.settings();
      this.visionEnabled.set(settings.visionEnabled);
      this.voiceEnabled.set(settings.voiceEnabled);
      this.accessibilityMode.set(settings.accessibilityMode);
      this.language.set(settings.language);
      this.textSize.set(settings.textSize);
      this.sensitivity.set(settings.sensitivity ?? 50);
      this.startOnBrowserOpen.set(settings.startOnBrowserOpen);
      this.notifications.set(settings.notifications);
    });
  }

  onVisionToggle(value: boolean): void {
    this.visionEnabled.set(value);
  }

  onVoiceToggle(value: boolean): void {
    this.voiceEnabled.set(value);
  }

  onAccessibilityToggle(value: boolean): void {
    this.accessibilityMode.set(value);
  }

  onSensitivityChange(event: Event): void {
    const value = Number((event.target as HTMLInputElement).value);
    this.sensitivity.set(value);
  }

  onLanguageChange(event: Event): void {
    this.language.set((event.target as HTMLSelectElement).value as ExtensionSettings['language']);
  }

  onTextSizeChange(event: Event): void {
    this.textSize.set((event.target as HTMLSelectElement).value as ExtensionSettings['textSize']);
  }

  onStartOnBrowserOpenToggle(value: boolean): void {
    this.startOnBrowserOpen.set(value);
  }

  onNotificationsToggle(event: Event): void {
    this.notifications.set((event.target as HTMLInputElement).checked);
  }

  async saveSettings(): Promise<void> {
    this.isSaving.set(true);
    this.saveError.set(null);

    try {
      await this.storage.updateSettings({
        visionEnabled: this.visionEnabled(),
        voiceEnabled: this.voiceEnabled(),
        accessibilityMode: this.accessibilityMode(),
        language: this.language(),
        textSize: this.textSize(),
        sensitivity: this.sensitivity(),
        startOnBrowserOpen: this.startOnBrowserOpen(),
        notifications: this.notifications()
      });
    } catch (error: any) {
      this.saveError.set(error?.message ?? 'Erro ao salvar as configurações');
      return;
    } finally {
      this.isSaving.set(false);
    }

    alert('✅ Configurações salvas com sucesso!');
    this.router.navigate(['/']);
  }
}
