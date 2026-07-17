# Shared Interfaces

## Responsabilidade

Interfaces e tipos TypeScript compartilhados entre múltiplos módulos.

## Categorias

- Modelos de API
- Contratos de componentes
- Tipos de evento
- Configurações comuns

## Exemplo

```typescript
export interface IEntity {
  id: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IUser extends IEntity {
  name: string;
  email: string;
}
```

## Interfaces Planejadas

- IEntity (base)
- IUser
- ISettings
- INotification
- IError
