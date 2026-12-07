"use client";

import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import PredictionForm from "@/components/PredictionForm";
import PredictionResult from "@/components/PredictionResult";
import {
  INITIAL_FORM_VALUES,
  SAMPLE_FORM_VALUES,
  buildPredictionPayload,
  validateStudentForm,
} from "@/constants/formOptions";
import { fetchBackendHealth, predictMentalHealth } from "@/lib/api";

export default function HomePage() {
  const [formValues, setFormValues] = useState(INITIAL_FORM_VALUES);
  const [fieldErrors, setFieldErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [predictionResult, setPredictionResult] = useState(null);
  const [requestError, setRequestError] = useState("");
  const [apiStatus, setApiStatus] = useState("checking");

  useEffect(() => {
    let mounted = true;

    async function checkStatus() {
      try {
        const health = await fetchBackendHealth();
        if (!mounted) return;
        setApiStatus(health?.mlService?.reachable ? "online" : "degraded");
      } catch {
        if (!mounted) return;
        setApiStatus("offline");
      }
    }

    checkStatus();
    return () => {
      mounted = false;
    };
  }, []);

  const handleFieldChange = (field, value) => {
    setFormValues((prev) => ({ ...prev, [field]: value }));

    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleFillSample = () => {
    setFormValues(SAMPLE_FORM_VALUES);
    setFieldErrors({});
    setRequestError("");
  };

  const handleReset = () => {
    setFormValues(INITIAL_FORM_VALUES);
    setFieldErrors({});
    setPredictionResult(null);
    setRequestError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setRequestError("");

    const errors = validateStudentForm(formValues);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setIsLoading(true);

    try {
      const payload = buildPredictionPayload(formValues);
      const data = await predictMentalHealth(payload);
      setPredictionResult(data);
      setApiStatus("online");
    } catch (err) {
      if (err.fieldErrors) {
        setFieldErrors(err.fieldErrors);
      }
      setPredictionResult(null);
      setRequestError(
        err.message || "Something went wrong while requesting a prediction."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar apiStatus={apiStatus} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <section className="mb-8 max-w-3xl">
          <span className="inline-flex items-center rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-700 ring-1 ring-inset ring-teal-600/20">
            Random Forest Regression Pipeline
          </span>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Student Mental Health Prediction
          </h1>
          <p className="mt-2.5 text-base text-slate-600">
            Evaluate how daily study load, sleep, physical activity, stress, and
            social media habits relate to an estimated Mental Health Score on a
            1–10 scale.
          </p>
        </section>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-8">
            <PredictionForm
              values={formValues}
              errors={fieldErrors}
              isLoading={isLoading}
              onChange={handleFieldChange}
              onSubmit={handleSubmit}
              onReset={handleReset}
              onFillSample={handleFillSample}
            />
          </div>

          <aside className="space-y-6 lg:sticky lg:top-24 lg:col-span-4">
            <PredictionResult
              result={predictionResult}
              error={requestError}
              isLoading={isLoading}
            />

            <div className="rounded-2xl border border-slate-200/80 bg-white/80 p-5 shadow-sm">
              <h3 className="text-sm font-semibold text-slate-900">
                Service Architecture
              </h3>
              <ul className="mt-3 space-y-2.5 text-xs text-slate-600">
                <li className="flex items-center justify-between">
                  <span>1. Next.js UI</span>
                  <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-slate-700">
                    :3000
                  </span>
                </li>
                <li className="flex items-center justify-between">
                  <span>2. Express.js API</span>
                  <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-slate-700">
                    :5000
                  </span>
                </li>
                <li className="flex items-center justify-between">
                  <span>3. FastAPI ML Service</span>
                  <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-slate-700">
                    :8000
                  </span>
                </li>
              </ul>
              <p className="mt-3 border-t border-slate-100 pt-3 text-[11px] leading-relaxed text-slate-500">
                Disclaimer: This score is an ML estimate for educational and
                exploratory insights only, not a clinical assessment.
              </p>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
