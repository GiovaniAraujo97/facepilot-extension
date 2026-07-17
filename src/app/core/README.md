# Core Module

## Responsabilidade

Infraestrutura centralizada da aplicação FacePilot. Contém serviços singleton, guards, interceptors e utilitários globais que suportam toda a extensão.

## Estrutura

- **services/** - Serviços singleton da aplicação (FaceTrackerService, BlinkDetectorService, etc.)
- **guards/** - Route guards e protetores de funcionalidades
- **interceptors/** - HTTP interceptors para requisições e respostas
- **constants/** - Constantes globais e configurações
- **utils/** - Funções utilitárias compartilhadas

## Padrões de Uso

- Todos os serviços devem usar `providedIn: 'root'`
- Injetar dependências com `inject()`
- Implementar apenas lógica de negócio singleton
- Manter coesão alta, acoplamento baixo

## Exemplos Futuros

- FaceTrackerService
- BlinkDetectorService
- VoiceRecognitionService
- ChromeExtensionBridgeService
