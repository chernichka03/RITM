"""Read the actual offline catalog from the JavaScript data module for integrity tests."""
import json
from pathlib import Path


def load_catalog(root: Path):
    source = (root / 'data/exhibits.js').read_text(encoding='utf-8')
    prefix = 'window.RITM_CATALOG = '
    if prefix not in source:
        raise ValueError('Cannot find window.RITM_CATALOG assignment')
    payload = source.split(prefix, 1)[1].strip().removesuffix(';')
    return json.loads(payload)
