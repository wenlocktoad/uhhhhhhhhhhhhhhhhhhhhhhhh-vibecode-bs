"""Re-export the sprite PNGs after editing an SVG in client/public/sprites.

Run from the repo root:  python tools/export_server.py
Then open http://localhost:8766/tools/export.html (writes name.png and name@2x.png next to each SVG).
"""
import http.server
import json
import os
import urllib.parse

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
SPRITES = os.path.join(ROOT, "client", "public", "sprites")


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **kw):
        super().__init__(*a, directory=ROOT, **kw)

    def do_GET(self):
        if self.path == "/list":
            files = []
            for d, _, names in os.walk(SPRITES):
                for n in sorted(names):
                    if n.endswith(".svg"):
                        files.append(os.path.relpath(os.path.join(d, n), SPRITES).replace("\\", "/"))
            body = json.dumps(files).encode()
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(body)
            return
        super().do_GET()

    def do_POST(self):
        q = urllib.parse.urlparse(self.path)
        if q.path != "/save":
            self.send_error(404)
            return
        rel = urllib.parse.parse_qs(q.query).get("path", [""])[0]
        dest = os.path.abspath(os.path.join(SPRITES, rel))
        # only allow writing PNGs inside the sprites folder
        if not dest.startswith(SPRITES + os.sep) or not dest.endswith(".png"):
            self.send_error(400, "bad path")
            return
        data = self.rfile.read(int(self.headers["Content-Length"]))
        with open(dest, "wb") as f:
            f.write(data)
        self.send_response(204)
        self.end_headers()


if __name__ == "__main__":
    http.server.ThreadingHTTPServer(("127.0.0.1", 8766), Handler).serve_forever()
