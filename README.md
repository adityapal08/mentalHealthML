# Student Mental Health Prediction — Full-Stack ML Architecture

A three-service architecture serving the trained Scikit-learn `RandomForestRegressor` pipeline (`Mental_Health_Model.pkl`) through a Python FastAPI inference service, an Express.js API gateway, and a Next.js (JavaScript + Tailwind CSS) frontend.

## Project Structure

```text
mentalHealthML/
├── Mental_Health_Model.pkl              # Original trained model (preserved)
├── Student Social Media And Mental Health Impact.csv
├── Untitled.ipynb
├── frontend/                            # Next.js (JavaScript) + Tailwind CSS UI (port 3000)
├── backend/                             # Express.js API gateway + validation + Axios (port 5000)
└── ml-service/                          # FastAPI + Joblib + Pandas inference API (port 8000)
    ├── Mental_Health_Model.pkl
    ├── main.py
    └── requirements.txt
```

## How the Three Services Communicate

1. **Next.js Frontend (`http://localhost:3000`)** collects the 12 student features, performs client-side validation, and sends `POST /api/predict` to the Express backend.
2. **Express.js Backend (`http://localhost:5000`)** validates the incoming JSON payload, enforces CORS for `FRONTEND_URL`, and forwards the validated payload via Axios to the Python ML service (`ML_SERVICE_URL/predict`).
3. **Python FastAPI ML Service (`http://localhost:8000`)** loads `Mental_Health_Model.pkl` with Joblib, converts the JSON into a single-row Pandas DataFrame with the exact expected columns, runs `model.predict(df)` (which executes `FunctionTransformer(np.log1p)`, `StandardScaler`, `OrdinalEncoder`, `OneHotEncoder`, and `RandomForestRegressor`), and returns the predicted Mental Health Score.

## Running Locally

Start each service in its own terminal.

### 1. Python ML Service (`ml-service/`)

```bash
cd ml-service
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

### 2. Express.js Backend (`backend/`)

```bash
cd backend
npm install
npm run dev
```

### 3. Next.js Frontend (`frontend/`)

```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.
