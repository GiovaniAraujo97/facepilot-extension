# Instalação do Host Nativo FacePilot (Windows)

Este documento descreve como registrar o host nativo para que a extensão Chrome possa se comunicar com ele.

## Passo 1: Validar a localização do arquivo Python

O arquivo do host nativo está em:

- `native-host/facepilot_native_host.py`

Ele deve ser um script Python executável no Windows.

## Passo 2: Registrar o arquivo JSON do host nativo

O manifest do host nativo está em:

- `native-host/com.facepilot.native.json`

Copie este arquivo para o diretório de hosts nativos do Chrome no Windows.

### Local padrão do Chrome (usuário atual):

- `%LOCALAPPDATA%\\Google\\Chrome\\User Data\\NativeMessagingHosts\\com.facepilot.native.json`

### Local padrão do Chrome (todos os usuários):

- `%PROGRAMDATA%\\Google\\Chrome\\NativeMessagingHosts\\com.facepilot.native.json`

> O manifesto aponta para `native-host/facepilot_native_host.cmd`, que invoca o script Python no Windows. Se você mover o diretório, atualize o caminho no JSON.

> Use apenas um desses caminhos.

## Passo 3: Validar o caminho do Python

O manifest usa o campo `path` para o script Python. O caminho absoluto atual é:

- `C:\\giovani\\workspace\\facepilot\\extension\\native-host\\facepilot_native_host.py`

Se você usar um ambiente Python diferente ou mover o arquivo, atualize `path` no JSON.

## Passo 4: Testar o host nativo manualmente

No PowerShell, execute:

```powershell
python .\\native-host\\facepilot_native_host.py
```

Isso não deve produzir saída visível. Ele apenas aguardará mensagens pelo stdin.

Para testar via comunicação nativa, use o script auxiliar abaixo.

## Passo 5: Teste rápido via script Python

Crie um arquivo `native-host/test_native_host.py` com o conteúdo:

```python
import json
import struct
import subprocess

process = subprocess.Popen(
    ["python", "facepilot_native_host.py"],
    stdin=subprocess.PIPE,
    stdout=subprocess.PIPE,
    stderr=subprocess.PIPE,
    text=False
)

message = {"type": "PING"}
payload = json.dumps(message).encode('utf-8')
process.stdin.write(struct.pack('<I', len(payload)))
process.stdin.write(payload)
process.stdin.flush()

raw_length = process.stdout.read(4)
if raw_length:
    length = struct.unpack('<I', raw_length)[0]
    response = process.stdout.read(length)
    print('Resposta:', response)

process.kill()
```

Execute no diretório `native-host`:

```powershell
python .\\test_native_host.py
```

## Passo 6: Conceder permissão ao Chrome

A extensão precisa do scope `nativeMessaging`, que já está configurado em `public/manifest.json`.

## Passo 7: Recarregar a extensão no Chrome

1. Abra `chrome://extensions`
2. Ative o `Modo do desenvolvedor`
3. Carregue a extensão desempaquetada apontando para `dist/` ou `public/`
4. Recarregue a extensão após copiar o manifest do native host para o local correto

## Observação importante

- O Chrome só encontrará o host nativo se o arquivo JSON estiver em um dos diretórios de registro válidos e se o caminho `path` apontar para um arquivo executável.
- Se estiver usando outro navegador baseado no Chromium, o diretório de hosts nativos pode ser ligeiramente diferente.
