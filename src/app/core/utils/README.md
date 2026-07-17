# Core Utils

## Responsabilidade

Funções utilitárias puras e reutilizáveis que não pertencem a nenhum serviço específico.

## Categorias

- Formatação de dados
- Transformações de tipos
- Validações
- Cálculos matemáticos
- Manipulação de strings

## Exemplo

```typescript
// utils/math.utils.ts
export function calculateDistance(x1: number, y1: number, x2: number, y2: number): number {
  return Math.sqrt(Math.pow(x2 - x1, 2) + Math.pow(y2 - y1, 2));
}

// utils/validation.utils.ts
export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
```
