# CivicLens AI 🌐🔍
> **Google Developer Challenge Hackathon Submission**
> 
> *Transforming municipal data and citizen feedback into real-time decision intelligence.*

[![Live Demo](https://img.shields.io/badge/Demo-Vercel-blue?style=for-the-badge&logo=vercel)](https://vercel.com)
[![Tech Stack](https://img.shields.io/badge/Stack-HTML5%20%7C%20CSS3%20%7C%20JS-brightgreen?style=for-the-badge)](https://github.com)
[![AI Engine](https://img.shields.io/badge/AI-Gemini%202.5%20Flash-cyan?style=for-the-badge&logo=google)](https://ai.google.dev/)

CivicLens AI is a modern **Decision Intelligence Platform** built to assist individuals, communities, and municipal stakeholders in analyzing civic data, predicting event outcomes, simulating budgetary changes, and automating municipal workflows. 

It provides a unified, glassmorphic operations center where citizens can file photo-based issues (analyzed via Gemini Vision) and administrative planners can run natural-language scenario simulations to mitigate cascading structural and socio-economic risks.

---

## 🏆 Key Features

### 1. Multimodal Citizen Reporter (Gemini Vision)
*   **Drag-and-Drop Uploader:** Citizens upload photos of infrastructure degradation (e.g., potholes, utility leaks, trash buildup).
*   **Instant AI Autocomplete:** Gemini parses the photo to extract class categories, severity metrics, and descriptions, pre-filling the submission form.
*   **Interactive GIS Canvas:** Active reports are placed with color-coded, pulsing markers on an operations map.

### 2. Scenario Simulation Command Center (Gemini Reasoning)
*   **Natural Language Simulations:** Planners prompt the simulator directly (e.g., *"Simulate the impact of a flash flood in Zone A"* or *"What if we reallocate 12% of the waste budget?"*).
*   **Visual Overlay Mapping:** The map automatically renders safety boundary layers (such as flood zones or power grid vulnerabilities) based on the AI's predictions.

### 3. Autopilot Work Order Dispatcher
*   **One-Click Document Generation:** Planners can download official, formatted municipal Work Order text drafts generated on the fly by Gemini, incorporating cost estimates, priority levels, and custom instructions.

### 4. Interactive GIS Canvas & Charts
*   **Pulsing Custom Leaflet Map:** Displays geographic incident densities with CartoDB Dark Matter themes.
*   **Resource Focus Charts:** Responsive, live Chart.js visualizations tracking category ratios for rapid budget planning.

---

## 🛠️ Technology Stack

*   **Frontend Shell:** Semantic HTML5, Vanilla CSS3 (Glassmorphism), JavaScript (ES Modules)
*   **Map System:** Leaflet.js (GIS mapping integration) & CartoDB Dark Matter Basemap Tiles
*   **Data Visualizations:** Chart.js (Interactive Doughnut Charting)
*   **Styling & Core Utilities:** Tailwind CSS (loaded via CDN) & Lucide Icons
*   **AI Models:** Google Gemini 2.5 Flash API (Direct Browser REST Client)
*   **Local Engine / Server:** Python `http.server` & local state caching

---

## 🚀 Installation & Local Execution

CivicLens AI is structured to run instantly without complex setup or dependencies. You only need a web browser and Python (installed by default on most systems).

### 1. Clone the repository
```bash
git clone https://github.com/your-username/civiclens-ai.git
cd civiclens-ai
```

### 2. Start the local server
Run the provided lightweight Python server to serve modules correctly:
```bash
python server.py
```

### 3. Open in Browser
Navigate to **`http://localhost:8000`** in your browser.

### 4. Configure Gemini API Key
1. Click **Configure Key** in the top header.
2. Enter your Gemini API Key (`AIzaSy...`) and click **Save Settings**.
3. *If you do not have a key*, the application will remain 100% functional in **Simulation Mode** using high-fidelity local models (e.g., click suggestion chips like *Reallocate Budget* or *Flash Flood Risk*).

---

## 🏗️ Architecture & Operations Flow

```mermaid
graph TD
    A[Citizen Photo Upload] -->|Direct Blob| B(Gemini Vision API)
    B -->|Structured JSON| C[Report Form Prefilled]
    C -->|Submit| D[(Local Storage DB)]
    D -->|Hydrate Markers| E[Leaflet GIS Map]
    D -->|Hydrate KPI & Charts| F[Chart.js / Stats Panel]
    
    G[Planner Input Simulation] -->|NLP Query| H(Gemini Reasoning API)
    H -->|Markdown Analysis| I[Simulation Chat Window]
    H -->|Trigger Map Overlay| E
```

---

## 🔮 Future Roadmap

*   **Phase 1: Database Hydration:** Connect to Supabase or Firebase for real-time multiplayer coordination between admin and field agents.
*   **Phase 2: IoT Sensor Feeds:** Ingest live traffic flow camera telemetry and smart utility water flow meters to run automated leak alerts.
*   **Phase 3: SMS Dispatch:** Connect Twilio API to automatically text contractors when an AI work-order is approved.

---

## 👥 Contributors
*   **Senior PM / Startup Founder:** Yaj
*   **Judge Representation:** Google Developer Challenge
*   **AI Prompt Engineer / Developer:** Antigravity (Powered by Google DeepMind)

---

## 📄 License
This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
