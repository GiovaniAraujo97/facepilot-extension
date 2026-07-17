/**
 * FacePilot - Popup Entry Point
 * 
 * Manifest V3 Popup - interface principal exibida ao clicar no ícone da extensão
 * Constraints: ~380x600px, sem background persistente, comunicação via messaging
 */

import { bootstrapApplication } from '@angular/platform-browser';
import { provideAnimations } from '@angular/platform-browser/animations';
import { PopupComponent } from './popup.component';

bootstrapApplication(PopupComponent, {
  providers: [
    provideAnimations(),
    // TODO: Adicionar provedores necessários:
    // - provideHttpClient()
    // - provideRouter(routes)
    // - Serviços customizados
  ],
}).catch((err) => console.error(err));
