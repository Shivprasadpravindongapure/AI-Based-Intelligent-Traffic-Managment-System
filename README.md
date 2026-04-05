<div align="center">

<img src="https://img.shields.io/badge/YOLOv8-Object%20Detection-blueviolet?style=for-the-badge&logo=python" />
<img src="https://img.shields.io/badge/React-Frontend-61DAFB?style=for-the-badge&logo=react" />
<img src="https://img.shields.io/badge/FastAPI-Python%20Backend-009688?style=for-the-badge&logo=fastapi" />
<img src="https://img.shields.io/badge/Node.js-Signal%20Engine-339933?style=for-the-badge&logo=node.js" />
<img src="https://img.shields.io/badge/Socket.io-Real--Time-black?style=for-the-badge&logo=socket.io" />

# 🚦 AI-Based Intelligent Traffic Management System

**A real-time, AI-powered traffic signal scheduling system** using YOLOv8 for multi-class vehicle detection, combined with intelligent signal scheduling algorithms (FCFS + Round-Robin + Sliding Window + Emergency Priority Queue).

</div>

---

## 📸 Preview

| Traffic Control Dashboard | Admin Monitor | AI vs Static |
|:---:|:---:|:---:|
| Live 4-lane AI detection frames | District-level monitoring | Performance comparison |

---

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    React Frontend                        │
│  Traffic Dashboard │ Admin Monitor │ AI vs Static       │
│         http://localhost:5173                           │
└───────────────────────┬─────────────────────────────────┘
                        │ Socket.io (real-time)
┌───────────────────────▼─────────────────────────────────┐
│              Node.js Signal Engine                       │
│   FCFS + Round-Robin + Sliding Window + Emergency Queue  │
│         http://localhost:5000                           │
└───────────────────────┬─────────────────────────────────┘
                        │ HTTP POST (detections)
┌───────────────────────▼─────────────────────────────────┐
│            Python FastAPI + YOLOv8                       │
│   Multi-class detection │ Emergency heuristic           │
│   MJPEG streams │ Sliding window smoothing              │
│         http://localhost:8000                           │
└─────────────────────────────────────────────────────────┘
```

---

## ✨ Key Features

### 🎯 AI Detection (Python + YOLOv8)
| Vehicle Type | Detection Method |
|---|---|
| 🚗 Car | COCO class 2 |
| 🚛 Truck | COCO class 7 |
| 🚌 Bus | COCO class 5 |
| 🏍 Motorcycle / Two-Wheeler | COCO class 3 |
| 🛺 Autorickshaw | Aspect-ratio heuristic on class 3 |
| 🚲 Bicycle | COCO class 1 |
| 🚶 Person | COCO class 0 |
| 🚑 Ambulance | Color + shape heuristic (red+blue+white) |
| 🚒 Fire Brigade | Color heuristic (red dominant) |
| 🚓 Police | Color heuristic (blue dominant) |

### 🧠 Intelligent Signal Scheduling (Node.js)
- **FCFS (First Come First Served)** — Highest vehicle density serves first
- **Round-Robin** — Ensures every lane gets served; skip counter tracked
- **Sliding Window Smoothing** — Median of last 10 frames for jitter-free counts
- **Anti-Starvation** — If any lane waits >60s, it gets a 3× priority bonus and forced green
- **Dynamic Green Time** — `6s + 2s per vehicle`, capped at 35s
- **Emergency Priority Queue** — Multiple ambulances sorted by confidence; highest served first, preempts on arrival of higher-priority

### 🚨 Emergency Vehicle Handling
- Detects **multiple simultaneous** emergency vehicles across lanes
- Serves by **highest confidence** first
- **30s max green lock** per emergency then auto-releases
- **Preemption** — switches to more urgent lane if higher-confidence emergency appears
- **Manual override** via dashboard button
- Supports: Ambulance, Fire Brigade, Police, Utility

### 📊 Professional Dashboard
- **Traffic Control** — Live 4-lane AI detection frames + signal rings + vehicle type breakdown
- **Admin District Monitor** — CCTV grid, performance metrics with sparklines, lane breakdown table
- **AI vs Static Comparison** — Live intersection SVG, algorithm flow, metrics comparison

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **AI Detection** | Python 3.10+, YOLOv8 (Ultralytics), OpenCV |
| **API Server** | FastAPI, Uvicorn, aiohttp |
| **Signal Engine** | Node.js, Express, Socket.io |
| **Frontend** | React 19, Vite, Socket.io-client |
| **Styling** | Vanilla CSS (inline), Google Fonts (Inter) |
| **Real-time** | WebSocket via Socket.io |

---

## 🚀 Getting Started

### Prerequisites
- Python 3.10+
- Node.js 18+
- Git

### 1. Clone the Repository
```bash
git clone git@github.com:Shivprasadpravindongapure/AI-Based-Intelligent-Traffic-Managment-System.git
cd AI-Based-Intelligent-Traffic-Managment-System
```

### 2. Setup Python Backend
```bash
cd backend/python
pip install -r requirements.txt
```

Create a `.env` file in `backend/python/`:
```env
NODE_URL=http://localhost:5000/detections
YOLO_MODEL_PATH=yolov8n.pt
PYTHON_API_PORT=8000
YOLO_CONFIDENCE_THRESHOLD=0.40
AMBULANCE_CONFIDENCE=0.65
NORTH_VIDEO=../../traffic-system/public/north.mp4
EAST_VIDEO=../../traffic-system/public/east.mp4
SOUTH_VIDEO=../../traffic-system/public/south.mp4
WEST_VIDEO=../../traffic-system/public/west.mp4
```

> ⚠️ **Download YOLOv8 model:** `yolov8n.pt` is excluded from Git (large file). Download it:
> ```bash
> # It auto-downloads on first run, or manually:
> pip install ultralytics
> python -c "from ultralytics import YOLO; YOLO('yolov8n.pt')"
> ```

> ⚠️ **Add your traffic videos** as `north.mp4`, `east.mp4`, `south.mp4`, `west.mp4` inside `traffic-system/public/`

### 3. Setup Node.js Backend
```bash
cd backend/node
npm install
```

Create a `.env` file in `backend/node/`:
```env
NODE_API_PORT=5000
PYTHON_API_URL=http://localhost:8000
DEFAULT_MODE=AI
STATIC_CYCLE_TIME=30
YELLOW_TIME=3
```

### 4. Setup React Frontend
```bash
cd traffic-system
npm install
```

### 5. Run All Three Servers

Open **3 separate terminals**:

```bash
# Terminal 1 — Python AI Backend
cd backend/python
python main.py

