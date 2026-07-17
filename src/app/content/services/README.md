# Content Services

## Responsabilidade

Serviços que rodam no contexto de content script.

## Serviços Principais

- **PageAnalysisService** - Análise de página para acessibilidade
- **DOMManipulationService** - Manipulação segura de DOM
- **EventCaptureService** - Captura de eventos de página
- **MessageService** - Comunicação com background

## Padrão

```typescript
@Injectable({ providedIn: 'root' })
export class PageAnalysisService {
  analyzePageAccessibility(): AccessibilityReport {
    const headings = document.querySelectorAll('h1, h2, h3, h4, h5, h6');
    const images = document.querySelectorAll('img');
    
    return {
      headingCount: headings.length,
      imagesWithoutAlt: Array.from(images).filter(img => !img.alt).length,
    };
  }
}
```

## Segurança

- Evitar XSS - não fazer eval ou innerHTML com entrada do usuário
- Validar todas as mensagens do background
- Usar textContent em vez de innerHTML quando possível
