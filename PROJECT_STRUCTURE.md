# FacePilot - Estrutura do Projeto

## Visão Geral

FacePilot é uma extensão Chrome (Manifest V3) especializada em acessibilidade, utilizando rastreamento facial e reconhecimento de voz para automação e controle de navegador.

**Stack Tecnológico:**
- Angular 21 (Standalone Components)
- TypeScript Strict
- SCSS
- Chrome Extension Manifest V3
- MediaPipe (Vision)
- Web Speech API (Voice)

## Estrutura de Diretórios

```
src/app/
├── core/                    # Infraestrutura centralizada
│   ├── services/           # Serviços singleton
│   ├── guards/             # Route guards
│   ├── interceptors/       # HTTP interceptors
│   ├── constants/          # Constantes globais
│   └── utils/              # Funções utilitárias
│
├── shared/                  # Recursos reutilizáveis
│   ├── components/         # Componentes genéricos
│   ├── directives/         # Diretivas reutilizáveis
│   ├── pipes/              # Pipes customizados
│   └── interfaces/         # Interfaces compartilhadas
│
├── vision/                  # Visão computacional
│   ├── services/           # FaceTracker, BlinkDetector
│   ├── components/         # UI de câmera e overlay
│   └── models/             # Tipos de dados de visão
│
├── voice/                   # Processamento de voz
│   ├── services/           # VoiceRecognition, Dictation
│   ├── commands/           # Interpretadores de comandos
│   └── models/             # Tipos de dados de voz
│
├── accessibility/           # Acessibilidade
│   ├── profiles/           # Perfis pré-configurados
│   ├── settings/           # Componentes de config
│   └── models/             # Tipos de acessibilidade
│
├── settings/               # Configurações
│   ├── pages/              # Página principal
│   └── components/         # Componentes de settings
│
├── popup/                  # Popup da extensão
│   ├── pages/              # Página do popup
│   └── components/         # Componentes do popup
│
├── background/             # Service Worker (Manifest V3)
│   ├── services/           # Serviços de background
│   └── workers/            # Web Workers
│
├── content/                # Content Script (Manifest V3)
│   ├── services/           # Serviços de content
│   └── handlers/           # Handlers de eventos
│
└── models/                 # Modelos globais
    ├── types/
    ├── interfaces/
    ├── enums/
    └── constants/
```

## Padrões Angular v21

### Standalone Components
```typescript
@Component({
  selector: 'fp-example',
  template: '...',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExampleComponent {
  label = input.required<string>();
  onClick = output<void>();
}
```

### Services Singleton
```typescript
@Injectable({ providedIn: 'root' })
export class MyService {
  private logger = inject(LoggerService);
  
  // Implementação
}
```

### Signals para Estado
```typescript
import { signal, computed } from '@angular/core';

export class MyComponent {
  count = signal(0);
  doubled = computed(() => this.count() * 2);
}
```

## Requisitos de Acessibilidade

- ✅ WCAG AA mínimo
- ✅ Navegação por teclado
- ✅ Compatibilidade com leitores de tela
- ✅ Contraste mínimo de cores
- ✅ Textos alternativos para imagens
- ✅ Múltiplos perfis de acessibilidade

## Funcionalidades Planejadas

### Fase 1: Core
- [x] Estrutura de projeto
- [ ] Home component
- [ ] Sistema de settings
- [ ] Armazenamento local

### Fase 2: Vision
- [ ] MediaPipe integration
- [ ] Face tracking
- [ ] Blink detection
- [ ] Calibration

### Fase 3: Voice
- [ ] Web Speech API
- [ ] Voice commands
- [ ] Dictation

### Fase 4: Accessibility
- [ ] Perfis de acessibilidade
- [ ] Ajustes de UI

## Preparação para Manifest V3

### Background (Service Worker)
- Sem estado persistente
- Usar `chrome.storage.*` para dados
- Web Workers para processamento

### Content Script
- Injeção segura de UI
- Comunicação via messaging
- Sandbox de segurança

### Popup
- Tamanho: 380x600px
- Sem background persistente
- Comunicação com service worker

## Próximos Passos

1. ✅ Criar estrutura de diretórios
2. ✅ Documentar responsabilidades
3. ✅ Criar Home component
4. [ ] Implementar chrome.manifest.json para Manifest V3
5. [ ] Criar popup entry point
6. [ ] Criar content script entry point
7. [ ] Criar background worker entry point

## Referências

- [Angular 21 Docs](https://angular.dev)
- [Chrome Extension Manifest V3](https://developer.chrome.com/docs/extensions/mv3/)
- [MediaPipe](https://mediapipe.dev)
- [Web Speech API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API)
