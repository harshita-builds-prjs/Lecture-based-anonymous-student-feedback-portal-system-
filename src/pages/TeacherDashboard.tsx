import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { LayoutDashboard, BookOpen, BarChart3, ArrowUpRight } from "lucide-react";
import StudentLayout from "../components/StudentLayout";
import { supabase } from "../lib/supabase";

export default function TeacherDashboard() {
  const navigate = useNavigate();
  const [totalLectures, setTotalLectures] = useState(0);
  const [activeLectures, setActiveLectures] = useState(0);
  const [totalFeedback, setTotalFeedback] = useState(0);

  useEffect(() => {
    const fetchStats = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: lectures } = await supabase
        .from("lectures")
        .select("id, active")
        .eq("teacher_id", user.id);

      if (lectures) {
        setTotalLectures(lectures.length);
        setActiveLectures(lectures.filter(l => l.active).length);

        if (lectures.length > 0) {
          const lectureIds = lectures.map(l => l.id);
          const { count } = await supabase
            .from("feedback")
            .select('*', { count: 'exact', head: true })
            .in("lecture_id", lectureIds);
          
          if (count !== null) setTotalFeedback(count);
        }
      }
    };
    fetchStats();
  }, []);

  return (
    <StudentLayout
      portalTitle="Feedback Portal"
      portalSubtitle="Teacher Dashboard"
      userRole="Teacher"
      navItems={[
        {
          label: "Dashboard",
          icon: <LayoutDashboard size={20} />,
          active: true,
          onClick: () => navigate("/teacher-dashboard"),
        },
        {
          label: "Lectures",
          icon: <BookOpen size={20} />,
          onClick: () => navigate("/teacher-lectures"),
        },
        {
          label: "Analytics",
          icon: <BarChart3 size={20} />,
          onClick: () => navigate("/teacher-analytics"),
        },
      ]}
    >
      <div style={styles.page}>
        <h1 style={styles.heading}>Teacher Dashboard</h1>
        <p style={styles.subheading}>
          Manage your lectures and view anonymous student feedback.
        </p>

        <div style={styles.statsGrid}>
          <div style={styles.card}>
            <div style={styles.iconBox}>
              <BookOpen size={26} color="#18a085" />
            </div>
            <div>
              <div style={styles.number}>{totalLectures}</div>
              <div style={styles.label}>Total Lectures</div>
            </div>
          </div>

          <div style={styles.card}>
            <div style={styles.iconBox}>
              <BarChart3 size={26} color="#3b82f6" />
            </div>
            <div>
              <div style={styles.number}>{totalFeedback}</div>
              <div style={styles.label}>Total Feedback</div>
            </div>
          </div>

          <div style={styles.card}>
            <div style={styles.iconBox}>
              <ArrowUpRight size={26} color="#22c55e" />
            </div>
            <div>
              <div style={styles.number}>{activeLectures}</div>
              <div style={styles.label}>Active Lectures</div>
            </div>
          </div>
        </div>

        <div style={styles.buttonRow}>
          <button
            style={styles.primaryButton}
            onClick={() => navigate("/teacher-lectures")}
          >
            <BookOpen size={18} />
            <span>Manage Lectures</span>
          </button>

          <button
            style={styles.secondaryButton}
            onClick={() => navigate("/teacher-analytics")}
          >
            <ArrowUpRight size={18} />
            <span>View Analytics</span>
          </button>
        </div>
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

  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(3, minmax(220px, 1fr))",
    gap: "20px",
    marginBottom: "34px",
  },

  card: {
    backgroundColor: "#ffffff",
    border: "1px solid #e3e8ec",
    borderRadius: "18px",
    padding: "32px 28px",
    display: "flex",
    alignItems: "center",
    gap: "18px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.03)",
  },

  iconBox: {
    width: "60px",
    height: "60px",
    borderRadius: "16px",
    backgroundColor: "#f0f4f5",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },

  number: {
    fontSize: "34px",
    fontWeight: 800,
    color: "#12202b",
    lineHeight: 1,
  },

  label: {
    marginTop: "8px",
    fontSize: "16px",
    color: "#6b7b88",
  },

  buttonRow: {
    display: "flex",
    gap: "14px",
    flexWrap: "wrap",
  },

  primaryButton: {
    border: "none",
    borderRadius: "14px",
    backgroundColor: "#159a80",
    color: "#ffffff",
    padding: "14px 22px",
    fontSize: "16px",
    fontWeight: 700,
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },

  secondaryButton: {
    border: "1px solid #d6dde3",
    borderRadius: "14px",
    backgroundColor: "#ffffff",
    color: "#12202b",
    padding: "14px 22px",
    fontSize: "16px",
    fontWeight: 700,
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },
};