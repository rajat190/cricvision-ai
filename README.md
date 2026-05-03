# CricVision AI - Cricket Match Analyzer

AI-powered cricket match analysis using **Google Gemini 2.0 Flash**. Upload a match video or image and get instant ball-by-ball analysis with detailed statistics.

## What It Does

Upload cricket footage and the AI identifies:
- **Shot type** (cover drive, pull, sweep, etc.)
- **Ball type** (pace, spin, yorker, bouncer, etc.)
- **Ball speed** estimation
- **Shot direction** with wagon wheel visualization
- **Scoring zones** radar chart
- **Player statistics** (batting SR, bowling economy, etc.)
- **Ball-by-ball commentary**

## GCP Services Used

| Service | Purpose | Cost |
|---------|---------|------|
| **Gemini 2.0 Flash** | Multimodal AI analysis of cricket footage | Free tier: 15 RPM / $0.075 per 1M tokens |
| **Cloud Run** | Serverless deployment | Free tier: 2M requests/month |
| **Cloud Storage** | Media file storage | ~$0.02/GB/month |
| **Cloud Build** | CI/CD pipeline | 120 free build-minutes/day |

## Quick Start (Local - 5 minutes)

### 1. Get a Gemini API Key (FREE)
Go to https://aistudio.google.com/apikey and create a key.

### 2. Set up environment
```bash
cd backend
cp .env.example .env
# Edit .env and add your GOOGLE_API_KEY
```

### 3. Install & run backend
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

### 4. Install & run frontend
```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173 and upload a cricket image/video!

## Deploy to Google Cloud Run (10 minutes)

### Prerequisites
- Google Cloud account with billing enabled
- `gcloud` CLI installed and authenticated

### Option A: One-command deploy
```bash
# Set your project
gcloud config set project YOUR_PROJECT_ID

# Enable required APIs
gcloud services enable run.googleapis.com cloudbuild.googleapis.com storage.googleapis.com

# Create Cloud Storage bucket
gsutil mb gs://cricket-analyzer-media

# Deploy using Cloud Build
gcloud builds submit --config cloudbuild.yaml \
  --substitutions=_GOOGLE_API_KEY=your-gemini-key,_BUCKET_NAME=cricket-analyzer-media
```

### Option B: Docker local build + deploy
```bash
# Build
docker build -t cricvision-ai .

# Test locally
docker run -p 8000:8000 -e GOOGLE_API_KEY=your-key cricvision-ai

# Tag and push to GCR
docker tag cricvision-ai gcr.io/YOUR_PROJECT_ID/cricvision-ai
docker push gcr.io/YOUR_PROJECT_ID/cricvision-ai

# Deploy to Cloud Run
gcloud run deploy cricvision-ai \
  --image gcr.io/YOUR_PROJECT_ID/cricvision-ai \
  --region us-central1 \
  --allow-unauthenticated \
  --set-env-vars GOOGLE_API_KEY=your-key \
  --memory 1Gi
```

### Option C: Docker Compose (local demo)
```bash
GOOGLE_API_KEY=your-key docker-compose up --build
```

## Project Structure

```
├── backend/
│   ├── main.py          # FastAPI app with REST endpoints
│   ├── analyzer.py      # Gemini AI cricket analysis engine
│   ├── storage.py       # GCP Cloud Storage integration
│   ├── models.py        # Data models for deliveries & stats
│   └── config.py        # Environment configuration
├── frontend/
│   └── src/
│       ├── App.jsx              # Main application
│       └── components/
│           ├── Upload.jsx       # Drag-and-drop file upload
│           ├── Dashboard.jsx    # Analysis results dashboard
│           ├── WagonWheel.jsx   # SVG wagon wheel visualization
│           ├── Charts.jsx       # Shot/ball/direction charts
│           ├── StatsCards.jsx   # Score summary cards
│           ├── PlayerStats.jsx  # Batting & bowling stats
│           ├── DeliveryTable.jsx # Ball-by-ball breakdown
│           └── History.jsx      # Past analyses browser
├── Dockerfile           # Multi-stage build
├── docker-compose.yml   # Local development
├── cloudbuild.yaml      # GCP Cloud Build CI/CD
└── README.md
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/analyze` | Upload & analyze cricket media |
| GET | `/api/analyses` | List all past analyses |
| GET | `/api/analyses/{id}` | Get specific analysis details |
| GET | `/api/health` | Health check |

## Architecture

```
User uploads video/image
        │
        ▼
   ┌─────────┐     ┌──────────────┐     ┌─────────────┐
   │ React   │────▶│ FastAPI      │────▶│ Cloud       │
   │ Frontend│     │ Backend      │     │ Storage     │
   └─────────┘     └──────┬───────┘     └─────────────┘
                          │
                          ▼
                   ┌──────────────┐
                   │ Gemini 2.0   │
                   │ Flash API    │
                   │ (Vision)     │
                   └──────┬───────┘
                          │
                          ▼
                   Ball-by-ball JSON
                   + Statistics
                          │
                          ▼
                   ┌──────────────┐
                   │ Dashboard    │
                   │ Wagon Wheel  │
                   │ Charts       │
                   └──────────────┘
```
