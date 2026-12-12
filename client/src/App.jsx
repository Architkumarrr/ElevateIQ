import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import { PublicRoute, PrivateRoute, OnboardedRoute } from "./components/ProtectedRoute";
import Header from "./components/Header";
import Footer from "./components/Footer";
const LandingPage = lazy(() => import("./pages/LandingPage"));
const LoginPage = lazy(() => import("./pages/LoginPage"));
const RegisterPage = lazy(() => import("./pages/RegisterPage"));
const OnboardingPage = lazy(() => import("./pages/OnboardingPage"));
const DashboardPage = lazy(() => import("./pages/DashboardPage"));
const CareerFitPage = lazy(() => import("./pages/CareerFitPage"));
const ResumePage = lazy(() => import("./pages/ResumePage"));
const QuizPage = lazy(() => import("./pages/QuizPage"));
const ApplicationsPage = lazy(() => import("./pages/ApplicationsPage"));
const SkillPlanPage = lazy(() => import("./pages/SkillPlanPage"));
const LearningResourcesPage = lazy(() => import("./pages/LearningResourcesPage"));
const LearningProgressPage = lazy(() => import("./pages/LearningProgressPage"));

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <div className="app-layout">
            <Header />
            <main className="main-content">
              <Suspense fallback={<div className="page-container" style={{ textAlign: "center", padding: "5rem 0", color: "var(--muted-fg)" }}>Loading ElevateIQ…</div>}>
              <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
                <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />
                <Route path="/onboarding" element={<PrivateRoute><OnboardingPage /></PrivateRoute>} />
                <Route path="/profile" element={<PrivateRoute><OnboardingPage /></PrivateRoute>} />
                <Route path="/dashboard" element={<PrivateRoute><DashboardPage /></PrivateRoute>} />
                <Route path="/career-fit" element={<OnboardedRoute><CareerFitPage /></OnboardedRoute>} />
                <Route path="/resume" element={<OnboardedRoute><ResumePage /></OnboardedRoute>} />
                <Route path="/quiz" element={<OnboardedRoute><QuizPage /></OnboardedRoute>} />
                <Route path="/applications" element={<OnboardedRoute><ApplicationsPage /></OnboardedRoute>} />
                <Route path="/skill-plan" element={<OnboardedRoute><SkillPlanPage /></OnboardedRoute>} />
                <Route path="/learning-resources" element={<OnboardedRoute><LearningResourcesPage /></OnboardedRoute>} />
                <Route path="/learning-progress" element={<OnboardedRoute><LearningProgressPage /></OnboardedRoute>} />
                <Route path="*" element={<div className="page-container text-center"><h1>404 — Page Not Found</h1><a href="/" className="btn btn-primary" style={{ marginTop: "1rem" }}>Go Home</a></div>} />
              </Routes>
              </Suspense>
            </main>
            <Footer />
          </div>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
