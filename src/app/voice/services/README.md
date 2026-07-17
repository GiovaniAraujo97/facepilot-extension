# Voice Services

## Responsabilidade

Serviços de reconhecimento de fala e processamento de comandos de voz.

## Serviços Principais

- **VoiceRecognitionService** - Integração com Web Speech API
- **DictationService** - Captura de ditado contínuo
- **VoiceCommandService** - Interpretação e execução de comandos
- **AudioFeedbackService** - Feedback sonoro

## Padrão

```typescript
@Injectable({ providedIn: 'root' })
export class VoiceRecognitionService {
  private recognition = signal<SpeechRecognition | null>(null);
  listening = signal(false);
  transcript = signal('');
  
  startListening(): void {
    // Inicializar reconhecimento
  }
}
```
