# Accessibility Profiles

## Responsabilidade

Perfis pré-configurados que agrupam múltiplas configurações de acessibilidade.

## Perfis Planejados

- **Standard** - Configuração padrão
- **HighContrast** - Alto contraste para baixa visão
- **LargeText** - Aumento de texto
- **Dyslexia** - Fonte otimizada para dislexia
- **ColorBlind** - Modo para daltonismo
- **VoiceControl** - Controle predominantemente por voz

## Estrutura

```typescript
export interface AccessibilityProfile {
  id: string;
  name: string;
  description: string;
  settings: AccessibilitySettings;
}

export const PROFILES = {
  STANDARD: { /* ... */ },
  HIGH_CONTRAST: { /* ... */ },
};
```
