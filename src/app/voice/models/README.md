# Voice Models

## Responsabilidade

Tipos e interfaces específicas do módulo de voz.

## Modelos Principais

```typescript
export interface VoiceRecognitionResult {
  transcript: string;
  confidence: number;
  isFinal: boolean;
  timestamp: number;
}

export interface VoiceCommand {
  name: string;
  keywords: string[];
  language?: string;
  action: (params?: Record<string, any>) => void | Promise<void>;
}

export interface DictationEvent {
  text: string;
  isDictating: boolean;
  startTime: number;
}
```

## Enums Planejados

- VoiceLanguage (pt-BR, en-US, etc.)
- ConfidenceLevel
- CommandCategory
