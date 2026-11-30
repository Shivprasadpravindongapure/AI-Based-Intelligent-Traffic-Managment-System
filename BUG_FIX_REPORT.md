# 🛠️ Bug Fix Report — TASK 3

**Date:** 2026-11-30  
**Scope:** Targeted bug fixes across Python FastAPI, Node.js Signal Engine, and React Frontend (no architecture redesign, no feature removal, no long-running servers started).

---

## 1. Summary of Fixed Bugs

### Fix 1 — Emergency Confidence Scale Mismatch & Falsy-Zero Bug
- **File & Function:** `backend/node/server.js` → `handleAiMode()`
- **Root Cause:** Python sends `ambulance_conf` on a `0–99` scale. Node initialized `conf: detections[l].confidence || 0.9`, so a `0` confidence (falsy) fell back to `0.9` (0–1 scale), corrupting the `q.conf > engine.activeEmergency.conf + 15` preemption check.
- **Change:** Replaced `|| 0.9` with `?? 0`, added `'Fire Brigade'` (400) and `'Police'` (300) bonuses in `handleAiMode()`, and coerced `ambulance_conf` with `Number(...) || 0` in `POST /detections`.
- **Test:** `backend/node/server.test.js` (`emergency confidence uses 0-100 scale without 0.9 falsy-zero fallback`) — **PASSED**.

### Fix 2 — Stale or Invalid Detection Data Handling
- **File & Function:** `backend/node/server.js` → `POST /detections`, `expireStaleDetections()`, `runTick()`
- **Root Cause:** `detections[l]` had no timestamp or expiration, so if Python went offline or stopped syncing, Node kept scheduling on stale vehicle counts and stale emergency flags indefinitely. `POST /detections` also accepted missing/invalid bodies without validation.
- **Change:** Added `lastUpdated` and `stale` fields to `detections[l]`, added `400` validation on `POST /detections`, and added `expireStaleDetections(now, DETECTION_STALE_MS=5000)` inside `runTick()` to clear stale counts/emergencies and report `staleLanes` in `state_update`.
- **Test:** `backend/node/server.test.js` (`expireStaleDetections clears stale vehicle and emergency data`) — **PASSED**.

### Fix 3 — Socket.IO Duplicate Connections & React Lifecycle Cleanup
- **Files & Functions:**
  - `traffic-system/src/socket.js` (new): `acquireSocket()`, `releaseSocket()`
  - `traffic-system/src/components/NavigationNew.jsx` → `Navigation()`
  - `traffic-system/src/pages/TrafficSimulationNew.jsx` → `TrafficSimulation()`
  - `traffic-system/src/pages/AdminDashboard.jsx` → `AdminDashboard()`
  - `traffic-system/src/pages/ComparisonPage.jsx` → `ComparisonPage()`
- **Root Cause:** `TrafficSimulationNew.jsx` and `NavigationNew.jsx` created module-level `io('http://localhost:5000')` connections on import, while `AdminDashboard.jsx` and `ComparisonPage.jsx` each opened additional `io()` instances—causing duplicate Socket.IO connections per page load and module-load side effects.
- **Change:** Created a reference-counted shared Socket.IO client in `traffic-system/src/socket.js` (`autoConnect: false`), acquired inside `useEffect` and cleanly unsubscribed/released on unmount across all four components.
- **Test:** `npm run build` in `traffic-system/` (`vite build`, 77 modules transformed) — **PASSED**.

### Fix 4 — Incorrect Signal Countdown Maximum
- **File & Function:** `traffic-system/src/pages/TrafficSimulationNew.jsx` → `SignalRing()`
- **Root Cause:** `maxTime` was hardcoded to `30` for `GREEN`, even though Node's dynamic green time can assign up to `35s` (and Static mode up to `120s`), causing the SVG progress ring to overflow.
- **Change:** Updated `maxTime` to `signal === 'GREEN' ? Math.max(35, timer) : signal === 'YELLOW' ? 4 : 1`.

### Fix 5 — Blob URL Memory Leak on Unmount
- **Files & Functions:**
  - `traffic-system/src/pages/TrafficSimulationNew.jsx` → frame-polling `useEffect`
  - `traffic-system/src/pages/AdminDashboard.jsx` → frame-polling `useEffect`
- **Root Cause:** In-flight `fetch()` calls could resolve after component unmount and create `URL.createObjectURL(blob)` URLs that were never revoked.
- **Change:** Added a `cancelled` flag inside `useEffect`; if unmounted before completion, newly created blob URLs are immediately revoked via `URL.revokeObjectURL(url)`.

