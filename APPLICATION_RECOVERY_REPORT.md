# 🚦 Application Recovery Report — TASK 2

**Date:** 2026-11-30  
**Scope:** Restore and verify the existing three-service application (`Python FastAPI :8000`, `Node.js Express + Socket.IO :5000`, `React + Vite :5173`) using the four input videos in `traffic-system/public/`.  
**Status at Stop:** Python and Node backends were fully started and verified end-to-end. React Vite started on `:5173`; browser verification was stopped at user request (`"stop the sever"`). All background servers have been terminated.

---

## 1. Environment & Setup Actions Performed

1. **Created `backend/python/.env`**:
   - `NODE_URL=http://localhost:5000/detections`
   - `YOLO_MODEL_PATH=yolov8n.pt`
   - `PYTHON_API_PORT=8000`
   - `YOLO_CONFIDENCE_THRESHOLD=0.40`
   - `AMBULANCE_CONFIDENCE=0.65`
   - `NORTH_VIDEO=../../traffic-system/public/north.mp4`
   - `EAST_VIDEO=../../traffic-system/public/east.mp4`
   - `SOUTH_VIDEO=../../traffic-system/public/south.mp4`
   - `WEST_VIDEO=../../traffic-system/public/west.mp4`
   - `ROBOFLOW_API_KEY=7tQZPWnVp6EqsQA9bunq`
   - `ROBOFLOW_MODEL_ID=ambulance-detection-ypcxn-0ktzz/1`
   *(Note: `main.py` does not currently invoke Roboflow; it uses YOLOv8 + HSV color heuristics. The Roboflow variables are stored in `.env` for future integration.)*

2. **Created `backend/node/.env`**:
   - `NODE_API_PORT=5000`
   - `PYTHON_API_URL=http://localhost:8000`
   - `DEFAULT_MODE=AI`
   - `STATIC_CYCLE_TIME=30`
   - `YELLOW_TIME=3`

3. **Installed Dependencies**:
   - Python virtual environment created at `backend/python/venv` (Python 3.13.7) and `requirements.txt` installed (`fastapi 0.165.0`, `uvicorn 0.55.0`, `opencv-python-headless 5.1.0.95`, `ultralytics 8.4.223`, `torch 2.15.0`, `aiohttp 3.14.5`, `python-dotenv 1.2.4`, `numpy 2.5.5`).
   - `backend/node`: `npm install` completed (`99` packages).
   - `traffic-system`: `npm install` completed (`181` packages).

4. **Verified Input Videos (`traffic-system/public/`)**:
   - `north.mp4` (`11,482,003` bytes)
   - `east.mp4` (`1,784,945` bytes)
   - `south.mp4` (`1,784,945` bytes)
   - `west.mp4` (`4,219,859` bytes)

---

## 2. Service Verification Results

### A. Python FastAPI + YOLOv8 (`http://localhost:8000`) — ✅ Verified
- **Model Load:** `yolov8n.pt` (`6.2 MB`) auto-downloaded and loaded cleanly (`✅ YOLO model loaded: yolov8n.pt`).
- **`GET /health`:** Returned `{"status": "healthy", "model_loaded": true, "lanes_active": {"north": true, "east": true, "south": true, "west": true}}`.
- **`GET /stats` (live YOLO inference on all 4 videos):**
  - `north`: `6` vehicles (`smoothed_vehicles: 7`, `Car: 4, Truck: 2`, `priority_score: 18`)
  - `east`: `4` vehicles (`smoothed_vehicles: 5`, `Car: 3, Person: 1`, `priority_score: 6`)
  - `south`: `4` vehicles (`smoothed_vehicles: 5`, `Car: 3, Person: 1`, `priority_score: 6`)
  - `west`: `2` vehicles (`smoothed_vehicles: 2`, `Car: 2`, `priority_score: 4`)
- **`GET /frame/{lane}`:** All 4 lanes returned HTTP `200` with annotated JPEG images (`north`: 421,983 B, `east`: 28,797 B, `south`: 29,002 B, `west`: 48,428 B).

### B. Node.js Signal Engine (`http://localhost:5000`) — ✅ Verified
- Started cleanly: `Mode: AI | StaticCycle: 30s | Yellow: 3s | Python AI Backend: http://localhost:8000`.
- **`GET /status`:** Confirmed Node received live Python detections (`totalVehiclesProcessed: 16`, `north` active `GREEN` with `19s` remaining, `east`/`south`/`west` `RED`, `vehicles: 7, 7, 7, 0`).
- **`POST /detections`:** Tested with live payload from `GET http://localhost:8000/detections` → returned `{"success": true}`.
- **`GET /analytics`:** Returned combined Node + Python stats (`vehiclesPerCycle: "18.00"`, `emergencyEvents: 1`).

### C. React + Vite (`http://localhost:5173`) — ⚠️ Started, Verification Interrupted
- `npm run dev` started Vite cleanly.
- Browser end-to-end verification (Socket.IO UI updates, frame rendering, AI/STATIC mode toggle, browser console check) was interrupted and stopped at user request before completion.

---

## 3. Observations & Errors Noted

- **No startup crashes or code edits were needed** to get Python and Node running once `.env` files and dependencies were installed.
- **Python 3.13.7** installed `ultralytics 8.4.223` and `torch 2.15.0` without compatibility errors.
- **Note on `east.mp4` and `south.mp4`:** Both files have identical size (`1,784,945` bytes) and produced identical detection counts (`4` vehicles, `Car: 3, Person: 1`).
- **Note on `emergencyEvents: 1`:** The HSV color heuristic in `main.py` triggered an emergency event on one of the video frames during the test run (consistent with the false-positive risk noted in the audit).

---

## 4. Current State

All three servers (`task-117` Python, `task-128` Node, `task-135` Vite) and the browser verifier subagent have been **stopped**.
