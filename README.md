<div align="center">

<img src="https://img.shields.io/badge/YOLOv8-Object%20Detection-blueviolet?style=for-the-badge&logo=python" />
<img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react" />
<img src="https://img.shields.io/badge/FastAPI-Python%20Backend-009688?style=for-the-badge&logo=fastapi" />
<img src="https://img.shields.io/badge/Node.js-Signal%20Engine-339933?style=for-the-badge&logo=node.js" />
<img src="https://img.shields.io/badge/Socket.io-Real--Time-black?style=for-the-badge&logo=socket.io" />
<img src="https://img.shields.io/badge/License-MIT-green?style=for-the-badge" />

# 🚦 AI-Based Intelligent Traffic Management System

> **Real-time, AI-powered traffic signal scheduling** using YOLOv8 for multi-class vehicle detection combined with intelligent signal scheduling — FCFS, Round-Robin, Sliding Window, and Emergency Priority Queue — across 4 live lanes simultaneously.

</div>

---

## 📸 Live Output Screenshots

### Traffic Control Dashboard — AI Mode
> 4-lane live AI detection with YOLOv8 bounding boxes, signal countdown rings, vehicle type breakdown, and priority scores

![Traffic Control Dashboard](runtimerulers/public/screenshots/traffic_control_dashboard.png)

---

### Admin District Monitor — Performance Metrics
> Live performance metrics with sparklines, lane breakdown table, CCTV grid, and signal status panel

![Admin Dashboard](runtimerulers/public/screenshots/admin_dashboard.png)

---

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     React Frontend (Vite)                    │
│   Traffic Dashboard │ Admin Monitor │ AI vs Static Compare   │
│                  http://localhost:5173                       │
└──────────────────────────┬──────────────────────────────────┘
                           │  Socket.io (real-time events)
┌──────────────────────────▼──────────────────────────────────┐
│              Node.js Signal Engine (Express)                 │
│  FCFS + Round-Robin + Sliding Window + Emergency Queue       │
│  Dynamic green time · Starvation prevention · Mode toggle    │
│                  http://localhost:5000                       │
└──────────────────────────┬──────────────────────────────────┘
                           │  HTTP POST /detections (1Hz)
┌──────────────────────────▼──────────────────────────────────┐
│           Python FastAPI + YOLOv8 (Ultralytics)             │
│  Multi-class detection · Emergency heuristic · MJPEG stream  │
│  Sliding window smoothing · Priority score computation       │
│                  http://localhost:8000                       │
└─────────────────────────────────────────────────────────────┘
```

---

## ✨ Feature Highlights

### 🎯 AI Vehicle Detection (YOLOv8)

| Vehicle Type | Detection | Priority Weight |
|---|---|---|
| 🚗 Car | COCO class 2 | ×2 |
| 🚛 Truck | COCO class 7 | ×5 |
| 🚌 Bus | COCO class 5 | ×8 |
| 🏍 Two-Wheeler / Motorcycle | COCO class 3 | ×1 |
| 🛺 Autorickshaw | Aspect-ratio heuristic (class 3) | ×2 |
| 🚲 Bicycle | COCO class 1 | ×1 |
| 🚶 Person / Pedestrian | COCO class 0 | ×0 |
| 🚑 Ambulance | Color heuristic (red+blue+white body) | +1000 |
| 🚒 Fire Brigade | Color heuristic (red dominant) | +800 |
| 🚓 Police | Color heuristic (blue dominant) | +600 |

### 🧠 Signal Scheduling Algorithms

| Algorithm | Role |
|---|---|
| **FCFS** | Highest density lane serves first |
| **Round-Robin** | Skip counter ensures every lane is served |
| **Sliding Window (N=10)** | Median of last 10 frames — eliminates detection jitter |
| **Anti-Starvation** | 60s max wait → 3× priority bonus → forced green |
| **Dynamic Green Time** | `6 + 2×vehicles`, capped at 35s |

### 🚨 Multi-Emergency Vehicle Handling

- **Multiple ambulances simultaneously** — sorted by detection confidence
- **30s green lock** per emergency vehicle then auto-releases
- **Preemption** — switches if a higher-confidence emergency arrives on another lane
- **Manual override** from dashboard
- Supports: Ambulance · Fire Brigade · Police · Utility

### 📊 Professional Dashboard Pages

| Page | Features |
|---|---|
| **Traffic Control** | Live 4-lane AI frames, signal rings, vehicle type chips, priority bars, event log |
| **Admin District Monitor** | CCTV grid, performance metric cards with sparklines, lane breakdown table, trend badges |
| **AI vs Static Comparison** | Live intersection SVG, algorithm flow, 5-metric comparison bars, environmental impact |

---

## 🛠️ Tech Stack

| Layer | Technology | Version |
|---|---|---|
| AI Object Detection | Ultralytics YOLOv8 | v8.x |
| Python API | FastAPI + Uvicorn | Latest |
| Async HTTP | aiohttp | Latest |
| Computer Vision | OpenCV | 4.x |
| Signal Engine | Node.js + Express | 18+ |
| Real-time | Socket.io | v4 |
| Frontend | React + Vite | 19 / 5 |
| Fonts | Google Fonts — Inter | — |

---

## 🚀 Getting Started

### Prerequisites
- Python 3.10+
- Node.js 18+
- pip, npm

### 1. Clone
```bash
git clone git@github.com:Shivprasadpravindongapure/AI-Based-Intelligent-Traffic-Managment-System.git
cd AI-Based-Intelligent-Traffic-Managment-System
```

### 2. Python Backend Setup
```bash
cd backend/python
pip install -r requirements.txt
```

Create `backend/python/.env`:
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

> **YOLOv8 model** auto-downloads on first run. Or pre-download:
> ```bash
> python -c "from ultralytics import YOLO; YOLO('yolov8n.pt')"
> ```

> **Traffic videos** — place your `north.mp4`, `east.mp4`, `south.mp4`, `west.mp4` in `traffic-system/public/`

### 3. Node.js Backend Setup
```bash
cd backend/node
npm install
```

Create `backend/node/.env`:
```env
NODE_API_PORT=5000
PYTHON_API_URL=http://localhost:8000
DEFAULT_MODE=AI
STATIC_CYCLE_TIME=30
YELLOW_TIME=3
```

### 4. Frontend Setup
```bash
cd traffic-system
npm install
```

### 5. Run All Three Servers

```bash
# Terminal 1 — Python AI Backend (port 8000)
cd backend/python && python main.py

