# Student Mental Health Prediction — Technical Project Documentation

This document describes the **actual implemented codebase** across the Next.js frontend, Express.js backend (ES Modules), and Python FastAPI ML inference service in the `mentalHealthML` project.

---

## 1. Project Architecture

The application uses a **three-tier, multi-service architecture** where each layer has a distinct responsibility and runs as an independent process:

1. **Frontend (`frontend/`)**:
   - **Technologies**: Next.js (`^15.1.6`, App Router), React (`^19.0.0`), JavaScript only (no TypeScript), and Tailwind CSS (`^3.4.17`) with PostCSS (`^8.4.49`) and Autoprefixer (`^10.4.20`).
   - **Communication with Backend**: Uses the browser `fetch` API inside `frontend/src/lib/api.js` against the base URL configured via `NEXT_PUBLIC_API_URL` (defaulting to `http://localhost:5000` if unset). Calls `GET /api/health` on mount and `POST /api/predict` on form submission.

2. **Backend (`backend/`)**:
   - **Technologies**: Node.js with Express.js (`^4.21.2`), ES Modules (`"type": "module"`), Axios (`^1.7.9`), `cors` (`^2.8.5`), `dotenv` (`^16.4.7`), and `nodemon` (`^3.1.9`) for development.
   - **Communication with Python ML Service**: Uses a preconfigured Axios instance (`mlClient` in `backend/services/mlService.js`) targeting `ML_SERVICE_URL` to call `GET /health` and `POST /predict` over HTTP/JSON.

3. **Python ML Service (`ml-service/`)**:
   - **Technologies**: Python, FastAPI, Uvicorn, Pydantic, Joblib, Pandas, NumPy, and Scikit-learn (`1.9.1`).
   - **Role**: Loads the trained Scikit-learn `Pipeline` (`Mental_Health_Model.pkl`) once at startup, converts incoming JSON payloads into a single-row `pandas.DataFrame` with the exact 12 feature columns expected by the model, runs `pipeline.predict(input_df)`, and returns the predicted score as JSON.

### Complete Request–Response Flow (High Level)

1. The user fills out the 12 student features in the Next.js UI (`HomePage` + `PredictionForm`) and submits the form.
2. `HomePage` validates inputs locally using `validateStudentForm()` and transforms types via `buildPredictionPayload()`.
3. `predictMentalHealth()` in `frontend/src/lib/api.js` sends `POST /api/predict` with a JSON body to the Express backend.
4. Express parses JSON (`express.json`), validates the request origin via `cors`, and routes the request through `predictionRoutes.js` to `predictionController.predictMentalHealth`.
5. `predictMentalHealth` validates and sanitizes all 12 fields using `validatePredictionPayload()` from `backend/config/featureSchema.js`.
6. If valid, `requestPrediction()` in `backend/services/mlService.js` sends `POST /predict` to the FastAPI service using Axios.
7. FastAPI validates the JSON body with Pydantic (`StudentFeatures`), constructs a single-row `pandas.DataFrame` ordered by `EXPECTED_FEATURES`, and invokes `pipeline.predict(input_df)`.
8. FastAPI returns the rounded prediction, raw score, scale (`1–10`), interpretation label, and model name as JSON.
9. Express normalizes the payload and returns HTTP `200` JSON to Next.js.
10. `HomePage` updates state and `PredictionResult` renders the score gauge, numeric score, and interpretation badge.

### Actual Project Folder Structure

```text
mentalHealthML/
├── Mental_Health_Model.pkl                          # Original trained Scikit-learn Pipeline
├── PROJECT_DOCUMENTATION.md                         # This technical documentation
├── README.md                                        # Quick-start overview
├── Student Social Media And Mental Health Impact.csv# Training dataset (5,000 rows)
├── Untitled.ipynb                                   # Model exploration & training notebook
├── backend/                                         # Express.js API gateway (ES Modules)
│   ├── .env                                         # Backend environment variables (local)
│   ├── .env.example                                 # Backend env template
│   ├── .gitignore
│   ├── package.json
│   ├── package-lock.json
│   ├── server.js                                    # App entry point, middleware, server listen
│   ├── config/
│   │   ├── env.js                                   # Environment variable loader & defaults
│   │   └── featureSchema.js                         # Validation schema & payload sanitizer
│   ├── controllers/
│   │   └── predictionController.js                  # HTTP handlers for /health and /predict
│   ├── routes/
│   │   └── predictionRoutes.js                      # Express Router mounted at /api
│   └── services/
│       └── mlService.js                             # Axios client for Python ML service
├── frontend/                                        # Next.js (JavaScript) + Tailwind CSS UI
│   ├── .env.example                                 # Frontend env template
│   ├── .env.local                                   # Frontend local environment variables
│   ├── .eslintrc.json                               # ESLint config (next/core-web-vitals)
│   ├── .gitignore
│   ├── jsconfig.json                                # @/* path alias -> ./src/*
│   ├── next.config.mjs                              # Next.js configuration
│   ├── package.json
│   ├── package-lock.json
│   ├── postcss.config.mjs                           # PostCSS plugins (tailwindcss, autoprefixer)
│   ├── tailwind.config.js                           # Tailwind content scan configuration
│   └── src/
│       ├── app/
│       │   ├── globals.css                          # Tailwind directives & base body styles
│       │   ├── layout.js                            # Root HTML layout & metadata
│       │   └── page.js                              # Main client page (HomePage)
│       ├── components/
│       │   ├── Navbar.jsx                           # Top header & service status pill
│       │   ├── PredictionForm.jsx                   # 12-feature student input form
│       │   └── PredictionResult.jsx                 # Score card, gauge, loading & error states
│       ├── constants/
│       │   └── formOptions.js                       # Defaults, options, validation & payload builder
│       └── lib/
│           └── api.js                               # Fetch helpers for /api/predict & /api/health
└── ml-service/                                      # Python FastAPI ML inference service
    ├── .gitignore
    ├── Mental_Health_Model.pkl                      # Copy of trained Scikit-learn Pipeline
    ├── main.py                                      # FastAPI app, Pydantic schema, inference logic
    └── requirements.txt                             # Python package requirements
```

