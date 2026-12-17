#!/usr/bin/env python3
"""Self-contained, read-only series demo. Only the explicitly listed assets are served."""
import os, sys
from pathlib import Path

ASSETS={'/':('index.html',), '/demo.js':('series-kit.js','series-bridge.js','demo.js'),
        '/demo.css':('series-kit.css','demo.css')}
TYPES={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8'}
method=os.environ.get('REQUEST_METHOD','GET')
name=ASSETS.get(os.environ.get('PATH_INFO') or '/')
status,ctype,body='404 Not Found','text/plain; charset=utf-8',b'Not found'
if method!='GET':
    status,body='405 Method Not Allowed',b'Read only'
elif name:
    path=Path(name[0])
    status,ctype,body='200 OK',TYPES[path.suffix],b'\n'.join(Path(asset).read_bytes() for asset in name)
sys.stdout.buffer.write(f'Status: {status}\r\nContent-Type: {ctype}\r\n\r\n'.encode()+body)
