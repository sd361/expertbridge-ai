"""Generate the static install link locally. Build-only dependency: reportlab."""
from pathlib import Path
import re
import sys
from reportlab.graphics.barcode.qrencoder import QRCode, QRErrorCorrectLevel

origin, output = sys.argv[1:]
if not re.fullmatch(r'https://[a-z0-9.-]+', origin):
    raise ValueError("Supply an HTTPS origin without a path")
qr = QRCode(None, QRErrorCorrectLevel.M)
qr.addData(origin + '/install.html')
qr.make()
n = qr.getModuleCount()
lines = []
for row in range(n):
    col = 0
    while col < n:
        if not qr.isDark(row, col):
            col += 1
            continue
        start = col
        while col < n and qr.isDark(row, col):
            col += 1
        lines.append(f'M{start+4} {row+4}h{col-start}v1H{start+4}z')
Path(output).write_text(
    f'<svg xmlns="http://www.w3.org/2000/svg" data-origin="{origin}" viewBox="0 0 {n+8} {n+8}" shape-rendering="crispEdges">'
    f'<rect width="100%" height="100%" fill="white"/><path fill="#0e263d" d="{"".join(lines)}"/></svg>\n'
)
