import json
import struct
import subprocess
import sys
from pathlib import Path

SCRIPT_DIR = Path(__file__).resolve().parent
HOST_SCRIPT = SCRIPT_DIR / 'facepilot_native_host.py'

if not HOST_SCRIPT.exists():
    raise FileNotFoundError(f'Host script não encontrado: {HOST_SCRIPT}')

process = subprocess.Popen(
    [sys.executable, str(HOST_SCRIPT)],
    stdin=subprocess.PIPE,
    stdout=subprocess.PIPE,
    stderr=subprocess.PIPE
)

message = {"type": "PING"}
encoded = json.dumps(message).encode('utf-8')
process.stdin.write(struct.pack('<I', len(encoded)))
process.stdin.write(encoded)
process.stdin.flush()

raw_length = process.stdout.read(4)
if raw_length:
    length = struct.unpack('<I', raw_length)[0]
    response = process.stdout.read(length)
    print('Resposta do host nativo:', response.decode('utf-8'))
else:
    print('Nenhuma resposta recebida do host nativo')

process.kill()
