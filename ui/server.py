"""Local UI. Run from the repository root with python -m ui.server."""
import argparse
from dataclasses import dataclass, field
import errno
import json
import math
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import re
import secrets
import select
import socket
import subprocess
import sys
from threading import Event, Lock, Thread
from time import monotonic

if __package__:
    from .build_browser24 import LESSONS, SCRIPT, ai_document, page_template
else:
    from build_browser24 import LESSONS, SCRIPT, ai_document, page_template

try:
    from complexgeo.problem_text import solve_text
    from ui.worker import valid_payload
except ModuleNotFoundError as exc:
    if exc.name not in ("complexgeo", "complexgeo.problem_text"):
        raise
    solve_text = None


HERE = Path(__file__).resolve().parent
STATIC = {"locale.js", "katex.js", "index.html", "style.css", "app.js", "geometry.js", "icons.js",
          "math.js", "expression.js", "tools.js", "help.js", "help_docs.js", "io.js"}
ALLOWED = STATIC | {LESSONS, "ai.html", "Mr.ComplexBash-AI.md"}
MIMES = {".md": "text/plain", ".js": "text/javascript", ".css": "text/css", ".html": "text/html"}
TOKEN = re.compile(r"[a-zA-Z0-9_.-]{1,128}")


def _limits(timeout, max_jobs):
    if timeout is not None and (type(timeout) not in (int, float) or
                                not math.isfinite(timeout) or timeout <= 0):
        raise ValueError("--timeout must be a finite positive number of seconds")
    if max_jobs is not None and (type(max_jobs) is not int or max_jobs <= 0):
        raise ValueError("--max-jobs must be a positive integer")


@dataclass
class _Job:
    process: subprocess.Popen
    start: float
    reason: str = ""
    done: Event = field(default_factory=Event)

    def stop(self, reason):
        # Called under the server lock. The first stop request wins.
        if self.reason or self.done.is_set():
            return False
        self.reason = reason
        if self.process.poll() is None:
            self.process.kill()
        return True


def _disconnected(connection):
    # POST bodies have been read in full. Peek only at the client socket,
    # never select on subprocess pipes (not supported on Windows).
    try:
        readable, _, _ = select.select([connection], [], [], 0)
        return bool(readable) and not connection.recv(1, socket.MSG_PEEK)
    except (OSError, ValueError):
        return True


def _check_result(result):
    if isinstance(result, dict) and "results" in result:
        rows = result["results"]
        if not isinstance(rows, list) or not rows:
            raise ValueError("invalid result list")
        previous = 0
        for row in rows:
            if (not isinstance(row, dict) or type(row.get("line")) is not int
                    or row["line"] <= previous or row.get("kind") not in ("prove", "calculate")
                    or not isinstance(row.get("result"), dict)
                    or not isinstance(row["result"].get("status"), str)):
                raise ValueError("invalid result row")
            previous = row["line"]
        return
    if not isinstance(result, dict) or not isinstance(result.get("status"), str):
        raise ValueError("invalid worker result")


def _stream(process, body, send):
    """Forward progress only. Retain exactly one final frame until exit."""
    with process.stdin:
        process.stdin.write(body)
    final = None
    for line in process.stdout:
        event = json.loads(line)
        if not isinstance(event, dict) or final is not None or not line.endswith(b"\n"):
            raise ValueError("invalid worker stream")
        if "final" in event:
            _check_result(event["final"])
            final = line
        else:
            send(line)
    if final is None:
        raise ValueError("incomplete worker stream")
    process.wait()
    return final


