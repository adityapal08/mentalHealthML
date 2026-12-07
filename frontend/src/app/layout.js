import "./globals.css";

export const metadata = {
  title: "Student Mental Health Predictor",
  description:
    "Predict student mental health scores from study habits, lifestyle, and social media usage using a Scikit-learn Random Forest pipeline.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased bg-gradient-to-b from-slate-50 via-teal-50/30 to-slate-100 text-slate-900">
        {children}
      </body>
    </html>
  );
}
