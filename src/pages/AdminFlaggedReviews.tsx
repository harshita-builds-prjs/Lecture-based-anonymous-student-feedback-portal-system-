import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { LayoutDashboard, Shield, Users, AlertTriangle } from "lucide-react";
import StudentLayout from "../components/StudentLayout";
import { supabase } from "../lib/supabase";

type FlaggedReviewRow = {
  id: number;
  what_worked_well: string;
  topic_difficulty: string;
  improvements: string;
  detected_words: string;
  status: string;
  created_at: string;
  user_id: string;
  profiles: {
    name: string | null;
    email: string | null;
  } | null;
};

export default function AdminFlaggedReviews() {
  const navigate = useNavigate();

  const [reviews, setReviews] = useState<FlaggedReviewRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    loadFlaggedReviews();
  }, []);

  const loadFlaggedReviews = async () => {
    setLoading(true);
    setErrorMessage("");

    const { data, error } = await supabase
      .from("flagged_reviews")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setErrorMessage(error.message);
      setLoading(false);
      return;
    }

    const rawReviews = data || [];

    if (rawReviews.length > 0) {
      const userIds = [...new Set(rawReviews.map(r => r.user_id))];
      const { data: profilesData } = await supabase
        .from("profiles")
        .select("id, name, email")
        .in("id", userIds);

      if (profilesData) {
        rawReviews.forEach(review => {
          const profile = profilesData.find(p => p.id === review.user_id);
          review.profiles = profile ? { name: profile.name, email: profile.email } : null;
        });
      }
    }

    setReviews(rawReviews as unknown as FlaggedReviewRow[]);
    setLoading(false);
  };

  const formatDate = (value: string | null) => {
    if (!value) return "—";
    return new Date(value).toLocaleDateString();
  };

  return (
    <StudentLayout
      portalTitle="Feedback Portal"
      portalSubtitle="Admin Dashboard"
      userRole="Admin"
      navItems={[
        {
          label: "Dashboard",
          icon: <LayoutDashboard size={20} />,
          onClick: () => navigate("/admin-dashboard"),
        },
        {
          label: "Users",
          icon: <Users size={20} />,
          onClick: () => navigate("/admin-users"),
        },
        {
          label: "Flagged Reviews",
          icon: <Shield size={20} />,
          active: true,
          onClick: () => navigate("/admin-flagged-reviews"),
        },
      ]}
    >
      <div style={styles.page}>
        <div style={styles.headerBlock}>
          <h1 style={styles.pageTitle}>Flagged Reviews</h1>
          <p style={styles.pageSubtitle}>
            Feedback forms flagged due to inappropriate language or suspicious rating patterns.
          </p>
        </div>

        {errorMessage && <div style={styles.errorBox}>{errorMessage}</div>}

        {loading ? (
          <div style={styles.emptyState}>Loading flagged reviews...</div>
        ) : reviews.length === 0 ? (
          <div style={styles.emptyState}>No flagged reviews found. Good job!</div>
        ) : (
          <div style={styles.cardsContainer}>
            {reviews.map((review) => (
              <div key={review.id} style={styles.reviewCard}>
                <div style={styles.cardHeader}>
                  <div>
                    <h3 style={styles.authorName}>
                      {review.profiles?.name || "Unknown Student"}
                    </h3>
                    <div style={styles.authorEmail}>
                      {review.profiles?.email || "No email attached"}
                    </div>
                  </div>
                  <div style={styles.dateLabel}>{formatDate(review.created_at)}</div>
                </div>

                <div style={{
                  ...styles.warningBox, 
                  backgroundColor: review.detected_words.includes('Suspicious') ? '#fff7ed' : '#fff1f2',
                  color: review.detected_words.includes('Suspicious') ? '#c2410c' : '#be123c',
                  borderColor: review.detected_words.includes('Suspicious') ? '#ffedd5' : '#fecdd3'
                }}>
                  <AlertTriangle size={18} />
                  <span>
                    <strong>{review.detected_words.includes('Suspicious') ? 'Pattern Flag' : 'Language Flag'}</strong>: {review.detected_words}
                  </span>
                </div>

                <div style={styles.contentWrap}>
                  <div style={styles.fieldSection}>
                    <div style={styles.fieldLabel}>What worked well</div>
                    <div style={styles.fieldValue}>{review.what_worked_well || "—"}</div>
                  </div>
                  <div style={styles.fieldSection}>
                    <div style={styles.fieldLabel}>Topic difficult to understand</div>
                    <div style={styles.fieldValue}>{review.topic_difficulty || "—"}</div>
                  </div>
                  <div style={styles.fieldSection}>
                    <div style={styles.fieldLabel}>Improvements</div>
                    <div style={styles.fieldValue}>{review.improvements || "—"}</div>
                  </div>
                </div>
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
    padding: "18px 18px 40px 18px",
    width: "100%",
    boxSizing: "border-box",
  },
  headerBlock: {
    marginBottom: "26px",
  },
  pageTitle: {
    margin: 0,
    fontSize: "38px",
    fontWeight: 800,
    color: "#102332",
  },
  pageSubtitle: {
    margin: "8px 0 0 0",
    fontSize: "16px",
    color: "#667786",
  },
  errorBox: {
    marginBottom: "18px",
    backgroundColor: "#fff1f2",
    color: "#be123c",
    border: "1px solid #fecdd3",
    borderRadius: "12px",
    padding: "14px 16px",
    fontSize: "15px",
    fontWeight: 600,
  },
  emptyState: {
    minHeight: "140px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    textAlign: "center",
    color: "#6b7b88",
    fontSize: "18px",
    fontWeight: 500,
    backgroundColor: "#ffffff",
    border: "1px solid #e3e8ec",
    borderRadius: "20px",
  },
  cardsContainer: {
    display: "flex",
    flexDirection: "column",
    gap: "18px",
  },
  reviewCard: {
    backgroundColor: "#ffffff",
    border: "1px solid #e3e8ec",
    borderRadius: "20px",
    padding: "24px",
    boxShadow: "0 6px 18px rgba(0,0,0,0.04)",
  },
  cardHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    borderBottom: "1px solid #edf1f3",
    paddingBottom: "16px",
    marginBottom: "16px",
  },
  authorName: {
    margin: 0,
    fontSize: "18px",
    fontWeight: 800,
    color: "#152733",
  },
  authorEmail: {
    marginTop: "4px",
    fontSize: "14px",
    color: "#6b7b88",
  },
  dateLabel: {
    fontSize: "14px",
    color: "#6b7b88",
    fontWeight: 600,
    backgroundColor: "#f4f6f8",
    padding: "6px 12px",
    borderRadius: "8px",
  },
  warningBox: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    backgroundColor: "#fff1f2",
    color: "#be123c",
    border: "1px solid #fecdd3",
    padding: "12px 16px",
    borderRadius: "10px",
    marginBottom: "20px",
    fontSize: "15px",
  },
  contentWrap: {
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
  fieldSection: {
    display: "flex",
    flexDirection: "column",
    gap: "6px",
  },
  fieldLabel: {
    fontSize: "13px",
    fontWeight: 700,
    textTransform: "uppercase",
    color: "#6b7b88",
    letterSpacing: "0.5px",
  },
  fieldValue: {
    fontSize: "15px",
    color: "#152733",
    lineHeight: 1.5,
    backgroundColor: "#f9fcfc",
    padding: "14px",
    borderRadius: "10px",
    border: "1px solid #edf1f3",
  },
};