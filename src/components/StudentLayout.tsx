import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut } from "lucide-react";
import { supabase } from "../lib/supabase";

type NavItem = {
  label: string;
  icon: ReactNode;
  active?: boolean;
  onClick: () => void;
};

type StudentLayoutProps = {
  children: ReactNode;
  portalTitle?: string;
  portalSubtitle?: string;
  userRole?: string;
  userEmail?: string;
  navItems?: NavItem[];
};

export default function StudentLayout({
  children,
  portalTitle = "Feedback Portal",
  portalSubtitle = "Student Dashboard",
  userRole = "Student",
  userEmail,
  navItems = [],
}: StudentLayoutProps) {
  const navigate = useNavigate();
  const [email, setEmail] = useState(userEmail || "student@email.com");

  useEffect(() => {
    const getUser = async () => {
      const { data } = await supabase.auth.getUser();
      if (data.user?.email) {
        setEmail(data.user.email);
      }
    };

    if (!userEmail) {
      getUser();
    }
  }, [userEmail]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/");
  };

  const firstLetter = email?.charAt(0).toUpperCase() || "U";

  return (
    <div style={styles.wrapper}>
      <aside style={styles.sidebar}>
        <div>
          <div style={styles.logoSection}>
            <div style={styles.logoBox}>
              <span style={styles.logoIcon}>💬</span>
            </div>
            <div>
              <h2 style={styles.portalTitle}>{portalTitle}</h2>
              <p style={styles.portalSubtitle}>{portalSubtitle}</p>
            </div>
          </div>

          <div style={styles.navSection}>
            {navItems.map((item, index) => (
              <button
                key={index}
                onClick={item.onClick}
                style={{
                  ...styles.navItem,
                  ...(item.active ? styles.activeNavItem : {}),
                }}
              >
                <span style={styles.navIcon}>{item.icon}</span>
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div style={styles.bottomSection}>
          <div style={styles.userBox}>
            <div style={styles.avatar}>{firstLetter}</div>
            <div style={styles.userText}>
              <div style={styles.userEmail}>{email}</div>
              <div style={styles.userRole}>{userRole}</div>
            </div>
          </div>

          <button onClick={handleLogout} style={styles.logoutButton}>
            <LogOut size={18} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <main style={styles.mainContent}>{children}</main>
    </div>
  );
}

const styles: { [key: string]: React.CSSProperties } = {
  wrapper: {
    display: "flex",
    minHeight: "100vh",
    backgroundColor: "#f3f5f7",
  },

  sidebar: {
    width: "310px",
    backgroundColor: "#f8fafb",
    borderRight: "1px solid #d9e0e5",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
  },

  logoSection: {
    display: "flex",
    alignItems: "center",
    gap: "14px",
    padding: "28px 22px",
    borderBottom: "1px solid #d9e0e5",
  },

  logoBox: {
    width: "48px",
    height: "48px",
    borderRadius: "14px",
    backgroundColor: "#159a80",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },

  logoIcon: {
    fontSize: "22px",
  },

  portalTitle: {
    margin: 0,
    fontSize: "18px",
    fontWeight: 700,
    color: "#15202b",
  },

  portalSubtitle: {
    margin: "4px 0 0 0",
    fontSize: "15px",
    color: "#6b7b88",
  },

  navSection: {
    padding: "18px 16px",
    display: "flex",
    flexDirection: "column",
    gap: "10px",
  },

  navItem: {
    display: "flex",
    alignItems: "center",
    gap: "14px",
    width: "100%",
    padding: "15px 16px",
    borderRadius: "16px",
    border: "none",
    backgroundColor: "transparent",
    color: "#5d6c78",
    fontSize: "16px",
    fontWeight: 600,
    cursor: "pointer",
    textAlign: "left",
  },

  activeNavItem: {
    backgroundColor: "#dff0eb",
    color: "#159a80",
  },

  navIcon: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },

  bottomSection: {
    borderTop: "1px solid #d9e0e5",
    padding: "20px 16px 28px 16px",
  },

  userBox: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    marginBottom: "22px",
  },

  avatar: {
    width: "42px",
    height: "42px",
    borderRadius: "999px",
    backgroundColor: "#159a80",
    color: "#ffffff",
    fontWeight: 700,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "16px",
  },

  userText: {
    overflow: "hidden",
  },

  userEmail: {
    fontSize: "15px",
    fontWeight: 600,
    color: "#15202b",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
    maxWidth: "200px",
  },

  userRole: {
    fontSize: "14px",
    color: "#6b7b88",
    marginTop: "3px",
  },

  logoutButton: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    border: "none",
    backgroundColor: "transparent",
    color: "#5d6c78",
    fontSize: "16px",
    fontWeight: 500,
    cursor: "pointer",
    padding: "8px 4px",
  },

  mainContent: {
  flex: 1,
  backgroundColor: "#f3f5f7",
  paddingLeft: "10",
},
};