# Shared Pipes

## Responsabilidade

Pipes customizados standalone para transformação de dados em templates.

## Exemplo

```typescript
import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'fpTruncate',
})
export class TruncatePipe implements PipeTransform {
  transform(value: string, limit: number): string {
    return value.length > limit ? value.substring(0, limit) + '...' : value;
  }
}
```

## Pipes Planejados

- TruncatePipe
- SafeUrlPipe
- DurationPipe
- FileSizePipe
- HighlightPipe
