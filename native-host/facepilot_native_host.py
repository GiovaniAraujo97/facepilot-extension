#!/usr/bin/env python3
import ctypes
import json
import struct
import sys


USER32 = ctypes.windll.user32
USER32.SetCursorPos.argtypes = (ctypes.c_int, ctypes.c_int)
USER32.mouse_event.argtypes = (ctypes.c_uint, ctypes.c_uint, ctypes.c_uint, ctypes.c_uint, ctypes.c_uint)

MOUSEEVENTF_LEFTDOWN = 0x0002
MOUSEEVENTF_LEFTUP = 0x0004
MOUSEEVENTF_RIGHTDOWN = 0x0008
MOUSEEVENTF_RIGHTUP = 0x0010


def read_message():
    raw_length = sys.stdin.buffer.read(4)
    if len(raw_length) == 0:
        return None
    if len(raw_length) < 4:
        raise EOFError('Mensagem nativa incompleta')

    message_length = struct.unpack('<I', raw_length)[0]
    message_bytes = sys.stdin.buffer.read(message_length)
    return json.loads(message_bytes.decode('utf-8'))


def send_message(message):
    encoded = json.dumps(message).encode('utf-8')
    sys.stdout.buffer.write(struct.pack('<I', len(encoded)))
    sys.stdout.buffer.write(encoded)
    sys.stdout.buffer.flush()


def get_screen_size():
    return USER32.GetSystemMetrics(0), USER32.GetSystemMetrics(1)


def normalize_coordinate(value, max_value):
    if isinstance(value, (int, float)) and 0 <= value <= 1:
        return int(round(value * max_value))
    return int(round(value))


def move_cursor(x, y):
    screen_width, screen_height = get_screen_size()
    target_x = normalize_coordinate(x, screen_width)
    target_y = normalize_coordinate(y, screen_height)
    USER32.SetCursorPos(target_x, target_y)
    return target_x, target_y


def click(button):
    if button == 0:
        USER32.mouse_event(MOUSEEVENTF_LEFTDOWN, 0, 0, 0, 0)
        USER32.mouse_event(MOUSEEVENTF_LEFTUP, 0, 0, 0, 0)
    elif button == 2:
        USER32.mouse_event(MOUSEEVENTF_RIGHTDOWN, 0, 0, 0, 0)
        USER32.mouse_event(MOUSEEVENTF_RIGHTUP, 0, 0, 0, 0)
    else:
        raise ValueError(f'Botão de mouse não suportado: {button}')


def handle_message(message):
    if not isinstance(message, dict) or 'type' not in message:
        return {'success': False, 'error': 'Mensagem inválida'}

    payload = message.get('payload', {}) or {}
    message_type = message['type']

    if message_type == 'FACE_MOVE':
        x = payload.get('x')
        y = payload.get('y')
        if x is None or y is None:
            return {'success': False, 'error': 'Payload FACE_MOVE precisa de x e y'}

        target_x, target_y = move_cursor(x, y)
        return {'success': True, 'type': 'FACE_MOVE', 'x': target_x, 'y': target_y}

    if message_type == 'FACE_CLICK':
        x = payload.get('x')
        y = payload.get('y')
        button = payload.get('button')
        if x is None or y is None or button is None:
            return {'success': False, 'error': 'Payload FACE_CLICK precisa de x, y e button'}

        move_cursor(x, y)
        click(button)
        return {'success': True, 'type': 'FACE_CLICK', 'button': button}

    if message_type == 'PING':
        return {'success': True, 'type': 'PING'}

    return {'success': False, 'error': f'Tipo desconhecido: {message_type}'}


def main():
    try:
        while True:
            message = read_message()
            if message is None:
                break

            response = handle_message(message)
            send_message(response)
    except Exception as error:
        send_message({'success': False, 'error': str(error)})


if __name__ == '__main__':
    main()