class HTTPServer(ThreadingHTTPServer):
    """Local computations share a limit, including both proof transports."""

    # On Windows SO_REUSEADDR can allow two listeners on the same port.
    allow_reuse_address = sys.platform != "win32"

    def __init__(self, address, handler, *, timeout=None, max_jobs=None):
        _limits(timeout, max_jobs)
        self.job_timeout = timeout  # BaseServer.timeout controls socket acceptance.
        self.max_jobs = max_jobs
        self.lock = Lock()
        self.jobs = {}
        self.cancelled = {}
        self.closing = False
        self.standby = None
        self.preload = False
        self.resident = False
        self.timings = False
        super().__init__(address, handler)

    def _expire(self, now):
        self.cancelled = {k: t for k, t in self.cancelled.items() if t > now}

    def cancel(self, key):
        with self.lock:
            now = monotonic()
            self._expire(now)
            # A cancel request can overtake the initial POST on another socket.
            self.cancelled[key] = now + 30
            job = self.jobs.get(key)
            return job is not None and job.stop("cancel")

    @staticmethod
    def _spawn(*args):
        return subprocess.Popen([sys.executable, "-m", "ui.worker", *args],
                                cwd=HERE.parent, stdin=subprocess.PIPE, stdout=subprocess.PIPE)

    def prepare(self):
        """Import SymPy ahead of a UI request. The default worker still handles only one input."""
        with self.lock:
            if self.closing or self.standby is not None or self.jobs or not solve_text:
                return
            self.preload = True
            try:
                self.standby = self._spawn("--resident" if self.resident else "--standby")
            except OSError:
                pass  # The next request can still start its own worker.

    def _start(self, key, stream):
        with self.lock:
            self._expire(monotonic())
            if self.closing or key in self.cancelled:
                return None, "cancel"
            if key in self.jobs:
                return None, "duplicate"
            if self.max_jobs is not None and len(self.jobs) >= self.max_jobs:
                return None, "busy"
            start = monotonic()
            process, self.standby = self.standby, None
            if process is not None and process.poll() is not None:
                process.communicate()
                process = None
            try:
                if self.resident:
                    if process is None:
                        process = self._spawn("--resident")
                elif process is None:
                    process = self._spawn(*(["--stream"] if stream else []))
                else:
                    # The one-byte transport tag precedes the JSON on the
                    # same buffered pipe. Only the server selects the mode.
                    process.stdin.write(b"S" if stream else b"J")
            except OSError:
                return None, "failed"
            job = self.jobs[key] = _Job(process, start)
            return job, ""

    def _watch(self, job, connection):
        # Independent of reads/writes: SymPy may be silent for the entire run.
        while not job.done.is_set():
            delay = 0.05
            if self.job_timeout is not None:
                delay = min(delay, job.start + self.job_timeout - monotonic())
            if delay <= 0 or (connection is not None and _disconnected(connection)):
                with self.lock:
                    job.stop("timeout" if delay <= 0 else "disconnect")
            if job.reason:
                # A client that stopped reading can also block a progress write.
                if connection is not None and not job.done.wait(0.5):
                    try:
                        connection.shutdown(socket.SHUT_RDWR)
                    except OSError:
                        pass
                return
            job.done.wait(delay)

    def _run_resident(self, key, job, body, send, connection):
        """Lease one child exclusively. Discard it on any incomplete exchange."""
        child = job.process
        watch = Thread(target=self._watch, args=(job, connection), daemon=True)
        output = None
        keep = False
        try:
            watch.start()
            # The HTTP handler has already parsed and re-encoded the payload.
            if b"\n" in body:
                raise ValueError("Invalid JSON frame")
            child.stdin.write((b"S" if send else b"J") + body + b"\n")
            child.stdin.flush()
            if json.loads(child.stdout.readline()) != {"started": True}:
                raise ValueError("Missing start frame")
            job.started = monotonic()
            for line in child.stdout:
                event = json.loads(line)
                if not isinstance(event, dict) or not line.endswith(b"\n"):
                    raise ValueError("Invalid worker frame")
                if "final" in event:
                    _check_result(event["final"])
                    output = line if send else json.dumps(event["final"]).encode("ascii")
                    break
                if not send:
                    raise ValueError("Unexpected progress")
                send(line)
        except (OSError, ValueError, RuntimeError):
            output = None
        finally:
            with self.lock:
                if self.job_timeout is not None and monotonic() - job.start >= self.job_timeout:
                    job.stop("timeout")
                if (output and not job.reason and not self.closing and
                        self.standby is None and child.poll() is None):
                    self.standby = child
                    keep = True
                    job.done.set()
                    self.jobs.pop(key)
            if not keep:
                try:
                    with child:
                        if child.poll() is None:
                            child.kill()
                except OSError:
                    # A killed worker can break the buffered stdin flush.
                    child.wait()
                finally:
                    with self.lock:
                        self.jobs.pop(key)
                        job.done.set()
            if watch.ident is not None:
                watch.join()
        return job.reason or ("" if output else "failed"), output

    def _run(self, key, job, body, send, connection):
        process = job.process
        watch = Thread(target=self._watch, args=(job, connection), daemon=True)
        output = None
        try:
            # Popen.__exit__ closes both pipes and waits, even if a pipe broke.
            with process:
                try:
                    watch.start()
                    if send is not None:
                        output = _stream(process, body, send)
                    else:
                        output, _ = process.communicate(body)
                        _check_result(json.loads(output))
                finally:
                    if process.poll() is None:
                        process.kill()
        except (OSError, ValueError, RuntimeError):
            # Includes a closed HTTP client and a monitor thread failing to start.
            output = None
        finally:
            # Do not release the slot, or publish a final, until the worker has
            # actually exited. Never wait for a process under the admission lock.
            with self.lock:
                if self.job_timeout is not None and monotonic() - job.start >= self.job_timeout:
                    job.stop("timeout")
                self.jobs.pop(key)
                job.done.set()
            if watch.ident is not None:
                watch.join()
        if not output or process.returncode:
            return job.reason or "failed", None
        return job.reason, output

    def calculate(self, key, body, send=None, connection=None):
        streaming = send is not None
        job, reason = self._start(key, streaming)
        if job is not None:
            run = self._run_resident if self.resident else self._run
            reason, output = run(key, job, body, send, connection)
            if self.timings:
                end = monotonic()
                wait = getattr(job, "started", None)
                prefix = f"worker wait {1000*(wait-job.start):.0f} ms, " if wait else ""
                print(f"Mr.ComplexBash {prefix}server total {1000*(end-job.start):.0f} ms", flush=True)
        if reason:
            # Existing JSON cancellations/conflicts and server errors retain
            # their HTTP codes. The UI discards non-2xx bodies, so use its
            # ordinary result shape for configured limits and open streams.
            status, title, message = {
                "cancel": (409, "中断した", "計算を中断した。"),
                "disconnect": (409, "中断した", "接続が切れたため計算を中断した。"),
                "duplicate": (409, "計算中", "同じ番号の計算を実行中。"),
                "busy": (200, "混雑中", "同時実行数の上限に達した。別の計算の終了後に再実行できる。"),
                "timeout": (200, "時間切れ", f"計算時間の上限（{self.job_timeout} 秒）に達した。"),
                "failed": (500, "計算失敗", "計算用プロセスが正常に終了しなかった。"),
            }[reason]
            if not streaming and status != 200:
                return status, b"null"
            if streaming and job:
                message += "途中の座標と条件は未確認。"
            result = dict(status=title, setup=message, pending=[message],
                          coordinates={}, goals=[], assumptions=[], checks=[],
                          seconds=monotonic() - job.start if job else 0)
            output = json.dumps({"final": result} if streaming else result).encode("ascii")
            if streaming:
                output += b"\n"
        if streaming:
            send(output)
            return 200, b""
        return 200, output

    def server_close(self):
        with self.lock:
            self.closing = True
            standby, self.standby = self.standby, None
            jobs = list(self.jobs.values())
            for job in jobs:
                job.stop("cancel")
        if standby is not None:
            with standby:
                if standby.poll() is None:
                    standby.kill()
        for job in jobs:
            job.done.wait()
        super().server_close()


