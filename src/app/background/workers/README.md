# Background Workers

## Responsabilidade

Web Workers para processamento pesado no background, liberando o thread principal.

## Workers Planejados

- **VideoProcessingWorker** - Processamento de frames de vídeo
- **AudioProcessingWorker** - Processamento de áudio
- **DataAnalysisWorker** - Análise de dados coletados
- **ComputationWorker** - Cálculos matemáticos complexos

## Padrão

```typescript
// background/workers/video-processing.worker.ts
self.onmessage = (event: MessageEvent<VideoFrame>) => {
  const result = processVideo(event.data);
  self.postMessage(result);
};

// Uso em serviço
const worker = new Worker(
  new URL('./video-processing.worker', import.meta.url),
  { type: 'module' }
);
```

## Considerações

- Web Workers são thread-safe
- Comunicação via postMessage
- Sem acesso direto a DOM
- Bom para MediaPipe e Web Speech API