### Role of Each Folder

- `backend/config/`: Centralizes environment parsing (`env.js`) and input feature validation rules (`featureSchema.js`).
- `backend/routes/`: Maps HTTP methods and paths to controller functions (`predictionRoutes.js`).
- `backend/controllers/`: Handles request validation, invokes services, and formats HTTP responses (`predictionController.js`).
- `backend/services/`: Encapsulates outbound HTTP communication with the FastAPI ML service via Axios (`mlService.js`).
- `frontend/src/app/`: Next.js App Router entry points (`layout.js`, `page.js`, `globals.css`).
- `frontend/src/components/`: Reusable presentational and form UI components (`Navbar.jsx`, `PredictionForm.jsx`, `PredictionResult.jsx`).
- `frontend/src/constants/`: Shared form defaults, dropdown values, validation rules, and payload serializer (`formOptions.js`).
- `frontend/src/lib/`: Frontend API client wrapper (`api.js`).
- `ml-service/`: Isolated Python runtime that owns `Mental_Health_Model.pkl` and performs Scikit-learn inference.

---

## 2. Backend Documentation

The backend is implemented entirely with **ES Modules** (`"type": "module"` in `backend/package.json`). All files use `import` / `export` / `export default` with explicit `.js` extensions on relative imports.

### A. Routes

Routes are defined in two places:
1. Root discovery route in `backend/server.js` (`GET /`).
2. Prediction router in `backend/routes/predictionRoutes.js`, mounted at `/api` via `app.use("/api", predictionRoutes)` in `backend/server.js`.

#### Route 1: `GET /`
- **File**: `backend/server.js` (inline handler, lines 26–35)
- **HTTP Method**: `GET`
- **API Endpoint**: `/`
- **Controller Function**: Inline anonymous `(req, res)` handler
- **Purpose**: Basic API landing/discovery response listing available endpoints.
- **Expected Request Body / Parameters**: None.
- **Expected Response (`200 OK`)**:
  ```json
  {
    "status": "ok",
    "message": "Student Mental Health Prediction API",
    "endpoints": {
      "health": "GET /api/health",
      "predict": "POST /api/predict"
    }
  }
  ```
- **Middleware Used**: Global `cors` and `express.json({ limit: "100kb" })`.

#### Route 2: `GET /api/health`
- **File**: `backend/routes/predictionRoutes.js` (`router.get("/health", getHealth)`)
- **HTTP Method**: `GET`
- **API Endpoint**: `/api/health`
- **Controller Function**: `getHealth` in `backend/controllers/predictionController.js`
- **Purpose**: Reports backend health and checks whether the Python ML service is reachable.
- **Expected Request Body / Parameters**: None.
- **Expected Response (`200 OK`)**:
  ```json
  {
    "status": "ok",
    "service": "student-mental-health-backend",
    "timestamp": "2026-12-05T15:33:12.392Z",
    "mlService": {
      "reachable": true,
      "status": 200,
      "details": {
        "status": "ok",
        "model_loaded": true,
        "model_path": "Mental_Health_Model.pkl",
        "expected_features": ["Study_Hours", "..."]
      }
    }
  }
  ```
  *(When the Python service is unreachable, `mlService` is `{ "reachable": false, "error": "..." }` and HTTP status remains `200`.)*
- **Middleware Used**: Global `cors` and `express.json({ limit: "100kb" })`.

