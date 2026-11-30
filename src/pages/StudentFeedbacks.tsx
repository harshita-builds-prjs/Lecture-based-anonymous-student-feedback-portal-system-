import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { LayoutDashboard, MessageSquare, AlertCircle } from "lucide-react";
import StudentLayout from "../components/StudentLayout";
import { supabase } from "../lib/supabase";

type Lecture = {
  id: number;
  title: string;
  subject: string;
  code: string;
  active: boolean;
  submitted?: boolean;
};

export default function StudentFeedbacks() {
  const navigate = useNavigate();
  const [activeLectures, setActiveLectures] = useState<Lecture[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        const { data: profile } = await supabase
          .from("profiles")
          .select("subjects")
          .eq("id", user.id)
          .single();

        if (profile?.subjects && profile.subjects.length > 0) {
          const { data: lectures, error } = await supabase
            .from("lectures")
            .select("id, title, subject, code, active")
            .eq("active", true)
            .in("subject", profile.subjects);

          const { data: submittedFeedbacks } = await supabase
            .from("feedback")
            .select("lecture_id")
            .eq("user_id", user.id);

          const submittedIds = new Set(submittedFeedbacks?.map((f) => f.lecture_id) || []);

          if (!error && lectures) {
            setActiveLectures(
              lectures.map((l) => ({ ...l, submitted: submittedIds.has(l.id) }))
            );
          }
        }
      } catch (err) {
        console.error("Error fetching available feedbacks:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <StudentLayout
      portalTitle="Feedback Portal"
      portalSubtitle="Student Dashboard"
      userRole="Student"
      navItems={[
        {
          label: "Dashboard",
          icon: <LayoutDashboard size={20} />,
          onClick: () => navigate("/student-dashboard"),
        },
        {
          label: "Feedback",
          icon: <MessageSquare size={20} />,
          active: true,
          onClick: () => navigate("/student-feedbacks"),
        },
      ]}
    >
      <div style={styles.page}>
        <h1 style={styles.heading}>Available Feedbacks</h1>
        <p style={styles.subheading}>
          Lectures for your enrolled subjects that are currently accepting feedback.
        </p>

        {loading ? (
          <div className="py-8 text-center text-slate-500">Loading your feedback sessions...</div>
        ) : activeLectures.length === 0 ? (
          <div style={styles.emptyBox}>
            <AlertCircle size={32} className="text-slate-400 mb-4" />
            <span className="text-lg font-semibold text-slate-800">No active feedbacks</span>
            <span className="text-sm text-slate-500 mt-2">
              There are currently no active feedback sessions for your subjects.
            </span>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {activeLectures.map((lecture) => (
              <div key={lecture.id} className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-teal-500 to-cyan-500 transform origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300"></div>
                <div className="mb-4">
                  <span className="inline-block px-3 py-1 bg-teal-50 text-teal-700 text-xs font-bold rounded-full mb-3 tracking-wide uppercase">
                    {lecture.subject}
                  </span>
                  <h3 className="text-xl font-extrabold text-slate-900 leading-tight mb-2">
                    {lecture.title}
                  </h3>
                </div>
                
                <button
                  onClick={() => !lecture.submitted && navigate("/student-feedback-form", { state: { lecture } })}
                  className={`w-full mt-4 flex items-center justify-center gap-2 py-3 rounded-xl font-semibold transition ${
                    lecture.submitted
                      ? "bg-slate-100 text-slate-500 cursor-not-allowed"
                      : "bg-teal-600 text-white hover:bg-teal-700"
                  }`}
                  disabled={lecture.submitted}
                >
                  <MessageSquare size={18} />
                  {lecture.submitted ? "Submitted ✓" : "Start Feedback"}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </StudentLayout>
  );
}

const styles: { [key: string]: React.CSSProperties } = {
  page: {
    padding: "36px 34px",
  },
  heading: {
    margin: 0,
    fontSize: "38px",
    fontWeight: 800,
    color: "#12202b",
  },
  subheading: {
    marginTop: "10px",
    marginBottom: "34px",
    fontSize: "18px",
    color: "#607383",
  },
  emptyBox: {
    backgroundColor: "#ffffff",
    border: "1px solid #e3e8ec",
    borderRadius: "18px",
    padding: "55px 40px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    textAlign: "center",
  },
};
