# Accessibility Models

## Responsabilidade

Tipos e interfaces de acessibilidade.

## Modelos Principais

```typescript
export interface AccessibilitySettings {
  fontSize: 'small' | 'normal' | 'large' | 'extra-large';
  contrast: 'normal' | 'high' | 'extra-high';
  reducedMotion: boolean;
  screenReaderMode: boolean;
  highContrast: boolean;
  colorBlindMode?: ColorBlindMode;
  dyslexiaFont: boolean;
  audioFeedback: boolean;
}

export type ColorBlindMode = 'none' | 'protanopia' | 'deuteranopia' | 'tritanopia';

export interface AccessibilityProfile {
  id: string;
  name: string;
  description: string;
  settings: AccessibilitySettings;
}
```
