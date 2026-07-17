# Settings Module

## Responsabilidade

Páginas e componentes de configuração da extensão Chrome.

## Estrutura

- **pages/** - Página principal de settings
- **components/** - Componentes específicos de settings

## Funcionalidades

- Configurações gerais
- Configurações de visão (câmera, sensibilidade)
- Configurações de voz (idioma, sensibilidade)
- Configurações de acessibilidade
- Gerenciamento de dados
- Sobre e informações

## Padrão

```typescript
@Component({
  selector: 'fp-settings-page',
  template: `<fp-settings-container></fp-settings-container>`,
})
export class SettingsPageComponent {
  // Página raiz de settings
}
```
