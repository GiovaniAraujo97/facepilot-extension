# Popup Module

## Responsabilidade

Interface principal do popup da extensão Chrome (Manifest V3). Tela inicial que o usuário vê ao clicar no ícone da extensão.

## Estrutura

- **pages/** - Página principal do popup
- **components/** - Componentes específicos do popup

## Funcionalidades Planejadas

- Status de rastreamento (ativo/inativo)
- Início rápido
- Acesso a settings
- Feedback visual de funcionamento
- Indicadores de câmera e microfone
- Histórico rápido

## Constraints Manifest V3

- Tamanho limitado (380x600px típico)
- Sem background persistente (serviço worker)
- Comunicação via postMessage
- Storage local/sync