#### Route 3: `POST /api/predict`
- **File**: `backend/routes/predictionRoutes.js` (`router.post("/predict", predictMentalHealth)`)
- **HTTP Method**: `POST`
- **API Endpoint**: `/api/predict`
- **Controller Function**: `predictMentalHealth` in `backend/controllers/predictionController.js`
- **Purpose**: Validates student input features, forwards them to the Python ML service, and returns the predicted Mental Health Score.
- **Expected Request Body** (`application/json`, all 12 fields required):
  - `Age` (integer, `15`–`60`)
  - `Gender` (`"Female"` | `"Male"`)
  - `Grouped_country` (`"Australia"` | `"Canada"` | `"France"` | `"Germany"` | `"India"` | `"Mexico"` | `"Turkey"` | `"UK"` | `"USA"` | `"Other"`)
  - `Academic_Level` (`"High School"` | `"Undergraduate"` | `"Graduate"`)
  - `Most_Used_Platform` (`"Facebook"` | `"Instagram"` | `"KakaoTalk"` | `"LINE"` | `"LinkedIn"` | `"Snapchat"` | `"TikTok"` | `"Twitter"` | `"VKontakte"` | `"WeChat"` | `"WhatsApp"` | `"YouTube"`)
  - `Purpose_Of_Use` (`"Education"` | `"Entertainment"` | `"Networking"` | `"News"`)
  - `Avg_Daily_Usage_Hours` (number, `0`–`24`)
  - `Daily_Unlocks` (integer, `0`–`1000`)
  - `Study_Hours` (number, `0`–`24`)
  - `Physical_Activity_Hours` (number, `0`–`24`)
  - `Sleep_Hours_Per_Night` (number, `0`–`24`)
  - `Stress_Level` (`"Low"` | `"Medium"` | `"High"` | `"Very High"`)
- **Expected Responses**:
  - `200 OK`:
    ```json
    {
      "success": true,
      "prediction": 6.06,
      "score_scale": { "min": 1, "max": 10 },
      "interpretation": "Moderate Mental Well-being",
      "model": "RandomForestRegressor Pipeline"
    }
    ```
  - `400 Bad Request` (validation failure):
    ```json
    {
      "success": false,
      "message": "Invalid student input data.",
      "errors": {
        "Age": "Age must be between 15 and 60."
      }
    }
    ```
  - `502` / `503` / `504` (ML service upstream error, unreachable, or timeout) handled by global error middleware.
- **Middleware Used**: Global `cors`, `express.json({ limit: "100kb" })`, and global error-handling middleware in `backend/server.js`.

#### Route Summary Table

| Route File | Method | Endpoint | Controller | Purpose | Middleware |
|---|---|---|---|---|---|
| `backend/server.js` | `GET` | `/` | Inline handler | API metadata & endpoint index | `cors`, `express.json` |
| `backend/routes/predictionRoutes.js` | `GET` | `/api/health` | `getHealth` | Backend & ML service health check | `cors`, `express.json` |
| `backend/routes/predictionRoutes.js` | `POST` | `/api/predict` | `predictMentalHealth` | Validate input & return ML prediction | `cors`, `express.json`, error handler |

---

### B. Controllers

**File**: `backend/controllers/predictionController.js`

1. **`getHealth(req, res)`**
   - **Called by**: `GET /api/health` in `backend/routes/predictionRoutes.js`.
   - **Services/Utilities Used**: `checkMlServiceHealth` from `../services/mlService.js`.
   - **Execution Flow**:
     1. Calls `await checkMlServiceHealth()` to probe FastAPI's `/health` endpoint.
     2. Returns HTTP `200` JSON containing `status: "ok"`, `service: "student-mental-health-backend"`, an ISO `timestamp`, and the `mlService` status object.

2. **`predictMentalHealth(req, res, next)`**
   - **Called by**: `POST /api/predict` in `backend/routes/predictionRoutes.js`.
   - **Services/Utilities Used**: `validatePredictionPayload` from `../config/featureSchema.js` and `requestPrediction` from `../services/mlService.js`.
   - **Execution Flow**:
     1. Passes `req.body` into `validatePredictionPayload(req.body)`.
     2. If `validation.isValid` is `false`, immediately returns HTTP `400` JSON with `success: false`, `message: "Invalid student input data."`, and `errors: validation.errors`.
     3. Calls `await requestPrediction(validation.data)` with the sanitized 12-feature object.
     4. Maps the FastAPI response (`predicted_mental_health_score`, `score_scale`, `interpretation`, `model`) to HTTP `200` JSON (`{ success: true, prediction, score_scale, interpretation, model }`).
     5. If `requestPrediction` throws an error (network failure, timeout, or upstream error), passes `error` to `next(error)` so the global error middleware responds with the appropriate status code (`502`, `503`, or `504`).

---

### C. Services

**File**: `backend/services/mlService.js`

Uses a module-scoped Axios instance (`mlClient`) configured with `baseURL: config.mlServiceUrl`, `timeout: config.mlServiceTimeoutMs`, and `Content-Type: application/json`.

1. **`checkMlServiceHealth()`**
   - **Used by**: `getHealth` in `backend/controllers/predictionController.js`.
   - **External Communication**: Sends `GET /health` to the Python FastAPI service via `mlClient.get("/health")`.
   - **Input**: None.
   - **Returns**:
     - On success: `{ reachable: true, status: response.status, details: response.data }`.
     - On error: `{ reachable: false, error: error.code || error.message }`.