# Terminal 2 — Node.js Signal Engine (port 5000)
cd backend/node && node server.js

# Terminal 3 — React Frontend (port 5173)
cd traffic-system && npm run dev
```

### 6. Open Dashboard
```
http://localhost:5173
```

---

## 📁 Project Structure

```
AI-Based-Intelligent-Traffic-Managment-System/
│
├── backend/
│   ├── python/
│   │   ├── main.py              # YOLOv8 detection + FastAPI endpoints
│   │   ├── requirements.txt     # Python dependencies
│   │   └── .env                 # ⚠ Not in Git — create manually
│   │
│   └── node/
│       ├── server.js            # Signal engine + Socket.io + REST API
│       ├── package.json
│       └── .env                 # ⚠ Not in Git — create manually
│
├── traffic-system/              # React + Vite frontend
│   ├── public/
│   │   └── *.mp4                # ⚠ Not in Git — add your videos locally
│   └── src/
│       ├── App.jsx
│       ├── components/
│       │   └── NavigationNew.jsx       # Sidebar nav with live status
│       └── pages/
│           ├── TrafficSimulationNew.jsx  # Main 4-lane dashboard
│           ├── AdminDashboard.jsx        # District monitor + metrics
│           └── ComparisonPage.jsx        # AI vs Static analysis
│
├── runtimerulers/
│   └── public/
│       └── screenshots/
│           ├── traffic_control_dashboard.png   # Traffic Control page
│           └── admin_dashboard.png             # Admin Monitor page
│
├── README.md
└── .gitignore
```

---

## 📡 API Reference

### Python Backend — `http://localhost:8000`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | System info + features list |
| GET | `/health` | Health check + model status |
| GET | `/detections` | Raw detection data for all 4 lanes |
| GET | `/stats` | Aggregated statistics + emergency status |
| GET | `/frame/{lane}` | Latest annotated JPEG (north/east/south/west) |
| GET | `/stream/{lane}` | MJPEG live stream for browser `<img>` |

### Node.js Backend — `http://localhost:5000`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/status` | Full system state + engine internals |
| GET | `/history` | Signal change + emergency event history |
| GET | `/analytics` | Combined Node + Python analytics |
| POST | `/mode` | Switch `AI` ↔ `STATIC` mode |
| POST | `/detections` | Receive detection payload from Python |
| POST | `/static-config` | Update cycle/yellow time |
| POST | `/emergency-clear` | Manually clear active emergency |
| POST | `/force-lane` | Force green on specific lane |

---

## 🔢 Algorithm Details

### Priority Score Formula
```
score = (vehicle_count × 10)
      + wait_time_bonus          [max 30s, ×3 multiplier near 60s starvation]
      + (consecutive_skips × 5)
      + (python_priority_score × 0.5)
      + (Bus × 8) + (Truck × 5) + (Autorickshaw × 2)
      + (Emergency detected → +1000)
```

### Dynamic Green Time
```
green_time = clamp(6 + vehicles × 2,  min=6,  max=35)
           + 3s  if vehicles ≥ 10
           + 2s  if priority_score ≥ 50
           + 3s  if Bus or Truck present in lane
```

### Emergency Handling Flow
```
Emergency detected
      │
      ▼
Build queue (sorted by confidence desc)
      │
      ├── Same lane still active? → continue (max 30s)
      │
      ├── Higher-confidence on different lane? → preempt & switch
      │
      └── Emergency cleared? → YELLOW (2s) → resume normal scheduling
```

---

## 👨‍💻 Author

**Shivprasad Pravin Dongapure**

[![GitHub](https://img.shields.io/badge/GitHub-Shivprasadpravindongapure-black?style=flat&logo=github)](https://github.com/Shivprasadpravindongapure)

---

## 📄 License

This project is licensed under the **MIT License** — free to use, modify, and distribute.

---

<div align="center">
  <b>🚦 Built for Smart Cities · Powered by AI · Real-Time Traffic Intelligence 🚦</b>
</div>
