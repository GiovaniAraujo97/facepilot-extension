# Popup Pages

## Responsabilidade

Página principal do popup da extensão.

## Página Principal

```typescript
@Component({
  selector: 'fp-popup-page',
  template: `
    <div class="popup-container">
      <fp-popup-header></fp-popup-header>
      <fp-popup-status></fp-popup-status>
      <fp-popup-actions></fp-popup-actions>
      <fp-popup-footer></fp-popup-footer>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PopupPageComponent {
  // Componente root do popup
}
```

## Restrições de Tamanho

- Largura: ~380px
- Altura: ~600px (máxima)
- Sem scrolling infinito
