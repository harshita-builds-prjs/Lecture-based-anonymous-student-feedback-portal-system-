import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  LayoutDashboard,
  MessageSquare,
  Shield,
  UserCog,
  Users,
  Ban,
} from "lucide-react";
import StudentLayout from "../components/StudentLayout";
import { supabase } from "../lib/supabase";

type ProfileRow = {
  id: string;
  name: string | null;
  email: string | null;
  role: string | null;
  created_at: string | null;
};

type FeedbackRow = {
  id: number;
  user_id: string | null;
  overall_rating: string | null;
};

type FlaggedReviewRow = {
  id: number;
  user_id: string | null;
  detected_words: string | null;
};

type WatchUser = {
  id: string;
  name: string;
  email: string;
  badCount: number;
  reason: "rating" | "language";
  detail: string;
};

export default function AdminDashboard() {
  const navigate = useNavigate();

  const [profiles, setProfiles] = useState<ProfileRow[]>([]);
  const [feedback, setFeedback] = useState<FeedbackRow[]>([]);
  const [flaggedReviews, setFlaggedReviews] = useState<FlaggedReviewRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    setLoading(true);
    setErrorMessage("");

    const [profilesRes, feedbackRes, flaggedRes] = await Promise.all([
      supabase
        .from("profiles")
        .select("id, name, email, role, created_at")
        .order("created_at", { ascending: false }),

      supabase.from("feedback").select("id, user_id, overall_rating"),

      supabase.from("flagged_reviews").select("id, user_id, detected_words"),
    ]);

    if (profilesRes.error) { setErrorMessage(profilesRes.error.message); setLoading(false); return; }
    if (feedbackRes.error) { setErrorMessage(feedbackRes.error.message); setLoading(false); return; }
    if (flaggedRes.error) { setErrorMessage(flaggedRes.error.message); setLoading(false); return; }

    setProfiles((profilesRes.data || []) as ProfileRow[]);
    setFeedback((feedbackRes.data || []) as FeedbackRow[]);
    setFlaggedReviews((flaggedRes.data || []) as FlaggedReviewRow[]);
    setLoading(false);
  };

  const totalUsers = profiles.length;
  const totalFeedback = feedback.length;
  const flaggedReviewsCount = flaggedReviews.length;

  // Language violations = flagged entries where detected_words is NOT a suspicious pattern message
  const languageViolations = flaggedReviews.filter(
    (f) => f.detected_words && !f.detected_words.startsWith("Suspicious rating pattern")
  );
  const languageViolationsCount = languageViolations.length;

  // Students to Watch: rating pattern abusers
  const ratingWatchList = useMemo(() => {
    const badMap = new Map<string, number>();
    feedback.forEach((item) => {
      const rating = (item.overall_rating || "").toLowerCase().trim();
      if ((rating === "poor" || rating === "bad") && item.user_id) {
        badMap.set(item.user_id, (badMap.get(item.user_id) || 0) + 1);
      }
    });

    return profiles
      .filter((p) => p.role?.toLowerCase() === "student")
      .map((p) => ({
        id: p.id,
        name: p.name || p.email || "Unknown",
        email: p.email || "No email",
        badCount: badMap.get(p.id) || 0,
        reason: "rating" as const,
        detail: `${badMap.get(p.id) || 0} poor/bad ratings`,
      }))
      .filter((s) => s.badCount >= 3)
      .sort((a, b) => b.badCount - a.badCount);
  }, [profiles, feedback]);

  // Students to Watch: language violators
  const languageWatchList = useMemo(() => {
    const userViolations = new Map<string, { count: number; words: string }>();
    languageViolations.forEach((f) => {
      if (!f.user_id) return;
      const prev = userViolations.get(f.user_id);
      userViolations.set(f.user_id, {
        count: (prev?.count || 0) + 1,
        words: f.detected_words || "",
      });
    });

    return profiles
      .filter((p) => p.role?.toLowerCase() === "student")
      .flatMap((p) => {
        const v = userViolations.get(p.id);
        if (!v) return [];
        return [{
          id: p.id,
          name: p.name || p.email || "Unknown",
          email: p.email || "No email",
          badCount: v.count,
          reason: "language" as const,
          detail: `Used: "${v.words}"`,
        }];
      });
  }, [profiles, languageViolations]);

  // Merge and deduplicate — if a student appears in both, show both entries
  const studentsToWatch: WatchUser[] = [...ratingWatchList, ...languageWatchList];

  return (
    <StudentLayout
      portalTitle="Feedback Portal"
      portalSubtitle="Admin Dashboard"
      userRole="Admin"
      navItems={[
        {
          label: "Dashboard",
          icon: <LayoutDashboard size={20} />,
          active: true,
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
          onClick: () => navigate("/admin-flagged-reviews"),
        },
      ]}
    >
      <div style={styles.page}>
        <div style={styles.headerBlock}>
          <h1 style={styles.pageTitle}>Admin Dashboard</h1>
          <p style={styles.pageSubtitle}>
            Overview of the entire feedback portal system.
          </p>
        </div>

        {errorMessage && <div style={styles.errorBox}>{errorMessage}</div>}

        <div style={styles.statsGrid}>
          <DashboardCard
            icon={<Users size={28} color="#159a80" />}
            iconBg="#eef9f6"
            value={loading ? "..." : String(totalUsers)}
            label="Total Users"
          />
          <DashboardCard
            icon={<MessageSquare size={28} color="#3b82f6" />}
            iconBg="#eff6ff"
            value={loading ? "..." : String(totalFeedback)}
            label="Total Feedback"
          />
          <DashboardCard
            icon={<Shield size={28} color="#ef4444" />}
            iconBg="#fff1f2"
            value={loading ? "..." : String(flaggedReviewsCount)}
            label="Flagged Reviews"
          />
          <DashboardCard
            icon={<Ban size={28} color="#f97316" />}
            iconBg="#fff7ed"
            value={loading ? "..." : String(languageViolationsCount)}
            label="Language Violations"
          />
        </div>

        <div style={styles.actionRow}>
          <button style={styles.actionButton} onClick={() => navigate("/admin-users")}>
            <UserCog size={20} />
            <span>Manage Users</span>
          </button>
          <button style={styles.dangerButton} onClick={() => navigate("/admin-flagged-reviews")}>
            <Shield size={20} />
            <span>Flagged Reviews ({flaggedReviewsCount})</span>
          </button>
        </div>

        <div style={styles.watchCard}>
          <div style={styles.watchHeader}>
            <div style={styles.watchTitleRow}>
              <AlertTriangle size={24} color="#ef4444" />
              <h2 style={styles.watchTitle}>Students to Watch</h2>
            </div>
            <p style={styles.watchSubtitle}>
              Students flagged for suspicious rating patterns or language violations.
            </p>
          </div>

          {loading ? (
            <div style={styles.emptyState}>Loading dashboard data...</div>
          ) : studentsToWatch.length === 0 ? (
            <div style={styles.emptyState}>No students flagged. All good! ✅</div>
          ) : (
            <div style={styles.watchList}>
              {studentsToWatch.map((student, idx) => (
                <div key={`${student.id}-${idx}`} style={styles.watchItem}>
                  <div>
                    <div style={styles.watchName}>{student.name}</div>
                    <div style={styles.watchEmail}>{student.email}</div>
                    <div style={styles.watchDetail}>{student.detail}</div>
                  </div>
                  <div
                    style={
                      student.reason === "language"
                        ? styles.badgeOrange
                        : styles.badgeRed
                    }
                  >
                    {student.reason === "language" ? "🚫 Language Violation" : "⚠️ Rating Pattern"}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </StudentLayout>
  );
}

function DashboardCard({
  icon,
  iconBg,
  value,
  label,
}: {
  icon: React.ReactNode;
  iconBg: string;
  value: string;
  label: string;
}) {
  return (
    <div style={styles.statCard}>
      <div style={{ ...styles.statIconWrap, backgroundColor: iconBg }}>{icon}</div>
      <div>
        <div style={styles.statValue}>{value}</div>
        <div style={styles.statLabel}>{label}</div>
      </div>
    </div>
  );
}

const styles: { [key: string]: React.CSSProperties } = {
  page: { padding: "18px 18px 40px 18px", width: "100%", boxSizing: "border-box" },
  headerBlock: { marginBottom: "26px" },
  pageTitle: { margin: 0, fontSize: "38px", fontWeight: 800, color: "#102332" },
  pageSubtitle: { margin: "8px 0 0 0", fontSize: "16px", color: "#667786" },
  errorBox: { marginBottom: "18px", backgroundColor: "#fff1f2", color: "#be123c", border: "1px solid #fecdd3", borderRadius: "12px", padding: "14px 16px", fontSize: "15px", fontWeight: 600 },
  statsGrid: { display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: "20px", marginBottom: "24px" },
  statCard: { backgroundColor: "#ffffff", border: "1px solid #e3e8ec", borderRadius: "20px", padding: "28px 24px", display: "flex", alignItems: "center", gap: "18px", minHeight: "120px", boxShadow: "0 6px 18px rgba(0,0,0,0.04)" },
  statIconWrap: { width: "56px", height: "56px", borderRadius: "16px", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 },
  statValue: { fontSize: "34px", fontWeight: 800, color: "#152733", lineHeight: 1.1 },
  statLabel: { marginTop: "8px", fontSize: "15px", color: "#667786", fontWeight: 600 },
  actionRow: { display: "flex", gap: "16px", flexWrap: "wrap", marginBottom: "30px" },
  actionButton: { display: "flex", alignItems: "center", gap: "10px", border: "1px solid #d5dde3", borderRadius: "16px", backgroundColor: "#ffffff", color: "#102332", padding: "14px 18px", fontSize: "16px", fontWeight: 700, cursor: "pointer" },
  dangerButton: { display: "flex", alignItems: "center", gap: "10px", border: "1px solid #f3b2b2", borderRadius: "16px", backgroundColor: "#fffafa", color: "#ef4444", padding: "14px 18px", fontSize: "16px", fontWeight: 700, cursor: "pointer" },
  watchCard: { backgroundColor: "#ffffff", border: "1px solid #e3e8ec", borderRadius: "22px", padding: "28px", boxShadow: "0 6px 18px rgba(0,0,0,0.04)" },
  watchHeader: { marginBottom: "20px" },
  watchTitleRow: { display: "flex", alignItems: "center", gap: "12px" },
  watchTitle: { margin: 0, fontSize: "26px", fontWeight: 800, color: "#152733" },
  watchSubtitle: { margin: "10px 0 0 0", fontSize: "15px", color: "#667786" },
  emptyState: { minHeight: "120px", display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", color: "#6b7b88", fontSize: "18px", fontWeight: 500 },
  watchList: { display: "flex", flexDirection: "column", gap: "14px" },
  watchItem: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: "16px", border: "1px solid #e7ecef", borderRadius: "16px", padding: "16px 18px", backgroundColor: "#fbfcfc", flexWrap: "wrap" },
  watchName: { fontSize: "17px", fontWeight: 700, color: "#152733" },
  watchEmail: { marginTop: "3px", fontSize: "14px", color: "#6b7b88" },
  watchDetail: { marginTop: "4px", fontSize: "13px", color: "#94a3b8", fontStyle: "italic" },
  badgeRed: { backgroundColor: "#fff1f2", color: "#ef4444", borderRadius: "999px", padding: "8px 14px", fontSize: "14px", fontWeight: 700, whiteSpace: "nowrap" },
  badgeOrange: { backgroundColor: "#fff7ed", color: "#ea580c", borderRadius: "999px", padding: "8px 14px", fontSize: "14px", fontWeight: 700, whiteSpace: "nowrap" },
};