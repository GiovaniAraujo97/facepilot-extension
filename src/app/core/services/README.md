# Core Services

## Responsabilidade

Serviços singleton que centralizam a lógica de negócio crítica da aplicação.

## Padrões

```typescript
import { Injectable, inject } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class MyService {
  private logger = inject(LoggerService);

  myMethod(): void {
    // Implementação
  }
}
```

## Serviços Planejados

- **FaceTrackerService** - Integração com MediaPipe para rastreamento facial
- **BlinkDetectorService** - Detecção de piscadas
- **VoiceRecognitionService** - Integração com Web Speech API
- **ChromeExtensionBridgeService** - Comunicação com Manifest V3 background
