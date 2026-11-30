import { BrowserRouter, Routes, Route } from "react-router-dom";
import Landing from "./pages/Landing";
import SignIn from "./pages/SignIn";
import SignUp from "./pages/SignUp";
import StudentDashboard from "./pages/StudentDashboard";
import StudentFeedbacks from "./pages/StudentFeedbacks";
import StudentFeedbackForm from "./pages/StudentFeedbackForm";
import StudentSuccess from "./pages/StudentSuccess";
import TeacherDashboard from "./pages/TeacherDashboard";
import TeacherLectures from "./pages/TeacherLectures";
import TeacherAnalytics from "./pages/TeacherAnalytics";
import AdminDashboard from "./pages/AdminDashboard";
import AdminFlaggedReviews from "./pages/AdminFlaggedReviews";
import AdminUsers from "./pages/AdminUsers";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route
          path="/signin"
          element={<SignIn goToSignUp={() => (window.location.href = "/signup")} />}
        />
        <Route
          path="/signup"
          element={<SignUp goToSignIn={() => (window.location.href = "/signin")} />}
        />
        <Route path="/student-dashboard" element={<StudentDashboard />} />
        <Route path="/student-feedbacks" element={<StudentFeedbacks />} />
        <Route path="/student-feedback-form" element={<StudentFeedbackForm />} />
        <Route path="/student-success" element={<StudentSuccess />} />
        <Route path="/teacher-dashboard" element={<TeacherDashboard />} />
        <Route path="/teacher-lectures" element={<TeacherLectures />} />
        <Route path="/teacher-analytics" element={<TeacherAnalytics />} />
        <Route path="/admin-dashboard" element={<AdminDashboard />} />
        <Route path="/admin-flagged-reviews" element={<AdminFlaggedReviews />} />
        <Route path="/admin-users" element={<AdminUsers />} />
      </Routes>
    </BrowserRouter>
  );
}