# FacePilot Native Host (Windows)

Este diretório contém o host nativo que permite que a extensão Chrome mova o cursor do Windows e execute cliques.

## Arquivos

- `facepilot_native_host.py`: implementação Python do host nativo.
- `facepilot_native_host.cmd`: wrapper Windows para executar o script Python.
- `com.facepilot.native.json`: manifesto do host nativo que o Chrome usa para localizar o host.
- `test_native_host.py`: script de teste local para validar o protocolo JSON + stdio.
- `INSTALLATION.md`: instruções de instalação e registro.

## Uso

1. Copie `com.facepilot.native.json` para o diretório de hosts nativos do Chrome.
2. Garanta que `facepilot_native_host.cmd` exista no mesmo diretório e seja executável.
3. Recarregue a extensão no Chrome.
4. Use o script de teste para verificar a comunicação.
