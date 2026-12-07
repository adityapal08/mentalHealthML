"use client";

import { NUMERIC_RULES, SELECT_OPTIONS } from "@/constants/formOptions";

function FieldWrapper({ id, label, hint, error, children }) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-sm font-medium text-slate-700">
          {label}
        </label>
        {hint && <span className="text-xs text-slate-400">{hint}</span>}
      </div>
      {children}
      {error && (
        <p className="text-xs font-medium text-rose-600" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

const inputBaseClass =
  "w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-sm transition focus:outline-none focus:ring-2";

function getInputClass(hasError) {
  return hasError
    ? `${inputBaseClass} border-rose-300 focus:border-rose-500 focus:ring-rose-500/20`
    : `${inputBaseClass} border-slate-200 hover:border-slate-300 focus:border-teal-600 focus:ring-teal-600/20`;
}

export default function PredictionForm({
  values,
  errors,
  isLoading,
  onChange,
  onSubmit,
  onReset,
  onFillSample,
}) {
  const renderNumericField = (name) => {
    const rule = NUMERIC_RULES[name];
    return (
      <FieldWrapper
        key={name}
        id={name}
        label={rule.label}
        hint={rule.hint}
        error={errors[name]}
      >
        <input
          id={name}
          name={name}
          type="number"
          min={rule.min}
          max={rule.max}
          step={rule.step}
          value={values[name]}
          onChange={(e) => onChange(name, e.target.value)}
          placeholder={rule.placeholder}
          disabled={isLoading}
          className={getInputClass(Boolean(errors[name]))}
        />
      </FieldWrapper>
    );
  };

  const renderSelectField = (name, label, placeholder) => (
    <FieldWrapper key={name} id={name} label={label} error={errors[name]}>
      <select
        id={name}
        name={name}
        value={values[name]}
        onChange={(e) => onChange(name, e.target.value)}
        disabled={isLoading}
        className={getInputClass(Boolean(errors[name]))}
      >
        <option value="">{placeholder}</option>
        {SELECT_OPTIONS[name].map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </FieldWrapper>
  );

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm sm:p-8"
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Student Profile &amp; Habits
          </h2>
          <p className="mt-0.5 text-sm text-slate-500">
            Complete all 12 model features to estimate the Mental Health Score.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onFillSample}
            disabled={isLoading}
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100 disabled:opacity-50"
          >
            Load Sample
          </button>
          <button
            type="button"
            onClick={onReset}
            disabled={isLoading}
            className="rounded-lg border border-transparent px-3 py-1.5 text-xs font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
          >
            Reset
          </button>
        </div>
      </div>

      {/* Section 1: Demographics & Academics */}
      <div className="space-y-4">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-teal-700">
          1. Demographics &amp; Academic Context
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {renderNumericField("Age")}
          {renderSelectField("Gender", "Gender", "Select gender")}
          {renderSelectField(
            "Academic_Level",
            "Academic Level",
            "Select academic level"
          )}
          {renderSelectField(
            "Grouped_country",
            "Country / Region",
            "Select country or Other"
          )}
        </div>
      </div>

      {/* Section 2: Social Media Behavior */}
      <div className="mt-7 space-y-4 border-t border-slate-100 pt-6">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-teal-700">
          2. Social Media Usage
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {renderSelectField(
            "Most_Used_Platform",
            "Most Used Platform",
            "Select platform"
          )}
          {renderSelectField(
            "Purpose_Of_Use",
            "Primary Purpose of Use",
            "Select purpose"
          )}
          {renderNumericField("Avg_Daily_Usage_Hours")}
          {renderNumericField("Daily_Unlocks")}
        </div>
      </div>

      {/* Section 3: Daily Routine & Stress */}
      <div className="mt-7 space-y-4 border-t border-slate-100 pt-6">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-teal-700">
          3. Daily Routine &amp; Stress
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {renderNumericField("Study_Hours")}
          {renderNumericField("Physical_Activity_Hours")}
          {renderNumericField("Sleep_Hours_Per_Night")}
        </div>

        <FieldWrapper
          id="Stress_Level"
          label="Stress Level"
          hint="Ordinal self-assessment"
          error={errors.Stress_Level}
        >
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {SELECT_OPTIONS.Stress_Level.map((level) => {
              const selected = values.Stress_Level === level;
              return (
                <button
                  key={level}
                  type="button"
                  disabled={isLoading}
                  onClick={() => onChange("Stress_Level", level)}
                  className={`rounded-xl border px-3 py-2.5 text-sm font-medium transition ${
                    selected
                      ? "border-teal-600 bg-teal-600 text-white shadow-sm"
                      : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                  } disabled:opacity-50`}
                >
                  {level}
                </button>
              );
            })}
          </div>
        </FieldWrapper>
      </div>

      <div className="mt-8 flex flex-col gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-slate-500">
          Preprocessing runs inside the trained Scikit-learn pipeline.
        </p>

        <button
          type="submit"
          disabled={isLoading}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:ring-offset-2 disabled:cursor-not-allowed disabled:bg-teal-400"
        >
          {isLoading ? (
            <>
              <svg
                className="h-4 w-4 animate-spin"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                />
              </svg>
              <span>Predicting Score...</span>
            </>
          ) : (
            <span>Predict Mental Health Score</span>
          )}
        </button>
      </div>
    </form>
  );
}