def page():
    """Serve one consistent document even when asset requests are blocked."""
    template = page_template(HERE)
    css = (HERE / "style.css").read_text(encoding="utf-8")
    template = template.replace('<link rel="stylesheet" href="style.css">',
                                f"<style>{css}</style>")

    def embed(match):
        name = match[1]
        if name not in ALLOWED:
            raise ValueError(name)
        script = (HERE / name).read_text(encoding="utf-8")
        if name == LESSONS and "</script" in script.lower():
            raise ValueError("Invalid embedded lesson script")
        return "<script>\n" + script + "\n</script>"

    return SCRIPT.sub(embed, template).encode()


class Handler(BaseHTTPRequestHandler):
    def reply(self, data, mime="application/json", status=200):
        try:
            self.send_response(status)
            self.send_header("Content-Type", mime + "; charset=utf-8")
            self.send_header("Cache-Control", "no-store")
            self.send_header("Content-Length", str(len(data)))
            self.end_headers()
            self.wfile.write(data)
        except ConnectionError:
            pass  # Aborting a fetch can close its socket before /cancel.

    def do_GET(self):
        path = self.path.split("?", 1)[0]
        if path == "/latinmodern.woff":
            return self.reply((HERE / "latinmodern.woff").read_bytes(), "font/woff")
        if path == "/ready":
            self.server.prepare()
            return self.reply(json.dumps(bool(solve_text)).encode())
        filename = "index.html" if path == "/" else path[1:]
        if filename not in ALLOWED or not (HERE / filename).is_file():
            return self.send_error(404)
        asset = HERE / filename
        if filename == "index.html":
            try:
                data = page()
            except (OSError, ValueError):
                return self.reply("UI ファイルが不足している。最新の ui フォルダを確認。".encode(),
                                  "text/plain", 500)
            self.server.prepare()
            return self.reply(data, "text/html")
        if filename == "Mr.ComplexBash-AI.md":
            try:
                data = ai_document(HERE).encode("utf-8")
            except (OSError, ValueError):
                return self.send_error(500, "AI guide sources unavailable")
            return self.reply(data, MIMES[asset.suffix])
        self.reply(asset.read_bytes(), MIMES[asset.suffix])

    def do_POST(self):
        try:
            self._post()
        finally:
            if self.server.preload:
                self.server.prepare()

    def _post(self):
        host = f"{self.server.server_address[0]}:{self.server.server_port}"
        if (self.path not in ("/prove", "/coordinates", "/cancel")
                or self.headers.get("Origin") != "http://" + host
                or self.headers.get_content_type() != "application/json"):
            return self.send_error(403)
        if solve_text is None:
            return self.reply(b'null', status=503)
        try:
            size = int(self.headers.get("Content-Length", "0"))
            if not 0 < size <= 65536:
                raise ValueError
            payload = json.loads(self.rfile.read(size))
            key = self.headers.get("X-Job") or secrets.token_hex(16)
            if self.path == "/cancel":
                key = payload.get("id") if isinstance(payload, dict) else None
            if not isinstance(key, str) or not TOKEN.fullmatch(key):
                raise ValueError
            if self.path == "/cancel":
                return self.reply(json.dumps({"cancelled": self.server.cancel(key)}).encode())
            if not valid_payload(self.path, payload):
                raise ValueError
        except ConnectionError:
            return  # The client aborted while uploading the request.
        except (ValueError, RecursionError):
            return self.send_error(400)
        if self.path == "/prove" and self.headers.get("Accept") == "application/x-ndjson":
            self.close_connection = True
            try:
                self.send_response(200)
                self.send_header("Content-Type", "application/x-ndjson")
                self.send_header("Cache-Control", "no-store")
                self.send_header("Connection", "close")
                self.end_headers()
                self.server.calculate(key, json.dumps(payload).encode("ascii"),
                                      self.wfile.write, self.connection)
            except ConnectionError:
                pass
            return
        status, data = self.server.calculate(key, json.dumps(payload).encode("ascii"),
                                             connection=self.connection)
        self.reply(data, status=status)