# Terminal 2 — Node.js Signal Engine
cd backend/node
node server.js

# Terminal 3 — React Frontend
cd traffic-system
npm run dev
```

### 6. Open the Dashboard
```
http://localhost:5173
```

---

## 📁 Project Structure

```
AI-Based-Intelligent-Traffic-Managment-System/
├── backend/
│   ├── python/
│   │   ├── main.py              # YOLOv8 detection + FastAPI server
│   │   ├── requirements.txt     # Python dependencies
│   │   └── .env                 # (not in git) config
│   └── node/
│       ├── server.js            # Signal engine + Socket.io
│       ├── package.json
│       └── .env                 # (not in git) config
└── traffic-system/
    ├── public/
    │   └── *.mp4                # (not in git) traffic videos
    └── src/
        ├── App.jsx
        ├── components/
        │   └── NavigationNew.jsx
        └── pages/
            ├── TrafficSimulationNew.jsx   # Main dashboard
            ├── AdminDashboard.jsx         # District monitor
            └── ComparisonPage.jsx         # AI vs Static
```

---

## 🔧 Configuration

### Scheduling Modes
| Mode | Description |
|---|---|
| `AI` | Dynamic green time based on live vehicle counts + priority scoring |
| `STATIC` | Fixed round-robin with configurable cycle time |

Switch modes from the UI toggle or via API:
```bash
curl -X POST http://localhost:5000/mode \
  -H "Content-Type: application/json" \
  -d '{"mode": "AI"}'
```

### Emergency Override
```bash
curl -X POST http://localhost:5000/emergency-clear
```

---

## 📡 API Reference

### Python Backend (`localhost:8000`)
| Endpoint | Description |
|---|---|
| `GET /` | System info |
| `GET /health` | Health check |
| `GET /detections` | Latest detection data for all lanes |
| `GET /stats` | Aggregated statistics |
| `GET /frame/{lane}` | Latest annotated JPEG frame |
| `GET /stream/{lane}` | MJPEG live stream |

### Node.js Backend (`localhost:5000`)
| Endpoint | Description |
|---|---|
| `GET /status` | Full system state |
| `GET /history` | Signal change history |
| `GET /analytics` | Combined analytics |
| `POST /mode` | Switch AI ↔ Static |
| `POST /detections` | Receive data from Python |
| `POST /emergency-clear` | Manually clear emergency |
| `POST /force-lane` | Force green on specific lane |

---

## 🧪 Algorithm Details

### Priority Scoring Formula
```
score = vehicle_count × 10
      + wait_time_bonus (max 30, ×3 near starvation)
      + consecutive_skip_bonus (×5 per skip)
      + python_ai_score × 0.5
      + Bus×8 + Truck×5 + Autorickshaw×2
      + (Ambulance detected → +1000)
```

### Dynamic Green Time
```
green_time = clamp(6 + vehicles × 2, min=6, max=35)
           + 3s if vehicles ≥ 10
           + 2s if priority_score ≥ 50
           + 3s if Bus or Truck present
```

---

## 👨‍💻 Author

**Shivprasad Pravin Dongapure**  
[![GitHub](https://img.shields.io/badge/GitHub-Shivprasadpravindongapure-black?style=flat&logo=github)](https://github.com/Shivprasadpravindongapure)

---

## 📄 License

This project is licensed under the MIT License.

---

<div align="center">
  <b>Built for smart cities · Powered by AI · Real-time traffic intelligence</b>
</div>
