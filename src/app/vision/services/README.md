# Vision Services

## Responsabilidade

Serviços de visão computacional e processamento facial.

## Serviços Principais

- **FaceTrackerService** - Rastreamento de pontos faciais com MediaPipe
- **BlinkDetectorService** - Detecção e análise de piscadas
- **NoseTrackerService** - Rastreamento específico de nariz
- **CalibrationService** - Calibração inicial da câmera

## Padrão

Todos os serviços devem:
- Usar Web Workers para processamento de vídeo
- Emitir sinais de progresso
- Implementar error handling robusto
- Suportar múltiplas fontes de câmera
