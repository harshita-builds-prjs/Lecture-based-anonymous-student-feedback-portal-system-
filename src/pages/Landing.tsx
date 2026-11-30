import React from "react";
import { useNavigate } from "react-router-dom";
import { MessageSquare, BarChart3, Shield, Users, ArrowRight } from "lucide-react";

export default function Landing() {
  const navigate = useNavigate();

  const handleGetStarted = () => {
    navigate("/signin");
  };

  return (
    <div style={styles.container}>
      {/* Navigation */}
      <nav style={styles.nav}>
        <div style={styles.navLogo}>
          <div style={styles.logoIcon}>
            <MessageSquare size={16} color="white" />
          </div>
          <span style={styles.logoText}>FeedbackPortal</span>
        </div>
        <div style={styles.navLinks}>
          <button style={styles.signInBtn} onClick={() => navigate("/signin")}>
            Sign In
          </button>
          <button style={styles.getStartedBtn} onClick={handleGetStarted}>
            Get Started
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section style={styles.hero}>
        <div style={styles.tag}>
          <span>🎓</span> Built for Better Learning
        </div>
        <h1 style={styles.heroTitle}>
          Anonymous Student <span style={styles.highlightText}>Feedback</span>
          <br />
          That Makes a Difference
        </h1>
        <p style={styles.heroSubtitle}>
          Empower students to share honest, constructive feedback while giving
          <br />
          teachers actionable insights to improve every lecture.
        </p>
        <button style={styles.heroButton} onClick={handleGetStarted}>
          Get Started <ArrowRight size={18} />
        </button>
      </section>

      {/* How It Works Section */}
      <section style={styles.featuresSection}>
        <h2 style={styles.sectionTitle}>How It Works</h2>
        <div style={styles.featuresGrid}>
          {/* Card 1 */}
          <div style={styles.featureCard}>
            <div style={styles.featureIconWrapper}>
              <MessageSquare size={20} color="#159a80" />
            </div>
            <h3 style={styles.featureTitle}>Anonymous Feedback</h3>
            <p style={styles.featureDesc}>
              Students share honest feedback without revealing their identity.
            </p>
          </div>

          {/* Card 2 */}
          <div style={styles.featureCard}>
            <div style={styles.featureIconWrapper}>
              <BarChart3 size={20} color="#159a80" />
            </div>
            <h3 style={styles.featureTitle}>Smart Analytics</h3>
            <p style={styles.featureDesc}>
              Teachers get keyword analysis and rating statistics for each lecture.
            </p>
          </div>

          {/* Card 3 */}
          <div style={styles.featureCard}>
            <div style={styles.featureIconWrapper}>
              <Shield size={20} color="#159a80" />
            </div>
            <h3 style={styles.featureTitle}>Content Moderation</h3>
            <p style={styles.featureDesc}>
              Automatic detection of inappropriate language with admin oversight.
            </p>
          </div>

          {/* Card 4 */}
          <div style={styles.featureCard}>
            <div style={styles.featureIconWrapper}>
              <Users size={20} color="#159a80" />
            </div>
            <h3 style={styles.featureTitle}>Role-Based Access</h3>
            <p style={styles.featureDesc}>
              Separate dashboards for students, teachers, and administrators.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

const styles: { [key: string]: React.CSSProperties } = {
  container: {
    minHeight: "100vh",
    backgroundColor: "#f9fcfb", // Very light tint to match design
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
  },
  nav: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "20px 40px",
    backgroundColor: "#ffffff",
    borderBottom: "1px solid #f0f4f5",
  },
  navLogo: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },
  logoIcon: {
    backgroundColor: "#159a80",
    borderRadius: "10px",
    width: "32px",
    height: "32px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  logoText: {
    fontSize: "18px",
    fontWeight: 700,
    color: "#12202b",
    letterSpacing: "-0.5px",
  },
  navLinks: {
    display: "flex",
    alignItems: "center",
    gap: "24px",
  },
  signInBtn: {
    background: "none",
    border: "none",
    color: "#12202b",
    fontSize: "15px",
    fontWeight: 600,
    cursor: "pointer",
  },
  getStartedBtn: {
    backgroundColor: "#159a80",
    color: "#ffffff",
    border: "none",
    borderRadius: "8px",
    padding: "10px 20px",
    fontSize: "15px",
    fontWeight: 600,
    cursor: "pointer",
  },
  hero: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    textAlign: "center",
    padding: "90px 20px 70px 20px",
  },
  tag: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    backgroundColor: "#e6f4f1",
    color: "#159a80",
    padding: "8px 16px",
    borderRadius: "20px",
    fontSize: "14px",
    fontWeight: 600,
    marginBottom: "30px",
  },
  heroTitle: {
    fontSize: "48px",
    fontWeight: 800,
    color: "#12202b",
    margin: "0 0 24px 0",
    lineHeight: 1.2,
    letterSpacing: "-1px",
  },
  highlightText: {
    color: "#27859b", // a slight teal/blue highlight like in the image
  },
  heroSubtitle: {
    fontSize: "18px",
    color: "#6b7b88",
    margin: "0 0 40px 0",
    lineHeight: 1.6,
  },
  heroButton: {
    backgroundColor: "#159a80",
    color: "#ffffff",
    border: "none",
    borderRadius: "10px",
    padding: "14px 28px",
    fontSize: "16px",
    fontWeight: 600,
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: "10px",
    boxShadow: "0 4px 14px rgba(21, 154, 128, 0.2)",
  },
  featuresSection: {
    padding: "60px 40px 100px 40px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    backgroundColor: "#f4f8f7",
  },
  sectionTitle: {
    fontSize: "32px",
    fontWeight: 800,
    color: "#12202b",
    marginBottom: "50px",
  },
  featuresGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(280px, 400px))",
    gap: "24px",
    justifyContent: "center",
    width: "100%",
    maxWidth: "900px",
  },
  featureCard: {
    backgroundColor: "#ffffff",
    padding: "36px",
    borderRadius: "20px",
    boxShadow: "0 4px 20px rgba(0, 0, 0, 0.03)",
  },
  featureIconWrapper: {
    width: "48px",
    height: "48px",
    backgroundColor: "#e6f4f1",
    borderRadius: "12px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: "20px",
  },
  featureTitle: {
    fontSize: "18px",
    fontWeight: 700,
    color: "#12202b",
    margin: "0 0 12px 0",
  },
  featureDesc: {
    fontSize: "15px",
    color: "#6b7b88",
    margin: 0,
    lineHeight: 1.6,
  },
};
