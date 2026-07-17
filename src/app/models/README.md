# Models

## Responsabilidade

Modelos de dados globais e compartilhados entre todos os módulos.

## Categorias

- **types/** - Tipos TypeScript globais
- **interfaces/** - Interfaces compartilhadas
- **enums/** - Enumerações globais
- **constants/** - Constantes de domínio

## Exemplo de Organização

```
models/
├── types/
│   └── app-settings.types.ts
├── interfaces/
│   └── extension.interfaces.ts
├── enums/
│   ├── feature-status.enum.ts
│   └── user-role.enum.ts
└── constants/
    └── app.constants.ts
```

## Importações

Modelos globais podem ser importados de qualquer lugar:

```typescript
import { AppSettings } from '@app/models/types/app-settings.types';
```
