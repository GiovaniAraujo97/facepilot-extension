# Shared Directives

## Responsabilidade

Diretivas standalone para comportamentos reutilizáveis em templates.

## Tipos

- Diretivas Structurais (alteram DOM)
- Diretivas de Atributo (alteram comportamento/estilo)

## Exemplo

```typescript
import { Directive, HostBinding, input } from '@angular/core';

@Directive({
  selector: '[fpHighlight]',
  host: { '[style.backgroundColor]': 'highlight()' }
})
export class HighlightDirective {
  highlight = input<string>('yellow');
}
```

## Diretivas Planejadas

- HighlightDirective
- TooltipDirective
- DebounceClickDirective
- AccessibilityDirective