### Fix 6 — Python Background Task Lifecycle
- **File & Function:** `backend/python/main.py` → `lifespan()`, `__main__`
- **Root Cause:** Background camera and sync tasks were created via `asyncio.create_task()` before `uvicorn.Server(config).serve()`, instead of using FastAPI's `lifespan` lifecycle, and `cv2.VideoCapture` / `ThreadPoolExecutor` were never released on shutdown.
- **Change:** Moved task creation and graceful cancellation into `@asynccontextmanager async def lifespan(app: FastAPI)`, added `try...finally` cleanup (`cap.release()`, `executor.shutdown(wait=False)`) in `process_camera_async()`, and switched `__main__` to `uvicorn.run(app, ...)`.
- **Test:** `backend/python/test_main.py` (`test_fastapi_lifespan_configured`) — **PASSED**.

### Fix 7 — Slow AI Mode Frame Capture & Priority Weight Mismatch
- **File & Functions:** `backend/python/main.py` → `process_frame()`, `process_camera_async()`, `calculate_priority_score()`
- **Root Cause:**
  1. `yolo_model(frame, ...)` ran on full native video resolution on CPU and `MIN_PROC_INTERVAL = 0.1` + `frame_idx % 3 != 0` throttled frame throughput.
  2. `ThreadPoolExecutor(max_workers=2)` allowed concurrent inference races on the same lane.
  3. `calculate_priority_score()` checked `"Fire_Brigade"` (underscore), missing `"Fire Brigade"` (space) produced by `em_type.replace("_", " ").title()`.
- **Change:** Added `imgsz=480` to `yolo_model(...)`, lowered `MIN_PROC_INTERVAL` to `0.03`, set `max_workers=1` per lane, and added `"Fire Brigade": 400` to `weights`.
- **Test:** `backend/python/test_main.py` (`test_fire_brigade_and_police_priority_weights`) — **PASSED**.

### Fix 8 — Silent Python-to-Node Communication Errors
- **File & Function:** `backend/python/main.py` → `sync_to_node_async()`
- **Root Cause:** `except Exception: pass` silently swallowed all HTTP/connection errors.
- **Change:** Added throttled error logging (logs first failure and every 10th consecutive failure, plus non-200 HTTP statuses and recovery notice) while preserving `asyncio.CancelledError` propagation.

### Fix 9 — Dependency Version Consistency
- **File:** `backend/python/requirements.txt`
- **Root Cause:** Unpinned dependencies risked breaking changes on fresh installs.
- **Change:** Added compatible lower/upper bounds (`fastapi>=0.104.1,<1.0.0`, `uvicorn[standard]>=0.24.0,<1.0.0`, `opencv-python-headless>=4.8.0`, `ultralytics>=8.0.0`, `aiohttp>=3.9.0`, `python-dotenv>=1.0.0`, `numpy>=1.26.0`).

---

## 2. Note on Input Videos
Your existing four videos in `traffic-system/public/` (`north.mp4`, `east.mp4`, `south.mp4`, `west.mp4`) were left untouched (`*.mp4` is also ignored by `.gitignore`). Note that `east.mp4` and `south.mp4` are currently identical byte-size files (`1,784,945` bytes) — if you want distinct traffic patterns on East and South, replace either file locally with a different 4-lane traffic clip.

---

## 3. Test Verification Results (No Servers Left Running)

| Check | Command | Result |
|---|---|---|
| Node.js unit tests | `node --test server.test.js` | **3/3 passed** |
| Python unit tests | `.\venv\Scripts\python.exe -m unittest test_main.py -v` | **2/2 passed** |
| React production build | `npm run build` (`vite build`) | **Passed** (`77 modules`, `4.90s`) |

---

## 4. Modified & Added Files

- `backend/python/main.py` (modified)
- `backend/python/requirements.txt` (modified)
- `backend/python/test_main.py` (added)
- `backend/node/server.js` (modified)
- `backend/node/server.test.js` (added)
- `traffic-system/src/socket.js` (added)
- `traffic-system/src/components/NavigationNew.jsx` (modified)
- `traffic-system/src/pages/TrafficSimulationNew.jsx` (modified)
- `traffic-system/src/pages/AdminDashboard.jsx` (modified)
- `traffic-system/src/pages/ComparisonPage.jsx` (modified)
- `BUG_FIX_REPORT.md` (added)
