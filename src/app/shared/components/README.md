# Shared Components

## Responsabilidade

Componentes standalone genéricos e reutilizáveis em toda a aplicação.

## Padrões Angular v21 Standalone

```typescript
import { Component, input, output, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'fp-button',
  template: `<button (click)="onClick.emit()">{{ label() }}</button>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ButtonComponent {
  label = input.required<string>();
  onClick = output<void>();
}
```

## Componentes Planejados

- ButtonComponent
- ToggleComponent
- ModalComponent
- LoadingComponent
- ErrorMessageComponent
- CardComponent
- HeaderComponent