def open_server(first=8713, *, timeout=None, max_jobs=None):
    """Bind before opening the browser. Never terminate another process."""
    for port in range(first, min(first + 20, 65536)):
        try:
            return HTTPServer(("127.0.0.1", port), Handler, timeout=timeout, max_jobs=max_jobs)
        except OSError as exc:
            if exc.errno not in (errno.EADDRINUSE, errno.EACCES):
                raise
    raise OSError("No available Mr.ComplexBash port. Close previous servers and retry.")


def main(argv=None):
    import webbrowser

    parser = argparse.ArgumentParser(description="Mr.ComplexBash local UI")
    parser.add_argument("--open", action="store_true", help="open the local page in a browser")
    parser.add_argument("--timeout", type=float, metavar="SECONDS",
                        help="positive time limit per calculation, including worker startup (default: unlimited)")
    parser.add_argument("--max-jobs", type=int, metavar="N",
                        help="positive limit on simultaneous proofs and coordinate jobs (default: unlimited)")
    parser.add_argument("--resident", action="store_true",
                        help="reuse one idle Python worker between local requests")
    parser.add_argument("--timings", action="store_true",
                        help="print local request timings without input or result data")
    args = parser.parse_args(argv)
    try:
        _limits(args.timeout, args.max_jobs)
    except ValueError as error:
        parser.error(str(error))
    with open_server(timeout=args.timeout, max_jobs=args.max_jobs) as server:
        server.resident = args.resident
        server.timings = args.timings
        server.prepare()
        url = f"http://127.0.0.1:{server.server_port}/"
        if server.server_port != 8713:
            print("Port 8713 busy. Autosave is separate on this port. Export JSON with Ctrl+S.")
        limit = f"{args.timeout:g} s" if args.timeout is not None else "unlimited"
        print(f"Calculation timeout: {limit}, max jobs: {args.max_jobs or 'unlimited'}")
        print("Mr.ComplexBash", url, flush=True)
        if args.open:
            webbrowser.open(url)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    main()
