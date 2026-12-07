export const INITIAL_FORM_VALUES = {
  Age: "",
  Gender: "",
  Grouped_country: "",
  Academic_Level: "",
  Most_Used_Platform: "",
  Purpose_Of_Use: "",
  Avg_Daily_Usage_Hours: "",
  Daily_Unlocks: "",
  Study_Hours: "",
  Physical_Activity_Hours: "",
  Sleep_Hours_Per_Night: "",
  Stress_Level: "",
};

export const SAMPLE_FORM_VALUES = {
  Age: "21",
  Gender: "Female",
  Grouped_country: "India",
  Academic_Level: "Undergraduate",
  Most_Used_Platform: "Instagram",
  Purpose_Of_Use: "Entertainment",
  Avg_Daily_Usage_Hours: "4.5",
  Daily_Unlocks: "150",
  Study_Hours: "4.0",
  Physical_Activity_Hours: "1.5",
  Sleep_Hours_Per_Night: "7.0",
  Stress_Level: "Medium",
};

export const SELECT_OPTIONS = {
  Gender: ["Female", "Male"],
  Grouped_country: [
    "Australia",
    "Canada",
    "France",
    "Germany",
    "India",
    "Mexico",
    "Turkey",
    "UK",
    "USA",
    "Other",
  ],
  Academic_Level: ["High School", "Undergraduate", "Graduate"],
  Most_Used_Platform: [
    "Instagram",
    "TikTok",
    "YouTube",
    "Facebook",
    "WhatsApp",
    "Snapchat",
    "Twitter",
    "LinkedIn",
    "WeChat",
    "LINE",
    "KakaoTalk",
    "VKontakte",
  ],
  Purpose_Of_Use: ["Education", "Entertainment", "Networking", "News"],
  Stress_Level: ["Low", "Medium", "High", "Very High"],
};

export const NUMERIC_RULES = {
  Age: {
    label: "Age",
    min: 15,
    max: 60,
    step: 1,
    integer: true,
    placeholder: "e.g. 21",
    hint: "Years (15–60)",
  },
  Avg_Daily_Usage_Hours: {
    label: "Avg. Daily Social Media Usage",
    min: 0,
    max: 24,
    step: 0.1,
    integer: false,
    placeholder: "e.g. 4.5",
    hint: "Hours per day (0–24)",
  },
  Daily_Unlocks: {
    label: "Daily Phone Unlocks",
    min: 0,
    max: 1000,
    step: 1,
    integer: true,
    placeholder: "e.g. 150",
    hint: "Times per day (0–1000)",
  },
  Study_Hours: {
    label: "Daily Study Hours",
    min: 0,
    max: 24,
    step: 0.1,
    integer: false,
    placeholder: "e.g. 4.0",
    hint: "Hours per day (0–24)",
  },
  Physical_Activity_Hours: {
    label: "Physical Activity Hours",
    min: 0,
    max: 24,
    step: 0.1,
    integer: false,
    placeholder: "e.g. 1.5",
    hint: "Hours per day (0–24)",
  },
  Sleep_Hours_Per_Night: {
    label: "Sleep Hours Per Night",
    min: 0,
    max: 24,
    step: 0.1,
    integer: false,
    placeholder: "e.g. 7.0",
    hint: "Hours per night (0–24)",
  },
};

export function validateStudentForm(values) {
  const errors = {};

  for (const [field, rules] of Object.entries(NUMERIC_RULES)) {
    const raw = values[field];
    if (raw === "" || raw === null || raw === undefined) {
      errors[field] = `${rules.label} is required.`;
      continue;
    }

    const num = Number(raw);
    if (!Number.isFinite(num)) {
      errors[field] = `${rules.label} must be a valid number.`;
      continue;
    }

    if (rules.integer && !Number.isInteger(num)) {
      errors[field] = `${rules.label} must be a whole number.`;
      continue;
    }

    if (num < rules.min || num > rules.max) {
      errors[field] = `Must be between ${rules.min} and ${rules.max}.`;
    }
  }

  const requiredSelects = {
    Gender: "Gender",
    Grouped_country: "Country / Region",
    Academic_Level: "Academic Level",
    Most_Used_Platform: "Most Used Platform",
    Purpose_Of_Use: "Purpose of Use",
    Stress_Level: "Stress Level",
  };

  for (const [field, label] of Object.entries(requiredSelects)) {
    if (!values[field] || !SELECT_OPTIONS[field].includes(values[field])) {
      errors[field] = `Please select ${label}.`;
    }
  }

  return errors;
}

export function buildPredictionPayload(values) {
  return {
    Age: Number(values.Age),
    Gender: values.Gender,
    Grouped_country: values.Grouped_country,
    Academic_Level: values.Academic_Level,
    Most_Used_Platform: values.Most_Used_Platform,
    Purpose_Of_Use: values.Purpose_Of_Use,
    Avg_Daily_Usage_Hours: Number(values.Avg_Daily_Usage_Hours),
    Daily_Unlocks: Number(values.Daily_Unlocks),
    Study_Hours: Number(values.Study_Hours),
    Physical_Activity_Hours: Number(values.Physical_Activity_Hours),
    Sleep_Hours_Per_Night: Number(values.Sleep_Hours_Per_Night),
    Stress_Level: values.Stress_Level,
  };
}
