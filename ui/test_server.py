"""Local HTTP contract, actual symbolic adapter and subprocess cancellation."""
from concurrent.futures import ThreadPoolExecutor
import http.client
import json
import subprocess
import sys
import threading
import unittest
from unittest.mock import patch

from ui import server, worker


TRIANGLE = "triangle A B C\nH = orthocenter A B C\nX = reflect H BC"


class Contract(unittest.TestCase):
    def setUp(self):
        self.http = server.HTTPServer(("127.0.0.1", 0), server.Handler)
        self.addCleanup(self.http.server_close)
        threading.Thread(target=self.http.serve_forever, args=(0.01,), daemon=True).start()
        self.addCleanup(self.http.shutdown)

    def request_ui(self, path, body=None, origin=None, job=None):
        headers = {"Content-Type": "application/json",
                   "Origin": origin or f"http://127.0.0.1:{self.http.server_port}"}
        if job:
            headers["X-Job"] = job
        conn = http.client.HTTPConnection(*self.http.server_address, timeout=15)
        try:
            conn.request("GET" if body is None else "POST", path, body, headers)
            res = conn.getresponse()
            return res.status, res.read()
        finally:
            conn.close()

    @patch.object(server, "solve_text", None)
    def test_disconnected(self):
        self.assertEqual(self.request_ui("/ready"), (200, b"false"))
        self.assertEqual(self.request_ui("/prove", b'""')[0], 503)
        self.assertIn(b"Mr.ComplexBash", self.request_ui("/")[1])
        self.assertEqual(self.request_ui("/worker.py")[0], 404)

    def test_occupied_port(self):
        with server.open_server(self.http.server_port) as other:
            self.assertNotEqual(self.http.server_port, other.server_port)
            self.assertEqual(other.server_address[0], "127.0.0.1")
            self.assertEqual(self.request_ui("/ready")[0], 200)

    def test_page_has_all_assets(self):
        status, data = self.request_ui("/")
        self.assertEqual(status, 200)
        self.assertIn(b'<svg id="geoMark"', data)
        self.assertNotIn(b'<script src=', data)
        self.assertNotIn(b'rel="stylesheet"', data)
        for name in server.STATIC - {"index.html"}:
            self.assertIn((server.HERE / name).read_bytes().replace(b"\r\n", b"\n"), data)

    def test_contract(self):
        source = "cyclic A B C D\norder A B C D\nP = inc B C D\ndraw AB\nprove rect P Q R S"
        status, data = self.request_ui("/prove", json.dumps(source))
        self.assertEqual(status, 200)
        self.assertEqual(json.loads(data), server.solve_text(source))
        self.assertEqual(self.request_ui("/ready"), (200, b"true"))

    def test_successful_proof(self):
        source = TRIANGLE + "\nprove on_circle X (ABC)"
        status, data = self.request_ui("/prove", json.dumps(source), job="job-001")
        result = json.loads(data)
        self.assertEqual(status, 200)
        self.assertEqual(result["status"], "証明済み")
        self.assertEqual(result["coordinates"]["H"], "a + b + c")
        self.assertIn(r"\frac", result["latex"]["X"])
        self.assertEqual(result["pending"], [])
        self.assertTrue(result["checks"])

    def test_selected_coordinates_without_proof(self):
        query = dict(source=TRIANGLE, names=["H"])
        status, data = self.request_ui("/coordinates", json.dumps(query))
        body = json.loads(data)
        self.assertEqual(status, 200)
        self.assertEqual(body["status"], "座標計算済み")
        self.assertEqual(body["goals"], [])
        self.assertEqual(body["latex"], {"H": "a + b + c"})

    def test_contact_coordinates(self):
        source = "triangle A B C\nw = centered A B\nP = dilate B A 2\nT U = contacts w P left right"
        for names in ([], ["T"]):
            status, raw = self.request_ui("/coordinates", json.dumps(dict(source=source, names=names)))
            self.assertEqual(status, 200)
            data = json.loads(raw)
            self.assertEqual(set(data["coordinates"]), set(names or "ABCPTU"))
            self.assertEqual(data["goals"], [])

    def test_reject(self):
        for path, body in [("/prove", "[]"), ("/coordinates", '{"source":"X","names":[1]}'),
                           ("/cancel", '{"id":""}')]:
            self.assertEqual(self.request_ui(path, body)[0], 400)
        self.assertEqual(self.request_ui("/prove", '""', "http://example.org")[0], 403)

    def test_cancel(self):
        real_popen = subprocess.Popen
        launched = threading.Event()

        def slow_job(_cmd, **options):
            child = real_popen([sys.executable, "-c", "import time;time.sleep(20)"], **options)
            launched.set()
            return child

        with patch.object(server.subprocess, "Popen", slow_job), ThreadPoolExecutor(1) as executor:
            first = executor.submit(self.request_ui, "/prove", '""', job="job-42")
            self.assertTrue(launched.wait(5))
            self.assertEqual(self.request_ui("/ready"), (200, b"true"))
            self.assertEqual(self.request_ui("/prove", '""', job="job-42")[0], 409)
            self.assertEqual(self.request_ui("/cancel", '{"id":"job-42"}'),
                             (200, b'{"cancelled": true}'))
            self.assertEqual(first.result(timeout=5)[0], 409)
            self.assertFalse(self.http.jobs)

    def test_cancel_can_arrive_first(self):
        self.request_ui("/cancel", '{"id":"job-2"}')
        self.assertEqual(self.request_ui("/prove", '""', job="job-2")[0], 409)


class Coordinates(unittest.TestCase):
    def test_unverified_root_order(self):
        result = worker.compute(dict(source="triangle A B C\nI = inc A B C\nprove", names=[]))
        self.assertEqual(result["status"], "追加条件付きで座標計算済み")
        self.assertIn("他の円周順は未検証", " ".join(result["pending"]))
        self.assertIn("s_{A}", result["latex"]["I"])
        self.assertEqual(result["goals"], [])

    def test_invalid_geometry(self):
        result = worker.compute(dict(source="point A\nl = line A A", names=["A"]))
        self.assertEqual(result["status"], "構成不能")
        self.assertIn("2行目", " ".join(result["pending"]))

    def test_aliases_and_rotation(self):
        result = worker.compute(dict(source="point A'\npoint B\nX = rotate A' B 60", names=[]))
        self.assertIn("A'", result["latex"]["X"])
        self.assertIn(r"\sqrt{3}", result["latex"]["X"])

    def test_distinct_labels(self):
        # Different names are never coalesced during presentation.
        self.assertIn("+", worker._latex("(P' + P′)/2"))
        self.assertNotEqual(worker._latex("a"), worker._latex("a_"))
        self.assertNotEqual(worker._latex("i"), worker._latex("I"))

    def test_expression_syntax(self):
        with self.assertRaises(ValueError):
            worker._latex("f(1)")