2. **`requestPrediction(studentData)`**
   - **Used by**: `predictMentalHealth` in `backend/controllers/predictionController.js`.
   - **External Communication**: Sends `POST /predict` to the Python FastAPI service via `mlClient.post("/predict", studentData)`.
   - **Input**: Validated 12-field student feature object (`validation.data`).
   - **Returns**: FastAPI JSON response (`response.data`).
   - **Error Mapping**:
     - If `error.response` exists (ML service returned HTTP error): throws `Error` with `statusCode` set to `502` (for upstream 5xx) or the upstream 4xx status, plus `details: error.response.data`.
     - If `error.code === "ECONNABORTED"` (timeout): throws `Error` with `statusCode = 504`.
     - Otherwise (connection refused / network error): throws `Error` with `statusCode = 503` and message `"Unable to connect to the Python ML service. Ensure it is running."`.

---

### D. Middleware

All middleware is registered directly in `backend/server.js` (there is no separate `middleware/` directory):

| Location | Middleware Function / Registration | Purpose | Applied To |
|---|---|---|---|
| `backend/server.js` (lines 8–22) | `cors({ origin(...), methods: ["GET", "POST", "OPTIONS"], allowedHeaders: ["Content-Type"] })` | Validates `Origin` header against `config.allowedOrigins`; allows requests with no `Origin` (e.g., `curl` / server-to-server) and rejects disallowed origins with HTTP `403`. | All routes |
| `backend/server.js` (line 24) | `express.json({ limit: "100kb" })` | Parses incoming JSON request bodies up to `100kb` into `req.body`. | All routes |
| `backend/server.js` (lines 39–44) | 404 Not-Found handler `(req, res) => ...` | Catches any unmatched method/URL and returns HTTP `404` JSON `{ success: false, message }`. | Unmatched routes |
| `backend/server.js` (lines 46–62) | Global error handler `(err, req, res, next) => ...` | Maps malformed JSON (`err.type === "entity.parse.failed"`) to `400`, uses `err.statusCode` or `500`, logs errors when `config.nodeEnv !== "test"`, and sends structured JSON `{ success: false, message, details? }`. | Forwarded errors (`next(err)`) & parse/CORS errors |

---

### E. Configuration and Utilities

- **`backend/server.js`**: Initializes Express (`const app = express()`), attaches `cors` and `express.json`, defines `GET /`, mounts `predictionRoutes` at `/api`, attaches 404 and error handlers, starts the HTTP server on `config.port`, and exports `app` as default (`export default app`).
- **`backend/package.json`**:
  - `"type": "module"` enables native Node.js ES Modules across `backend/`.
  - `"main": "server.js"`
  - `"scripts"`:
    - `"dev": "nodemon server.js"` — starts the backend with Nodemon watching for file changes.
    - `"start": "node server.js"` — runs the Express server directly with Node.js.
- **Environment Variables** (`backend/.env`, `backend/.env.example`, loaded by `dotenv.config()` in `backend/config/env.js`):
  - `PORT`: Port number for the Express HTTP server.
  - `NODE_ENV`: Runtime environment mode (e.g., development vs test).
  - `FRONTEND_URL`: Comma-separated allowed CORS origin(s) for the Next.js frontend.
  - `ML_SERVICE_URL`: Base URL of the Python FastAPI ML service (trailing slashes stripped in `env.js`).
  - `ML_SERVICE_TIMEOUT_MS`: Axios request timeout in milliseconds.
- **Validation Utility (`backend/config/featureSchema.js`)**:
  - Exports `FEATURE_SCHEMA` defining exact numeric bounds (`min`, `max`, `integer`, `label`) and allowed categorical string arrays for all 12 model features.
  - Exports `validatePredictionPayload(body)`, which checks that `body` is a plain JSON object, validates every numeric and categorical field, trims strings, converts numeric inputs via `Number()`, and returns `{ isValid, errors, data }`.
- **Axios Configuration (`backend/services/mlService.js`)**: Configured via `axios.create({ baseURL, timeout, headers: { "Content-Type": "application/json" } })`.
- **Nodemon & ES Module Configuration**: Nodemon `^3.1.9` (`3.1.14` installed) watches `.js,.mjs,.cjs,.json` and runs `node server.js`, which executes in ESM mode because `"type": "module"` is set in `backend/package.json`.

---

## 3. Frontend Documentation

The frontend (`frontend/`) uses the Next.js App Router with JavaScript only (`jsconfig.json` maps `@/*` to `./src/*`).

### A. Pages and Components

#### 1. Root Layout (`frontend/src/app/layout.js`)
- **Component Name**: `RootLayout`
- **Purpose**: Wraps every page in `<html lang="en">` and a styled `<body>`, imports `globals.css`, and exports Next.js `metadata` (`title`, `description`).
- **Props**: `{ children }`
- **API Calls**: None.

