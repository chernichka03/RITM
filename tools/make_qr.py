"""Generate a printable QR for the FINAL address of an exhibit page.

Example:
    python tools/make_qr.py "http://192.168.1.100:8000/exhibit.html?id=motorola-advisor"

Requires the optional Python packages qrcode and Pillow.
"""
import sys
from pathlib import Path
from urllib.parse import urlparse


def main():
    if len(sys.argv) != 2:
        print('Использование: python tools/make_qr.py "http://АДРЕС/exhibit.html?id=motorola-advisor"')
        return 2

    address = sys.argv[1].strip()
    parsed = urlparse(address)
    if parsed.scheme not in ('http', 'https') or not parsed.netloc:
        print('Ошибка: укажите полный адрес, начинающийся с http:// или https://')
        return 2

    try:
        import qrcode
    except ImportError:
        print('Для генерации нужен пакет qrcode и Pillow. Пример установки: python -m pip install "qrcode[pil]"')
        return 1

    qr = qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_M, box_size=14, border=4)
    qr.add_data(address)
    qr.make(fit=True)
    output = Path(__file__).resolve().parent.parent / 'qr' / 'exhibit-qr.png'
    qr.make_image(fill_color='#25302b', back_color='white').save(output)
    print(f'Создан QR-код: {output}')
    print(f'Ссылка внутри: {address}')
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
