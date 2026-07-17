# Content Module

## Responsabilidade

Content Script da extensão (Manifest V3). Injetado nas páginas web para interagir com o DOM e coletar dados.

## Estrutura

- **services/** - Serviços que rodam nos content scripts
- **handlers/** - Handlers para eventos de página

## Funcionalidades Planejadas

- Injeção de UI na página
- Captura de eventos de página
- Coleta de metadados de página
- Comunicação com background script
- Manipulação controlada de DOM
- Análise de acessibilidade de página

## Padrão Manifest V3

Content scripts rodam em contexto isolado com acesso limitado a DOM.

```typescript
// content/main.ts (Entry point)
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === 'GET_PAGE_INFO') {
    sendResponse({ title: document.title });
  }
});
```

## Constraints

- Acesso limitado a APIs
- Sem acesso a extensão APIs sensíveis
- Sandbox de segurança
- Comunicação via messaging
