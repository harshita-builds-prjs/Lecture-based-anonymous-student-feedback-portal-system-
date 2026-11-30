import React, { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";
import { useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  BookOpen,
  BarChart3,
  Plus,
  Copy,
  X,
  EyeOff,
  Eye,
} from "lucide-react";
import StudentLayout from "../components/StudentLayout";
import { BATCHES, SUBJECTS_BY_BATCH } from "../lib/subjects";

type Lecture = {
  id: number;
  title: string;
  subject: string;
  code: string;
  active: boolean;
};

export default function TeacherLectures() {
  const navigate = useNavigate();

  const [lectures, setLectures] = useState<Lecture[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [lectureTitle, setLectureTitle] = useState("");
  const [batch, setBatch] = useState("");
  const [subject, setSubject] = useState("");
  const [toast, setToast] = useState("");
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
      const fetchLectures = async () => {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setUserId(user.id);
        const { data, error } = await supabase
          .from("lectures")
          .select("*")
          .eq("teacher_id", user.id)
          .order("created_at", { ascending: false });

        if (!error && data) {
          setLectures(data);
        }
      }
      setLoading(false);
    };
    fetchLectures();
  }, []);

  const generateLectureCode = () => {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let result = "";
    for (let i = 0; i < 6; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  };

  const handleCreateLecture = async () => {
    if (!lectureTitle.trim() || !subject.trim()) {
      alert("Please fill all fields.");
      return;
    }

    if (!userId) {
      alert("User not authenticated.");
      return;
    }

    const code = generateLectureCode();

    const { data, error } = await supabase
      .from("lectures")
      .insert({
        teacher_id: userId,
        title: lectureTitle,
        subject: subject,
        code: code,
        active: true,
      })
      .select()
      .single();

    if (error) {
      alert("Error creating lecture: " + error.message);
      return;
    }

    setLectures((prev) => [data, ...prev]);
    setLectureTitle("");
    setBatch("");
    setSubject("");
    setShowModal(false);
    showToast("Lecture created!");
  };

  const handleToggleLecture = async (id: number, currentlyActive: boolean) => {
    const newActive = !currentlyActive;
    const { error } = await supabase
      .from("lectures")
      .update({ active: newActive })
      .eq("id", id);

    if (error) {
      alert("Error updating lecture: " + error.message);
      return;
    }

    setLectures((prev) =>
      prev.map((lecture) =>
        lecture.id === id ? { ...lecture, active: newActive } : lecture
      )
    );
    showToast(currentlyActive ? "Lecture closed!" : "Lecture reopened!");
  };



  const showToast = (message: string) => {
    setToast(message);
    setTimeout(() => {
      setToast("");
    }, 2500);
  };

  return (
    <StudentLayout
      portalTitle="Feedback Portal"
      portalSubtitle="Teacher Dashboard"
      userRole="Teacher"
      navItems={[
        {
          label: "Dashboard",
          icon: <LayoutDashboard size={20} />,
          onClick: () => navigate("/teacher-dashboard"),
        },
        {
          label: "Lectures",
          icon: <BookOpen size={20} />,
          active: true,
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
        <div style={styles.header}>
          <div>
            <h1 style={styles.heading}>Lectures</h1>
            <p style={styles.subheading}>Create and manage your lectures.</p>
          </div>

          <button style={styles.newButton} onClick={() => setShowModal(true)}>
            <Plus size={18} />
            <span>New Lecture</span>
          </button>
        </div>

        {loading ? (
          <div style={styles.emptyBox}>
            Loading your lectures...
          </div>
        ) : lectures.length === 0 ? (
          <div style={styles.emptyBox}>
            No lectures yet. Create your first lecture to get started!
          </div>
        ) : (
          <div style={styles.list}>
            {lectures.map((lecture) => (
              <div key={lecture.id} style={styles.card}>
                <div>
                  <h2 style={styles.title}>{lecture.title}</h2>
                  <p style={styles.subject}>{lecture.subject}</p>

                  <div style={styles.metaRow}>


                    <span
                      style={{
                        ...styles.status,
                        backgroundColor: lecture.active ? "#dff5ee" : "#e5e7eb",
                        color: lecture.active ? "#159a80" : "#6b7280",
                      }}
                    >
                      {lecture.active ? "Active" : "Closed"}
                    </span>
                  </div>
                </div>

                <button
                  style={{
                    ...styles.closeButton,
                    backgroundColor: lecture.active ? "#fff7ed" : "#f0fdf4",
                    border: lecture.active ? "1px solid #fed7aa" : "1px solid #bbf7d0",
                  }}
                  onClick={() => handleToggleLecture(lecture.id, lecture.active)}
                  title={lecture.active ? "Close lecture" : "Reopen lecture"}
                >
                  {lecture.active ? (
                    <EyeOff size={18} color="#ea580c" />
                  ) : (
                    <Eye size={18} color="#059669" />
                  )}
                </button>
              </div>
            ))}
          </div>
        )}

        {showModal && (
          <div style={styles.overlay}>
            <div style={styles.modal}>
              <div style={styles.modalHeader}>
                <h2 style={styles.modalTitle}>Create New Lecture</h2>
                <button
                  style={styles.closeIconButton}
                  onClick={() => setShowModal(false)}
                >
                  <X size={20} />
                </button>
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>Batch / Year</label>
                <select
                  value={batch}
                  onChange={(e) => {
                    setBatch(e.target.value);
                    setSubject("");
                  }}
                  style={{ ...styles.input, backgroundColor: "#fff" }}
                >
                  <option value="" disabled>Select batch</option>
                  {BATCHES.map((b) => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>Subject</label>
                <select
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  disabled={!batch}
                  style={{ 
                    ...styles.input, 
                    backgroundColor: batch ? "#fff" : "#f1f5f9",
                    cursor: batch ? "pointer" : "not-allowed"
                  }}
                >
                  <option value="" disabled>
                    {batch ? "Select a subject" : "Select a batch first"}
                  </option>
                  {batch && SUBJECTS_BY_BATCH[batch]?.length > 0 ? (
                    SUBJECTS_BY_BATCH[batch].map((sub) => (
                      <option key={sub} value={sub}>{sub}</option>
                    ))
                  ) : batch ? (
                    <option value="" disabled>Loading subjects...</option>
                  ) : null}
                </select>
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>Lecture Title</label>
                <input
                  type="text"
                  placeholder="e.g., Introduction to Recursion"
                  value={lectureTitle}
                  onChange={(e) => setLectureTitle(e.target.value)}
                  style={styles.input}
                />
              </div>

              <button style={styles.createButton} onClick={handleCreateLecture}>
                Create Lecture
              </button>
            </div>
          </div>
        )}

        {toast && <div style={styles.toast}>{toast}</div>}
      </div>
    </StudentLayout>
  );
}

const styles: { [key: string]: React.CSSProperties } = {
  page: {
    padding: "36px 34px",
    position: "relative",
  },

  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "26px",
  },

  heading: {
    margin: 0,
    fontSize: "38px",
    fontWeight: 800,
    color: "#12202b",
  },

  subheading: {
    marginTop: "8px",
    fontSize: "18px",
    color: "#607383",
  },

  newButton: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    backgroundColor: "#159a80",
    color: "#fff",
    border: "none",
    borderRadius: "14px",
    padding: "14px 22px",
    fontWeight: 700,
    fontSize: "16px",
    cursor: "pointer",
  },

  emptyBox: {
    backgroundColor: "#ffffff",
    border: "1px solid #e3e8ec",
    borderRadius: "18px",
    padding: "55px 40px",
    textAlign: "center",
    color: "#6b7280",
    fontSize: "18px",
  },

  list: {
    display: "flex",
    flexDirection: "column",
    gap: "18px",
  },

  card: {
    backgroundColor: "#ffffff",
    border: "1px solid #e3e8ec",
    borderRadius: "18px",
    padding: "26px 28px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    boxShadow: "0 2px 8px rgba(0,0,0,0.03)",
  },

  title: {
    margin: 0,
    fontSize: "20px",
    fontWeight: 700,
    color: "#12202b",
  },

  subject: {
    margin: "6px 0 14px 0",
    color: "#6b7280",
    fontSize: "16px",
  },

  metaRow: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    flexWrap: "wrap",
  },

  code: {
    backgroundColor: "#e6f4f1",
    color: "#159a80",
    padding: "7px 12px",
    borderRadius: "8px",
    fontWeight: 600,
    fontSize: "14px",
    letterSpacing: "0.5px",
  },

  copyBtn: {
    border: "none",
    background: "transparent",
    cursor: "pointer",
    color: "#6b7280",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },

  status: {
    padding: "6px 12px",
    borderRadius: "999px",
    fontSize: "13px",
    fontWeight: 600,
  },

  closeButton: {
    width: "52px",
    height: "46px",
    borderRadius: "14px",
    border: "none",
    backgroundColor: "#f6ad28",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
  },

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
    maxWidth: "640px",
    backgroundColor: "#ffffff",
    borderRadius: "20px",
    padding: "30px",
    boxShadow: "0 20px 60px rgba(0,0,0,0.2)",
  },

  modalHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "24px",
  },

  modalTitle: {
    margin: 0,
    fontSize: "22px",
    fontWeight: 800,
    color: "#12202b",
  },

  closeIconButton: {
    border: "none",
    background: "transparent",
    cursor: "pointer",
    color: "#6b7280",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },

  inputGroup: {
    marginBottom: "18px",
  },

  label: {
    display: "block",
    marginBottom: "8px",
    fontSize: "16px",
    fontWeight: 600,
    color: "#12202b",
  },

  input: {
    width: "100%",
    padding: "16px 18px",
    borderRadius: "14px",
    border: "2px solid #d9e2e7",
    fontSize: "16px",
    outline: "none",
    boxSizing: "border-box",
  },

  createButton: {
    width: "100%",
    marginTop: "8px",
    backgroundColor: "#159a80",
    color: "#ffffff",
    border: "none",
    borderRadius: "14px",
    padding: "15px",
    fontSize: "16px",
    fontWeight: 700,
    cursor: "pointer",
  },

  toast: {
    position: "fixed",
    right: "24px",
    bottom: "24px",
    backgroundColor: "#ffffff",
    color: "#12202b",
    padding: "22px 30px",
    borderRadius: "16px",
    boxShadow: "0 8px 30px rgba(0,0,0,0.12)",
    border: "1px solid #e5e7eb",
    fontWeight: 600,
    zIndex: 1200,
  },
};