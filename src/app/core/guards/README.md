# Core Guards

## Responsabilidade

Route guards e validadores de acesso para proteger rotas e funcionalidades.

## Tipos de Guards

- **CanActivate** - Autorização para ativar rotas
- **CanDeactivate** - Proteção contra navegação sem salvar
- **Resolve** - Pré-carregamento de dados antes da ativação

## Padrão Funcional (Angular 15+)

```typescript
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  return auth.isAuthenticated();
};
```
