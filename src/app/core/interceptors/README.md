# Core Interceptors

## Responsabilidade

Interceptar e transformar requisições HTTP e respostas globalmente.

## Funcionalidades Planejadas

- Adicionar headers de autorização
- Tratamento centralizado de erros
- Logging de requisições
- Retry automático em falhas
- Transformação de payloads

## Padrão (Angular 15+)

```typescript
import { Injectable, inject } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent } from '@angular/common/http';

@Injectable()
export class MyInterceptor implements HttpInterceptor {
  intercept(req: HttpRequest<any>, next: HttpHandler) {
    return next.handle(req);
  }
}
```