#### 2. Home Page (`frontend/src/app/page.js`)
- **Component Name**: `HomePage` (`"use client"`)
- **Purpose**: Main application page hosting the header, project introduction, 12-feature form, live prediction result panel, and architecture summary card.
- **State**:
  - `formValues` (object): Controlled form values initialized from `INITIAL_FORM_VALUES`.
  - `fieldErrors` (object): Per-field validation messages keyed by feature name.
  - `isLoading` (boolean): Tracks pending `POST /api/predict` request.
  - `predictionResult` (object | null): Stores API response from `/api/predict`.
  - `requestError` (string): Stores top-level API or network error message.
  - `apiStatus` (`"checking"` | `"online"` | `"degraded"` | `"offline"`): Tracks service health for `Navbar`.
- **Hooks & Event Handlers**:
  - `useEffect` (on mount): Calls `fetchBackendHealth()`. Sets `apiStatus` to `"online"` if `health?.mlService?.reachable` is true, `"degraded"` if backend responds but ML is unreachable, or `"offline"` on request failure.
  - `handleFieldChange(field, value)`: Updates `formValues[field]` and clears `fieldErrors[field]` if present.
  - `handleFillSample()`: Populates `formValues` with `SAMPLE_FORM_VALUES` and clears errors.
  - `handleReset()`: Resets `formValues`, `fieldErrors`, `predictionResult`, and `requestError`.
  - `handleSubmit(event)`: Prevents default submit, runs `validateStudentForm(formValues)`, sets `fieldErrors` if invalid, otherwise sets `isLoading = true`, builds payload via `buildPredictionPayload(formValues)`, calls `predictMentalHealth(payload)`, updates `predictionResult` and `apiStatus` (`"online"`), or catches errors into `fieldErrors` / `requestError`.
- **API Endpoints Called**: `GET /api/health` (via `fetchBackendHealth`) and `POST /api/predict` (via `predictMentalHealth`).

#### 3. Navigation Header (`frontend/src/components/Navbar.jsx`)
- **Component Name**: `Navbar`
- **Purpose**: Sticky top bar showing brand identity (`MindPulse ML — Student Mental Health Predictor`) and a live service status pill.
- **Main UI Elements**: SVG brand badge, title/subtitle, and status indicator pill (`"API & ML Service Online"`, `"Backend Online • ML Offline"`, `"Backend Unreachable"`, or `"Checking Services..."`).
- **Props**: `{ apiStatus }`
- **State / Handlers / API Calls**: None (pure presentational).

#### 4. Student Input Form (`frontend/src/components/PredictionForm.jsx`)
- **Component Name**: `PredictionForm` (`"use client"`)
- **Purpose**: Renders all 12 training feature inputs grouped into three sections, plus **Load Sample**, **Reset**, and **Predict Mental Health Score** buttons.
- **Main UI Elements**:
  - Internal helper `FieldWrapper` (`id`, `label`, `hint`, `error`, `children`) displaying labels, range hints, and inline error alerts (`role="alert"`).
  - **Section 1 — Demographics & Academic Context**: `Age` (number input), `Gender` (select), `Academic_Level` (select), `Grouped_country` (select labeled `"Country / Region"`).
  - **Section 2 — Social Media Usage**: `Most_Used_Platform` (select), `Purpose_Of_Use` (select), `Avg_Daily_Usage_Hours` (number input), `Daily_Unlocks` (number input).
  - **Section 3 — Daily Routine & Stress**: `Study_Hours` (number input), `Physical_Activity_Hours` (number input), `Sleep_Hours_Per_Night` (number input), and `Stress_Level` (4 selectable button pills: `Low`, `Medium`, `High`, `Very High`).
  - Submit button displaying `"Predicting Score..."` with an animated SVG spinner while `isLoading` is `true`.
- **Props**: `{ values, errors, isLoading, onChange, onSubmit, onReset, onFillSample }`
- **Functions**: `renderNumericField(name)`, `renderSelectField(name, label, placeholder)`, `getInputClass(hasError)`.

#### 5. Prediction Result Panel (`frontend/src/components/PredictionResult.jsx`)
- **Component Name**: `PredictionResult`
- **Purpose**: Displays the prediction output or current request state in the sidebar.
- **Main UI Elements** (four conditional states):
  1. `isLoading === true`: Animated skeleton placeholder card.
  2. `error` non-empty: Rose-tinted alert box (`role="alert"`) titled `"Prediction Unavailable"` showing the error message.
  3. `!result`: Dashed empty-state card (`"Ready to Predict"`) prompting the user to submit the form.
  4. `result` present: Score card displaying `score.toFixed(2) / 10`, color-coded interpretation badge (`getScoreTheme(score)`), animated horizontal progress bar (`0%–100%`), scale markers (`1`, `5.5`, `10`), and model pipeline note.
- **Props**: `{ result, error, isLoading }`

---

### B. API Integration

**File**: `frontend/src/lib/api.js`

