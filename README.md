<div align="center">
  <img src="https://images.unsplash.com/photo-1548345680-f5475ea90f14?auto=format&fit=crop&w=800&q=80" alt="CivicFixIt 3D Platform" width="100%" style="border-radius:20px;"/>

  # 🏙️ CivicFixIt 3D | Awwwards-Level Smart City Dashboard
  
  *A unified web portal mapping real-world infrastructure problems using React Three Fiber, Vanilla Leaflet clustering, Gamified Ranking Systems, and Framer Motion.*

  ![Platform Overview](/screenshots/dashboard_mock.jpg)

  [![React](https://img.shields.io/badge/React_18-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org/)
  [![Flask](https://img.shields.io/badge/Flask-000000?style=for-the-badge&logo=flask&logoColor=white)](https://flask.palletsprojects.com/)
  [![MongoDB](https://img.shields.io/badge/MongoDB-4EA94B?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
  [![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
  [![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](https://opensource.org/licenses/MIT)
</div>

---

## 📖 1. Project Overview

**CivicFixIt 3D** intercepts the slow process of dealing with city municipalities and local governance by allowing users to instantly broadcast and group physical infrastructure anomalies (potholes, fractured lightposts, localized graffiti) to an interactive spatial map.

This application was engineered specifically to transcend the visual threshold of standard "dashboards", introducing highly kinetic UX design, cinematic glassmorphism interfaces, and pure algorithms (GSAP + Three.js) for premium aesthetics.

---

## 🚀 2. Features

- **🪐 3D Landing Page Environment:** A mesmerizing WebGL-powered hero section featuring a mathematically oscillating noise-warped mesh and floating particle system via `@react-three/fiber`.
- **🗺️ Leaflet Cluster Map Engine:** A custom-layered OpenStreetMap instance directly bound with the `leaflet.markercluster` backend. Markers auto-bundle together with dynamically expanding radius fields depending on viewport zoom.
- **🧠 Intelligent Priority vs User Severity:** Users subjectively rank problems using the `Severity` factor upon reporting. The system independently tracks an autonomous `Priority Engine` computing real-time `Critical` threat levels by combining geospatial density clustering, time elapsed, community upvotes, and the User Severity baseline.
- **🏆 Civic Gamification & Leaderboards:** A tiered ranking architecture (Bronze -> Elite) designed to drive engagement. Resolving `Critical` severity reports nets up to +150 bonus Civic Points on top of a 50pt base, populating a global Top 20 user Leaderboard.
- **📸 Media Proof Validation:** Direct HTML form integrations transmitting `multipart/form-data` natively into the backend, allowing users to embed Before/After infrastructure evidence into an interactive Framer Motion Gallery modal.
- **🔐 Deep JWT Authentication:** Flask-based JSON Web Token authorization handles strict REST `POST/DELETE` pathways to protect the immutable integrity of public reports.
- **🤝 The "Resolution Workflow":** The ultimate mechanics allowing citizens to verify that a problem is locally "Resolved", thereby elevating their cryptographic permission level to permanently delete the server-side report altogether.
- **📊 Real-Time Analytics Component:** Deeply integrated with `Recharts`. Typing into the Master Search completely recalculates the spatial geometries of the Pie Chart and Top Threat algorithms in ~300ms.
- **✨ Complete Glassmorphism UI:** Zero `<window.confirm>` components exist. Everything relies on soft blur arrays, backdrop filters (`backdrop-blur-xl`), `useDebounce`, and `<framer-motion>` exit animations for pure seamless interactions.


---

## 🛠️ 3. Technology Stack

### **Frontend Assembly**
*   **Core:** React 18 (Vite Bundler)
*   **Routing:** React Router v6
*   **Styling:** Tailwind CSS + Vanilla CSS Modifiers
*   **Map GIS:** Leaflet.js + Leaflet.MarkerCluster (Pure DOM manipulations)
*   **Motion Engines:** Framer Motion, GSAP, `@studio-freight/lenis` (Smooth Scrolling)
*   **Data Vis:** Recharts

### **Backend Server**
*   **Core:** Python 3 + Flask Architecture
*   **Database:** MongoDB Atlas (Local URI) + PyMongo
*   **Security:** `Flask-JWT-Extended` + `Bcrypt` Password Hashing
*   **Subroutines:** `APScheduler`

---

## 🏗️ 4. System Architecture

The core tenet is strict decoupling. Standard interactions utilize `[GET]` data passing. Modifying data hits `[POST / PUT / DELETE]` with standard JWT Authorization headers attached to standard `Axios` logic.

```mermaid
graph TD;
    subgraph Client State [Frontend - React / Vite]
        R[(Dashboard Routes)] --> |AnimatePresence| M[LeafletMap HTML Engine]
        R --> A[Analytics Engine - Recharts]
        S[Axios API Config] --> |Includes JWT Header| R
    end
    
    subgraph Data Gateway [Backend - Flask]
        H[Authentication / Users Router] --> |Bcrypt| J[JWT Identity Validator]
        I[Issue / Map Coordinate Router] --> |Verifies Ownership| DB[(MongoDB: civicfixit)]
    end
    
    S <--> |REST HTTP| I
    S <--> |REST HTTP| H
```

---

## 📂 5. Folder Structure

```text
civicfixit/
│
├── backend/                  # Flask REST API Directory
│   ├── app.py                # Main Server Entrypoint
│   ├── config.py             # Server Settings
│   ├── .env.example          # Safe Environment Variables template
│   ├── requirements.txt      # pip dependency manifest
│   │
│   ├── models/               # MongoDB BSON Schemas
│   ├── routes/               # API Blueprint Controllers
│   ├── utils/                # Helper / DB configuration scripts
│   └── scheduler/            # Background Tasks (APScheduler)
│
├── frontend/                 # Vite/React Frontend Build
│   ├── index.html            # Main DOM Injector
│   ├── package.json          # Node dependencies
│   ├── tailwind.config.js    # Glassmorphism/CSS Utility Params
│   │
│   └── src/
│       ├── components/       # Reusable UI (LeafletMap, Modals, 3D Canvas)
│       ├── pages/            # React Router Views (Landing, Dashboard, Auth)
│       ├── services/         # Axios Config (api.js)
│       ├── context/          # React Context (Auth hook, Theme)
│       └── index.css         # Baseline Custom CSS overrides
│
├── README.md                 # This File
├── .gitignore                # Node_Modules / __pycache__ Ignorer
├── run.sh                    # Linux/Mac Single-Click Runner
└── run.bat                   # Windows Single-Click Runner
```

---

## ⚡ 6. Setup / Installation Instructions

### 1. Prerequisites
You must have the following locally installed:
* [Node.js](https://nodejs.org/en/) (v16+)
* [Python 3.8+](https://www.python.org/)
* [MongoDB Community Server](https://www.mongodb.com/try/download/community) (Running on default port `27017`)

### 2. Clone repository
```bash
git clone https://github.com/SRAVAN2611/civicfixit.git
cd civicfixit
```

### 3. Environment Config
Navigate into the backend and copy the `.env.example` file.
```bash
cd backend
cp .env.example .env
```
*(The default `MONGO_URI=mongodb://localhost:27017/civicfixit` is sufficient if Mongo is running normally.)*

### 4. Run the Application
You can boot both the frontend and backend simultaneously using the provided root scripts.

For **Windows**:
```cmd
./run.bat
```

For **Linux / MacOS**:
```bash
chmod +x run.sh
./run.sh
```

> **Client runs on:** `http://localhost:5174` | **Server runs on:** `http://localhost:5000`

---

## 🚀 7. Future Improvements
- [ ] Migrate `Leaflet.js` to `Mapbox GL` for native vector tiles.
- [ ] Incorporate reverse geocoding to automatically snap `<input />` streets to physical coordinates.
- [ ] Migrate Context layer to Redux/Zustand if scaling necessitates over 150 components.
- [ ] Introduce real-time Websockets (`Socket.io`) so that resolved pins update dynamically across open browser windows.
