# Core Constants

## Responsabilidade

Centralizar constantes e valores de configuração globais.

## Categorias

- API endpoints
- Timeouts
- Limites de taxa
- Strings de configuração
- Valores padrão

## Exemplo de Estrutura

```typescript
// constants/api.constants.ts
export const API_ENDPOINTS = {
  VISION: '/api/vision',
  VOICE: '/api/voice',
  SETTINGS: '/api/settings',
};

// constants/limits.constants.ts
export const LIMITS = {
  MAX_FACE_DETECTIONS: 10,
  BLINK_DETECTION_TIMEOUT: 5000,
};
```