- Reads `process.env.NEXT_PUBLIC_API_URL` (defined in `frontend/.env.local`, fallback `"http://localhost:5000"`), stripping trailing slashes.
- **`predictMentalHealth(payload)`**:
  - Calls `fetch(`${API_BASE_URL}/api/predict`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) })`.
  - Sends the 12-property JSON object constructed by `buildPredictionPayload(values)` in `frontend/src/constants/formOptions.js` (numeric fields coerced with `Number(...)`, categorical fields as strings).
  - Parses JSON safely (`try { data = await response.json(); } catch { data = null; }`).
  - If `!response.ok`, throws an `Error` decorated with `error.fieldErrors = data?.errors || null` and `error.status = response.status`.
  - On success, returns `data`.
- **`fetchBackendHealth()`**:
  - Calls `fetch(`${API_BASE_URL}/api/health`, { method: "GET", cache: "no-store" })`.
  - Throws if `!response.ok`, otherwise returns parsed JSON.
- **Loading & Error State Management**: Managed in `HomePage` (`frontend/src/app/page.js`) using `isLoading`, `fieldErrors`, and `requestError`, passed as props into `PredictionForm` (disables inputs and shows spinner) and `PredictionResult` (renders skeleton or error alert).

---

### C. Styling

- **Tailwind CSS Configuration (`frontend/tailwind.config.js` & `frontend/postcss.config.mjs`)**: Scans `./src/pages/**/*.{js,jsx}`, `./src/components/**/*.{js,jsx}`, and `./src/app/**/*.{js,jsx}` with default Tailwind theme and `tailwindcss` + `autoprefixer` PostCSS plugins.
- **Global CSS (`frontend/src/app/globals.css`)**: Includes `@tailwind base;`, `@tailwind components;`, `@tailwind utilities;`, sets `color-scheme: light`, light background `#f8fafc`, text `#0f172a`, and `font-feature-settings`.
- **Reusable UI Components**: `Navbar`, `PredictionForm` (with internal `FieldWrapper`), and `PredictionResult` (with `getScoreTheme` for dynamic emerald/teal/amber/rose color tokens).
- **Responsive Design**:
  - `HomePage` uses `max-w-6xl` container with `grid-cols-1 lg:grid-cols-12`: on mobile/tablet, the form and result stack vertically; on desktop (`lg:`), `PredictionForm` spans 8 columns and the `aside` (`PredictionResult` + architecture card) spans 4 columns with `lg:sticky lg:top-24`.
  - `PredictionForm` uses responsive grids (`grid-cols-1 sm:grid-cols-2`, `sm:grid-cols-3`, and `grid-cols-2 sm:grid-cols-4` for stress-level buttons).

---

## 4. Python ML Service Integration

**Status**: Fully implemented and runnable in `ml-service/main.py` using `ml-service/Mental_Health_Model.pkl`.

- **How Started**: Run via Uvicorn from inside `ml-service/`:
  ```bash
  python -m uvicorn main:app --host 127.0.0.1 --port 8000 --reload
  ```
- **Framework**: **FastAPI** (`FastAPI` app with Pydantic `BaseModel` validation).
- **Model Loading (`lifespan` context manager in `ml-service/main.py`)**:
  - Resolves `MODEL_PATH = Path(__file__).resolve().parent / "Mental_Health_Model.pkl"`.
  - Verifies the file exists (raising `RuntimeError` otherwise) and loads the Scikit-learn `Pipeline` at startup via `joblib.load(MODEL_PATH)` into `model_registry["pipeline"]`, clearing it on shutdown.
- **Endpoints**:
  - `GET /health` (`health_check()`): Verifies `model_registry.get("pipeline")` is loaded (else `503`) and returns `{ status, model_loaded, model_path, expected_features }`.
  - `POST /predict` (`predict(features: StudentFeatures)`): Validates the incoming JSON against the Pydantic `StudentFeatures` model (automatically returning HTTP `422` on invalid types, missing fields, out-of-range numbers, or unknown `Literal` categories).
