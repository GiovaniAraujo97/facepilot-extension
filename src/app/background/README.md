# Background Module

## Responsabilidade

Service Worker background da extensão (Manifest V3). Executado em background sem interface visual, responsável por lógica persistente.

## Estrutura

- **services/** - Serviços que rodam no background
- **workers/** - Web Workers para processamento pesado

## Funcionalidades Planejadas

- Listener de eventos globais
- Comunicação com content scripts
- Armazenamento persistente
- Processamento de longa duração
- Cache de dados
- Sincronização

## Padrão Manifest V3

Service Worker é stateless - dados persistem em storage, não em memória.

```typescript
// background/background.ts (Entry point do service worker)
chrome.runtime.onInstalled.addListener(() => {
  console.log('FacePilot background service worker installed');
});
```
