"""Serve the browser-based React dashboard (no Node.js required)."""

import http.server
import socket
import socketserver
import subprocess
import shutil
import sys
import webbrowser
from pathlib import Path

DEFAULT_PORT = 3000
DIR = Path(__file__).resolve().parent / "dashboard-react"


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(DIR), **kwargs)

    def log_message(self, format, *args):
        if args and "404" in str(args[1]) and "favicon" in str(args[0]):
            return
        super().log_message(format, *args)


class ReusableTCPServer(socketserver.TCPServer):
    allow_reuse_address = True


def is_port_in_use(port: int) -> bool:
    """Check whether a TCP port is already bound."""
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
        sock.settimeout(0.5)
        return sock.connect_ex(("127.0.0.1", port)) == 0


def find_available_port(start: int = DEFAULT_PORT, attempts: int = 10) -> int:
    """Return the first available port in the range start..start+attempts-1."""
    for port in range(start, start + attempts):
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
            try:
                sock.bind(("", port))
                return port
            except OSError:
                continue
    raise OSError(f"No free port found in range {start}-{start + attempts - 1}")


def prepare_data() -> None:
    """Refresh JSON data used by the React dashboard."""
    root = Path(__file__).parent
    subprocess.run([sys.executable, str(root / "prepare_dashboard_data.py")], check=True)

    src = root / "dashboard-ui" / "public" / "data"
    dest = DIR / "data"
    if src.exists():
        shutil.copytree(src, dest, dirs_exist_ok=True)


def main() -> None:
    prepare_data()

    if is_port_in_use(DEFAULT_PORT):
        url = f"http://localhost:{DEFAULT_PORT}"
        print(f"\n  Port {DEFAULT_PORT} is already in use.")
        print(f"  Dashboard is likely already running — open: {url}\n")
        print("  If the page does not load, close the other server and run this again.\n")
        webbrowser.open(url)
        return

    port = find_available_port(DEFAULT_PORT)
    if port != DEFAULT_PORT:
        print(f"  Note: using port {port} instead of {DEFAULT_PORT}.")

    with ReusableTCPServer(("", port), Handler) as httpd:
        url = f"http://localhost:{port}"
        print(f"\n  React Dashboard running at {url}")
        print("  Press Ctrl+C to stop.\n")
        webbrowser.open(url)
        httpd.serve_forever()


if __name__ == "__main__":
    main()