- **DataFrame Conversion & Prediction**:
  1. Converts Pydantic model to a dict: `payload = features.model_dump()`.
  2. Creates a single-row Pandas DataFrame ordered to match the trained pipeline's `feature_names_in_`:
     `input_df = pd.DataFrame([payload])[EXPECTED_FEATURES]`
  3. Runs `raw_prediction = float(pipeline.predict(input_df)[0])` (which executes the pipeline's `FunctionTransformer(np.log1p)`, `StandardScaler`, `OrdinalEncoder`, `OneHotEncoder`, and `RandomForestRegressor` steps).
  4. Rounds to 2 decimal places (`rounded_prediction = round(raw_prediction, 2)`) and classifies it with `interpret_score(rounded_prediction)` (`>= 7.5`: `"Strong Mental Well-being"`, `>= 6.0`: `"Moderate Mental Well-being"`, `>= 4.5`: `"At-Risk Mental Well-being"`, `< 4.5`: `"High Concern — Consider Support"`).
- **JSON Response Returned**:
  ```json
  {
    "predicted_mental_health_score": 6.06,
    "raw_score": 6.062,
    "score_scale": { "min": 1, "max": 10 },
    "interpretation": "Moderate Mental Well-being",
    "model": "RandomForestRegressor Pipeline"
  }
  ```
- **Error Handling**:
  - Returns HTTP `503` if `pipeline` is `None`.
  - Wraps DataFrame creation and `pipeline.predict()` in `try ... except Exception as exc`, raising `HTTPException(status_code=500, detail=f"Prediction failed: {exc}")`.

---

## 5. Complete Prediction Flow (Step-by-Step Example)

**Example Input**:
`Age: 21`, `Gender: "Female"`, `Grouped_country: "India"`, `Academic_Level: "Undergraduate"`, `Most_Used_Platform: "Instagram"`, `Purpose_Of_Use: "Entertainment"`, `Avg_Daily_Usage_Hours: 4.5`, `Daily_Unlocks: 150`, `Study_Hours: 4.0`, `Physical_Activity_Hours: 1.5`, `Sleep_Hours_Per_Night: 7.0`, `Stress_Level: "Medium"`.

1. **User enters student information in Next.js**:
   - `PredictionForm` (`frontend/src/components/PredictionForm.jsx`) triggers `onChange(name, value)` -> `HomePage.handleFieldChange()` (`frontend/src/app/page.js`), updating `formValues`. Clicking **Predict Mental Health Score** submits the form to `HomePage.handleSubmit()`.
2. **Frontend validates the input**:
   - `handleSubmit()` calls `validateStudentForm(formValues)` in `frontend/src/constants/formOptions.js`. If errors exist, `setFieldErrors(errors)` displays inline messages and aborts. Otherwise `buildPredictionPayload(formValues)` converts numeric strings to numbers and sets `isLoading` to `true`.
3. **Frontend sends an API request to Express**:
   - `handleSubmit()` calls `predictMentalHealth(payload)` in `frontend/src/lib/api.js`, which sends `POST http://localhost:5000/api/predict` with `Content-Type: application/json`.
4. **Express receives the request**:
   - `backend/server.js` passes the request through `cors` and `express.json({ limit: "100kb" })`, then dispatches `/api/predict` via `backend/routes/predictionRoutes.js` to `predictMentalHealth` in `backend/controllers/predictionController.js`.
   - `predictMentalHealth` calls `validatePredictionPayload(req.body)` (`backend/config/featureSchema.js`).
5. **Express calls the Python ML service**:
   - `predictMentalHealth` calls `requestPrediction(validation.data)` in `backend/services/mlService.js`, which sends `POST http://127.0.0.1:8000/predict` via Axios (`mlClient.post("/predict", studentData)`).
6. **Python uses the trained model**:
   - FastAPI (`ml-service/main.py`) validates the JSON into `StudentFeatures` and retrieves the preloaded `model_registry["pipeline"]` (loaded at startup via `joblib.load(MODEL_PATH)`).
   - `predict()` creates `input_df = pd.DataFrame([payload])[EXPECTED_FEATURES]`.
7. **The model predicts the Mental Health Score**:
   - `pipeline.predict(input_df)` runs all Scikit-learn preprocessing (`log1p`, `StandardScaler`, `OrdinalEncoder`, `OneHotEncoder`) and the `RandomForestRegressor`, producing `6.06` for the example input above.
8. **Python returns the prediction**:
   - FastAPI returns HTTP `200` JSON with `predicted_mental_health_score: 6.06`, `raw_score`, `score_scale`, `interpretation: "Moderate Mental Well-being"`, and `model`.
9. **Express forwards the result**:
   - `requestPrediction()` resolves with `response.data`, and `predictionController.predictMentalHealth` responds with HTTP `200` JSON:
     `{ "success": true, "prediction": 6.06, "score_scale": { "min": 1, "max": 10 }, "interpretation": "Moderate Mental Well-being", "model": "RandomForestRegressor Pipeline" }`.
10. **Next.js displays the result**:
    - `HomePage` sets `predictionResult` and `isLoading = false`. `PredictionResult` (`frontend/src/components/PredictionResult.jsx`) renders `6.06 / 10`, the progress bar, and the `"Moderate Mental Well-being"` badge.

---

## 6. API Documentation

### Express.js Backend API (`http://localhost:5000`)

| Method | Endpoint | Route File | Controller | Purpose | Request Body | Response |
|---|---|---|---|---|---|---|
| `GET` | `/` | `backend/server.js` | Inline `(req, res)` | Returns API status and available endpoints | None | `200`: `{ status, message, endpoints }` |
| `GET` | `/api/health` | `backend/routes/predictionRoutes.js` | `getHealth` (`backend/controllers/predictionController.js`) | Checks backend status and Python ML service reachability | None | `200`: `{ status, service, timestamp, mlService }` |
| `POST` | `/api/predict` | `backend/routes/predictionRoutes.js` | `predictMentalHealth` (`backend/controllers/predictionController.js`) | Validates 12 student features and returns predicted Mental Health Score | JSON object with all 12 training features | `200`: `{ success, prediction, score_scale, interpretation, model }` / `400` / `502` / `503` / `504` |

### Python ML Service Internal API (`http://127.0.0.1:8000`)

| Method | Endpoint | Route File | Handler | Purpose | Request Body | Response |
|---|---|---|---|---|---|---|
| `GET` | `/health` | `ml-service/main.py` | `health_check` | Verifies `Mental_Health_Model.pkl` is loaded | None | `200`: `{ status, model_loaded, model_path, expected_features }` / `503` |
| `POST` | `/predict` | `ml-service/main.py` | `predict` | Runs DataFrame conversion and `pipeline.predict()` | `StudentFeatures` JSON (12 fields) | `200`: `{ predicted_mental_health_score, raw_score, score_scale, interpretation, model }` / `422` / `500` / `503` |

---

## 7. Dependencies

### Frontend (`frontend/package.json`)

**Production Dependencies**:
- `next` (`^15.1.6`): React framework providing App Router, bundling, and dev/production server.
- `react` (`^19.0.0`): Component and state rendering library.
- `react-dom` (`^19.0.0`): DOM renderer for React.

**Development Dependencies**:
- `tailwindcss` (`^3.4.17`): Utility-first CSS framework used across all pages and components.
- `postcss` (`^8.4.49`): CSS processing pipeline required by Tailwind CSS.
- `autoprefixer` (`^10.4.20`): Adds vendor prefixes to CSS rules during build.
- `eslint` (`^8.57.1`): JavaScript linter.
- `eslint-config-next` (`^15.1.6`): Next.js ESLint rules (`next/core-web-vitals`).

### Backend (`backend/package.json`)

**Production Dependencies**:
- `express` (`^4.21.2`): Web server and routing framework.
- `axios` (`^1.7.9`): Promise-based HTTP client used in `mlService.js` to call FastAPI.
- `cors` (`^2.8.5`): Express middleware enforcing allowed frontend origins.
- `dotenv` (`^16.4.7`): Loads environment variables from `backend/.env` into `process.env`.

**Development Dependencies**:
- `nodemon` (`^3.1.9`): Automatically restarts `server.js` on file changes during `npm run dev`.

### Python ML Service (`ml-service/requirements.txt`)

- `fastapi` (`>=0.115.0`): ASGI web framework serving `/health` and `/predict`.
- `uvicorn` (`>=0.32.0`): ASGI server running the FastAPI application.
- `pydantic` (`>=2.9.0`): Request schema validation (`StudentFeatures`).
- `joblib` (`>=1.4.0`): Loads the serialized `Mental_Health_Model.pkl` pipeline.
- `pandas` (`>=2.2.0`): Constructs the single-row `DataFrame` with expected column names.
- `numpy` (`>=2.0.0`): Numerical dependency used by Pandas and Scikit-learn (`np.log1p` inside pipeline).
- `scikit-learn` (`==1.9.1`): Provides the `Pipeline`, `ColumnTransformer`, encoders, scalers, and `RandomForestRegressor` classes required to unpickle and run `Mental_Health_Model.pkl`.

---

## 8. Missing or Incomplete Implementations

Inspection of all files in `frontend/`, `backend/`, and `ml-service/` found **no `TODO`, `FIXME`, or `XXX` comments**, **no unused routes, controllers, or services**, and **no unintegrated UI components**. The following architectural gaps and minor omissions exist in the current implementation:

1. **No dedicated `backend/middleware/` folder**: Express middleware (`cors`, `express.json`, 404 handler, and global error handler) lives inline inside `backend/server.js`.
2. **No automated tests**: Neither `frontend/package.json` nor `backend/package.json` defines a `test` script or automated unit/integration tests, and `ml-service/` has no test file.
3. **Health badge checked only once on page mount**: In `frontend/src/app/page.js`, `fetchBackendHealth()` runs only in `useEffect(..., [])`. If a prediction fails due to a `503` error after the page initially loaded as `"online"`, `apiStatus` is not automatically updated to `"degraded"` or `"offline"`.
4. **`GET /api/health` always returns HTTP `200`**: `getHealth` in `backend/controllers/predictionController.js` returns `200` with `mlService.reachable: false` when FastAPI is down, rather than returning a non-200 status for load-balancer readiness checks.
5. **No CORS or `.env` configuration in `ml-service/main.py`**: Works when accessed through the Express gateway, but `ml-service` cannot be called directly from a browser or configured via `.env` without passing CLI arguments to `uvicorn`.
6. **Cross-field lifestyle constraint not validated**: `backend/config/featureSchema.js`, `frontend/src/constants/formOptions.js`, and `ml-service/main.py` validate each hour-based field independently (`0–24`), without checking whether the sum of daily activity, study, social media usage, and sleep exceeds 24 hours.
7. **Duplicate `.pkl` file in root vs `ml-service/`**: `Mental_Health_Model.pkl` remains in the project root alongside `Untitled.ipynb` while a copy lives in `ml-service/Mental_Health_Model.pkl` for the FastAPI service.
