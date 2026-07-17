# Background Services

## Responsabilidade

Serviços que rodam no background (service worker).

## Serviços Principais

- **ExtensionStorageService** - Persistência de dados
- **MessageBridgeService** - Comunicação com content scripts e popup
- **SyncService** - Sincronização de dados
- **EventListenerService** - Listeners de eventos globais
- **CacheService** - Cache persistente

## Padrão

```typescript
@Injectable({ providedIn: 'root' })
export class ExtensionStorageService {
  async saveSettings(settings: AppSettings): Promise<void> {
    await chrome.storage.sync.set({ settings });
  }

  async loadSettings(): Promise<AppSettings> {
    const { settings } = await chrome.storage.sync.get('settings');
    return settings;
  }
}
```

## Chrome Storage API

- `chrome.storage.sync` - Sincroniza com conta Google
- `chrome.storage.local` - Apenas local
- `chrome.storage.managed` - Políticas corporativas
