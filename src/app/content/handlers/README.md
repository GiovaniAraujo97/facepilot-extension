# Content Handlers

## Responsabilidade

Handlers para eventos específicos capturados no content script.

## Handlers Planejados

- **ClickHandler** - Interceptar cliques
- **FocusHandler** - Rastrear foco de elementos
- **ScrollHandler** - Detectar scroll
- **ResizeHandler** - Detectar redimensionamento
- **MutationHandler** - Detectar mudanças no DOM
- **KeyboardHandler** - Capturar eventos de teclado

## Padrão

```typescript
export class ClickHandler {
  static handle(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    console.log('Clique em:', target.tagName);
    
    // Lógica de tratamento
  }
}

// Uso
document.addEventListener('click', ClickHandler.handle);
```

## Considerações

- Adicionar listeners com cuidado
- Remover listeners ao desinstalar
- Evitar performance heavy handlers
