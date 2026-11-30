import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { LayoutDashboard, Shield, Users, Ban, CheckCircle2 } from "lucide-react";
import StudentLayout from "../components/StudentLayout";
import { supabase } from "../lib/supabase";

type ProfileRow = {
  id: string;
  name: string | null;
  email: string | null;
  role: string | null;
  is_blocked: boolean | null;
  created_at: string | null;
};

export default function AdminUsers() {
  const navigate = useNavigate();

  const [users, setUsers] = useState<ProfileRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [actionUserId, setActionUserId] = useState<string | null>(null);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    setLoading(true);
    setErrorMessage("");

    const { data, error } = await supabase
      .from("profiles")
      .select("id, name, email, role, is_blocked, created_at")
      .order("created_at", { ascending: false });

    if (error) {
      setErrorMessage(error.message);
      setLoading(false);
      return;
    }

    setUsers((data || []) as ProfileRow[]);
    setLoading(false);
  };

  const toggleBlockStatus = async (userId: string, currentBlocked: boolean) => {
    setActionUserId(userId);
    setErrorMessage("");

    const { error } = await supabase
      .from("profiles")
      .update({ is_blocked: !currentBlocked })
      .eq("id", userId);

    setActionUserId(null);

    if (error) {
      setErrorMessage(error.message);
      return;
    }

    loadUsers();
  };

  const formatDate = (value: string | null) => {
    if (!value) return "—";
    return new Date(value).toLocaleDateString();
  };

  const getRoleBadgeStyle = (role: string | null): React.CSSProperties => {
    const normalized = (role || "").toLowerCase();

    if (normalized === "admin") {
      return {
        ...styles.roleBadge,
        backgroundColor: "#fff1f2",
        color: "#ef4444",
      };
    }

    if (normalized === "teacher") {
      return {
        ...styles.roleBadge,
        backgroundColor: "#e8f1fb",
        color: "#3b82f6",
      };
    }

    return {
      ...styles.roleBadge,
      backgroundColor: "#e8f5ee",
      color: "#22a06b",
    };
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
          active: true,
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
          <h1 style={styles.pageTitle}>Users</h1>
          <p style={styles.pageSubtitle}>
            View all registered users on the platform.
          </p>
        </div>

        {errorMessage && <div style={styles.errorBox}>{errorMessage}</div>}

        {loading ? (
          <div style={styles.emptyState}>Loading users...</div>
        ) : users.length === 0 ? (
          <div style={styles.emptyState}>No users found.</div>
        ) : (
          <div style={styles.tableCard}>
            <div style={styles.tableHeader}>
              <div>Name</div>
              <div>Email</div>
              <div>Role</div>
              <div>Joined</div>
              <div>Status</div>
              <div>Action</div>
            </div>

            {users.map((user) => (
              <div key={user.id} style={styles.tableRow}>
                <div style={styles.nameCell}>
                  {user.name || user.email || "Unknown User"}
                </div>

                <div style={styles.emailCell}>
                  {user.email || "No email"}
                </div>

                <div>
                  <span style={getRoleBadgeStyle(user.role)}>
                    {user.role || "Unknown"}
                  </span>
                </div>

                <div style={styles.dateCell}>{formatDate(user.created_at)}</div>

                <div>
                  {user.is_blocked ? (
                    <span style={styles.blockedBadge}>Blocked</span>
                  ) : (
                    <span style={styles.activeBadge}>Active</span>
                  )}
                </div>

                <div>
                  <button
                    style={user.is_blocked ? styles.unblockButton : styles.blockButton}
                    onClick={() => toggleBlockStatus(user.id, !!user.is_blocked)}
                    disabled={actionUserId === user.id}
                  >
                    {user.is_blocked ? (
                      <>
                        <CheckCircle2 size={16} />
                        <span>{actionUserId === user.id ? "Updating..." : "Unblock"}</span>
                      </>
                    ) : (
                      <>
                        <Ban size={16} />
                        <span>{actionUserId === user.id ? "Updating..." : "Block"}</span>
                      </>
                    )}
                  </button>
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

  tableCard: {
    backgroundColor: "#ffffff",
    border: "1px solid #e3e8ec",
    borderRadius: "20px",
    overflow: "hidden",
    boxShadow: "0 6px 18px rgba(0,0,0,0.04)",
  },

  tableHeader: {
    display: "grid",
    gridTemplateColumns: "1.2fr 1.5fr 0.8fr 0.8fr 0.8fr 0.9fr",
    gap: "16px",
    padding: "18px 20px",
    fontSize: "15px",
    fontWeight: 700,
    color: "#6b7b88",
    borderBottom: "1px solid #e3e8ec",
    backgroundColor: "#fafcfc",
  },

  tableRow: {
    display: "grid",
    gridTemplateColumns: "1.2fr 1.5fr 0.8fr 0.8fr 0.8fr 0.9fr",
    gap: "16px",
    padding: "18px 20px",
    alignItems: "center",
    borderBottom: "1px solid #edf1f3",
  },

  nameCell: {
    fontSize: "16px",
    fontWeight: 700,
    color: "#152733",
  },

  emailCell: {
    fontSize: "15px",
    color: "#6b7b88",
    wordBreak: "break-word",
  },

  dateCell: {
    fontSize: "15px",
    color: "#6b7b88",
  },

  roleBadge: {
    borderRadius: "999px",
    padding: "8px 12px",
    fontSize: "14px",
    fontWeight: 800,
    display: "inline-flex",
  },

  activeBadge: {
    backgroundColor: "#e8f5ee",
    color: "#22a06b",
    borderRadius: "999px",
    padding: "8px 12px",
    fontSize: "14px",
    fontWeight: 800,
    display: "inline-flex",
  },

  blockedBadge: {
    backgroundColor: "#fff1f2",
    color: "#ef4444",
    borderRadius: "999px",
    padding: "8px 12px",
    fontSize: "14px",
    fontWeight: 800,
    display: "inline-flex",
  },

  blockButton: {
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
    border: "none",
    borderRadius: "12px",
    backgroundColor: "#ef4444",
    color: "#ffffff",
    padding: "10px 14px",
    fontSize: "14px",
    fontWeight: 700,
    cursor: "pointer",
  },

  unblockButton: {
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
    border: "1px solid #d5dde3",
    borderRadius: "12px",
    backgroundColor: "#ffffff",
    color: "#102332",
    padding: "10px 14px",
    fontSize: "14px",
    fontWeight: 700,
    cursor: "pointer",
  },
};