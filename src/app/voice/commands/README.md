# Voice Commands

## Responsabilidade

Intérpretes e processadores de comandos de voz.

## Tipos de Comandos Planejados

- Navegação (próxima página, voltar, etc.)
- Controle de funcionalidades (ligar/desligar rastreamento)
- Controle de acessibilidade
- Busca e filtro
- Execução de ações

## Padrão

```typescript
export interface VoiceCommand {
  name: string;
  keywords: string[];
  action: () => void | Promise<void>;
}

export class NavigationCommands {
  static readonly NEXT_PAGE: VoiceCommand = {
    name: 'next-page',
    keywords: ['próxima', 'avançar'],
    action: () => { /* navegar */ }
  };
}
```
