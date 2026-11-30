import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  MessageSquare,
  CheckCircle2,
  ArrowRight,
  BookOpen,
  Layers,
  Pencil,
  X,
} from "lucide-react";
import StudentLayout from "../components/StudentLayout";
import { supabase } from "../lib/supabase";
import { BATCHES, SUBJECTS_BY_BATCH } from "../lib/subjects";

export default function StudentDashboard() {
  const navigate = useNavigate();
  const [feedbackCount, setFeedbackCount] = useState(0);
  const [subjectCount, setSubjectCount] = useState(0);
  const [activeLectureCount, setActiveLectureCount] = useState(0);

  // Edit subjects modal state
  const [showModal, setShowModal] = useState(false);
  const [modalBatch, setModalBatch] = useState("");
  const [modalSubjects, setModalSubjects] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState("");
  const [userId, setUserId] = useState<string | null>(null);

  const fetchStats = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    setUserId(user.id);

    // Fetch rows directly - count: exact can silently return null under RLS
    const { data: feedbackData } = await supabase
      .from("feedback")
      .select("id")
      .eq("user_id", user.id);
    if (feedbackData) setFeedbackCount(feedbackData.length);

    const { data: profile } = await supabase
      .from("profiles")
      .select("subjects, batch")
      .eq("id", user.id)
      .single();

    if (profile?.subjects?.length) {
      setSubjectCount(profile.subjects.length);
      setModalBatch(profile.batch || "");
      setModalSubjects(profile.subjects || []);

      const { count: lectureCount } = await supabase
        .from("lectures")
        .select("*", { count: "exact", head: true })
        .eq("active", true)
        .in("subject", profile.subjects);

      if (lectureCount !== null) setActiveLectureCount(lectureCount);
    }
  };

  React.useEffect(() => {
    fetchStats();
  }, []);

  const handleOpenModal = async () => {
    // Refresh current values before opening
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { data: profile } = await supabase
      .from("profiles")
      .select("subjects, batch")
      .eq("id", user.id)
      .single();
    if (profile) {
      setModalBatch(profile.batch || "");
      setModalSubjects(profile.subjects || []);
    }
    setShowModal(true);
  };

  const handleSaveSubjects = async () => {
    if (!modalBatch) {
      alert("Please select a batch.");
      return;
    }
    if (modalSubjects.length === 0) {
      alert("Please select at least one subject.");
      return;
    }
    if (!userId) return;

    setSaving(true);
    const { error } = await supabase
      .from("profiles")
      .update({ batch: modalBatch, subjects: modalSubjects })
      .eq("id", userId);

    setSaving(false);

    if (error) {
      alert("Failed to update: " + error.message);
      return;
    }

    setShowModal(false);
    showToast("Subjects updated successfully!");
    fetchStats(); // Refresh dashboard stats
  };

  const toggleSubject = (sub: string) => {
    setModalSubjects((prev) =>
      prev.includes(sub) ? prev.filter((s) => s !== sub) : [...prev, sub]
    );
  };

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2500);
  };

  return (
    <StudentLayout
      portalTitle="Feedback Portal"
      portalSubtitle="Student Dashboard"
      userRole="Student"
      navItems={[
        {
          label: "Dashboard",
          icon: <LayoutDashboard size={20} />,
          active: true,
          onClick: () => navigate("/student-dashboard"),
        },
        {
          label: "Feedback",
          icon: <MessageSquare size={20} />,
          onClick: () => navigate("/student-feedbacks"),
        },
      ]}
    >
      <div style={styles.page}>
        <div style={styles.topRow}>
          <div>
            <h1 style={styles.heading}>Student Dashboard</h1>
            <p style={styles.subheading}>
              Your feedback helps improve the learning experience for everyone.
            </p>
          </div>
          <button style={styles.editButton} onClick={handleOpenModal}>
            <Pencil size={16} />
            <span>Edit Subjects</span>
          </button>
        </div>

        {/* Stat Cards */}
        <div style={styles.statsGrid}>
          <div style={styles.card}>
            <div style={styles.iconBox}>
              <CheckCircle2 size={26} color="#22c55e" />
            </div>
            <div>
              <div style={styles.number}>{feedbackCount}</div>
              <div style={styles.label}>Feedback Given</div>
            </div>
          </div>

          <div style={styles.card}>
            <div style={{ ...styles.iconBox, backgroundColor: "#eff6ff" }}>
              <Layers size={26} color="#3b82f6" />
            </div>
            <div>
              <div style={styles.number}>{subjectCount}</div>
              <div style={styles.label}>Subjects Enrolled</div>
            </div>
          </div>

          <div style={styles.card}>
            <div style={{ ...styles.iconBox, backgroundColor: "#fef3c7" }}>
              <BookOpen size={26} color="#d97706" />
            </div>
            <div>
              <div style={styles.number}>{activeLectureCount}</div>
              <div style={styles.label}>Active Lectures</div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div style={styles.buttonRow}>
          <button
            style={styles.primaryButton}
            onClick={() => navigate("/student-feedbacks")}
          >
            <MessageSquare size={18} />
            <span>View Available Feedbacks</span>
          </button>

          <button
            style={styles.secondaryButton}
            onClick={() => navigate("/student-feedbacks")}
          >
            <span>Start Feedback</span>
            <ArrowRight size={18} />
          </button>
        </div>
      </div>

      {/* Edit Subjects Modal */}
      {showModal && (
        <div style={styles.overlay}>
          <div style={styles.modal}>
            <div style={styles.modalHeader}>
              <h2 style={styles.modalTitle}>Update Your Subjects</h2>
              <button style={styles.closeBtn} onClick={() => setShowModal(false)}>
                <X size={20} />
              </button>
            </div>

            <p style={styles.modalSub}>
              Select your current year and the subjects you are enrolled in.
            </p>

            {/* Batch Selector */}
            <div style={styles.inputGroup}>
              <label style={styles.inputLabel}>Batch / Year</label>
              <select
                value={modalBatch}
                onChange={(e) => {
                  setModalBatch(e.target.value);
                  setModalSubjects([]);
                }}
                style={styles.select}
              >
                <option value="" disabled>Select your batch</option>
                {BATCHES.map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </div>

            {/* Subject Checkboxes */}
            {modalBatch && SUBJECTS_BY_BATCH[modalBatch]?.length > 0 && (
              <div style={styles.inputGroup}>
                <label style={styles.inputLabel}>Subjects</label>
                <div style={styles.subjectList}>
                  {SUBJECTS_BY_BATCH[modalBatch].map((sub) => (
                    <label key={sub} style={styles.subjectRow}>
                      <input
                        type="checkbox"
                        checked={modalSubjects.includes(sub)}
                        onChange={() => toggleSubject(sub)}
                        style={styles.checkbox}
                      />
                      <span style={styles.subjectName}>{sub}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {modalBatch && SUBJECTS_BY_BATCH[modalBatch]?.length === 0 && (
              <p style={{ color: "#6b7280", fontSize: "15px", marginBottom: "16px" }}>
                No subjects defined for this batch yet.
              </p>
            )}

            <button
              style={{ ...styles.saveBtn, opacity: saving ? 0.6 : 1 }}
              onClick={handleSaveSubjects}
              disabled={saving}
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && <div style={styles.toast}>{toast}</div>}
    </StudentLayout>
  );
}

const styles: { [key: string]: React.CSSProperties } = {
  page: {
    padding: "36px 34px 60px 34px",
  },

  topRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "34px",
    flexWrap: "wrap",
    gap: "16px",
  },

  heading: {
    margin: 0,
    fontSize: "38px",
    fontWeight: 800,
    color: "#12202b",
  },

  subheading: {
    marginTop: "10px",
    marginBottom: 0,
    fontSize: "18px",
    color: "#607383",
  },

  editButton: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    border: "1px solid #d6dde3",
    borderRadius: "12px",
    backgroundColor: "#ffffff",
    color: "#12202b",
    padding: "10px 18px",
    fontSize: "15px",
    fontWeight: 600,
    cursor: "pointer",
    whiteSpace: "nowrap" as const,
  },

  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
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
    backgroundColor: "#059669",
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

  // Modal styles
  overlay: {
    position: "fixed",
    inset: 0,
    backgroundColor: "rgba(0,0,0,0.45)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1000,
  },

  modal: {
    width: "100%",
    maxWidth: "560px",
    backgroundColor: "#ffffff",
    borderRadius: "22px",
    padding: "32px",
    boxShadow: "0 20px 60px rgba(0,0,0,0.2)",
    maxHeight: "85vh",
    overflowY: "auto" as const,
  },

  modalHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "8px",
  },

  modalTitle: {
    margin: 0,
    fontSize: "22px",
    fontWeight: 800,
    color: "#12202b",
  },

  closeBtn: {
    border: "none",
    background: "transparent",
    cursor: "pointer",
    color: "#6b7280",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },

  modalSub: {
    margin: "0 0 24px 0",
    fontSize: "15px",
    color: "#607383",
  },

  inputGroup: {
    marginBottom: "20px",
  },

  inputLabel: {
    display: "block",
    marginBottom: "10px",
    fontSize: "15px",
    fontWeight: 700,
    color: "#12202b",
  },

  select: {
    width: "100%",
    padding: "14px 16px",
    borderRadius: "12px",
    border: "2px solid #d9e2e7",
    fontSize: "15px",
    outline: "none",
    backgroundColor: "#fff",
    boxSizing: "border-box" as const,
  },

  subjectList: {
    display: "flex",
    flexDirection: "column" as const,
    gap: "10px",
    maxHeight: "260px",
    overflowY: "auto" as const,
    border: "1px solid #e3e8ec",
    borderRadius: "14px",
    padding: "16px",
    backgroundColor: "#f9fbfc",
  },

  subjectRow: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    cursor: "pointer",
  },

  checkbox: {
    width: "18px",
    height: "18px",
    accentColor: "#059669",
    flexShrink: 0,
  },

  subjectName: {
    fontSize: "15px",
    color: "#12202b",
  },

  saveBtn: {
    width: "100%",
    backgroundColor: "#059669",
    color: "#ffffff",
    border: "none",
    borderRadius: "14px",
    padding: "15px",
    fontSize: "16px",
    fontWeight: 700,
    cursor: "pointer",
    marginTop: "8px",
  },

  toast: {
    position: "fixed",
    right: "24px",
    bottom: "24px",
    backgroundColor: "#ffffff",
    color: "#12202b",
    padding: "18px 26px",
    borderRadius: "14px",
    boxShadow: "0 8px 30px rgba(0,0,0,0.12)",
    border: "1px solid #e5e7eb",
    fontWeight: 600,
    zIndex: 1200,
  },
};