import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, Send } from "lucide-react";
import { supabase } from "../lib/supabase";

type Lecture = {
  id: number;
  title: string;
  subject: string;
  code: string;
  active: boolean;
};

type LocationState = {
  lecture?: Lecture;
};

export default function StudentFeedbackForm() {
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as LocationState | null;
  const lecture = state?.lecture;

  const [overallRating, setOverallRating] = useState("");
  const [understoodAll, setUnderstoodAll] = useState<"yes" | "no" | "">("");
  const [topicDifficulty, setTopicDifficulty] = useState("");
  const [clarity, setClarity] = useState(0);
  const [pace, setPace] = useState(0);
  const [engagement, setEngagement] = useState(0);
  const [whatWorkedWell, setWhatWorkedWell] = useState("");
  
  const [submitting, setSubmitting] = useState(false);
  const [languageError, setLanguageError] = useState("");
  const [alreadySubmitted, setAlreadySubmitted] = useState(false);
  const [checkingSubmit, setCheckingSubmit] = useState(true);

  React.useEffect(() => {
    const checkSubmission = async () => {
      if (!lecture) {
        setCheckingSubmit(false);
        return;
      }
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setCheckingSubmit(false);
        return;
      }

      const { data } = await supabase
        .from("feedback")
        .select("id")
        .eq("user_id", user.id)
        .eq("lecture_id", lecture.id)
        .single();
      
      if (data) {
        setAlreadySubmitted(true);
      }
      setCheckingSubmit(false);
    };

    checkSubmission();
  }, [lecture]);

  const blockedWords = [
    "fuck",
    "bitch",
    "shit",
    "asshole",
    "bastard",
    "slut",
    "idiot",
    "stupid",
  ];

  const getDetectedBadWords = (text: string) => {
    const cleanText = text.toLowerCase();
    return blockedWords.filter((word) => {
      const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(`\\b${escaped}\\b`, "i");
      return regex.test(cleanText);
    });
  };

  if (!lecture) {
    return (
      <div style={styles.fallbackPage}>
        <div style={styles.fallbackCard}>
          <h2 style={styles.fallbackTitle}>No lecture selected</h2>
          <p style={styles.fallbackText}>Please enter a valid lecture code first.</p>
          <button style={styles.primaryButton} onClick={() => navigate("/student-dashboard")}>
            Go Back
          </button>
        </div>
      </div>
    );
  }

  if (checkingSubmit) {
    return (
      <div style={styles.fallbackPage}>
        <div style={styles.fallbackCard}>
          <p style={styles.fallbackText}>Checking feedback status...</p>
        </div>
      </div>
    );
  }

  if (alreadySubmitted) {
    return (
      <div style={styles.fallbackPage}>
        <div style={styles.fallbackCard}>
          <h2 style={styles.fallbackTitle}>Already Submitted</h2>
          <p style={styles.fallbackText}>You have already provided feedback for this lecture.</p>
          <button style={styles.primaryButton} onClick={() => navigate("/student-feedbacks")}>
            Back to Feedbacks
          </button>
        </div>
      </div>
    );
  }

  const canSubmit = 
    overallRating !== "" && 
    understoodAll !== "" &&
    (understoodAll === "yes" || topicDifficulty.trim() !== "") &&
    clarity > 0 && 
    pace > 0 && 
    engagement > 0;

  const ratingOptions = [
    { label: "Excellent", emoji: "🌟" },
    { label: "Good", emoji: "👍" },
    { label: "Average", emoji: "😐" },
    { label: "Poor", emoji: "🙁" },
    { label: "Bad", emoji: "👎" },
  ];

  const handleSubmit = async () => {
    setLanguageError("");
    if (!canSubmit) return;

    const combinedText = `${whatWorkedWell} ${topicDifficulty}`;
    const detectedWords = getDetectedBadWords(combinedText);

    const { data: userData } = await supabase.auth.getUser();
    const user = userData.user;

    if (!user) {
      alert("User not logged in.");
      return;
    }

    if (detectedWords.length > 0) {
      const { error: flagError } = await supabase.from("flagged_reviews").insert({
        user_id: user.id,
        lecture_id: lecture.id,
        what_worked_well: whatWorkedWell.trim(),
        topic_difficulty: topicDifficulty.trim(),
        improvements: "",
        detected_words: detectedWords.join(", "),
        status: "flagged",
      });

      if (flagError) {
        alert("Failed to insert into flagged_reviews table: " + flagError.message);
      }
      
      if (getDetectedBadWords(topicDifficulty).length > 0) {
        setTopicDifficulty("");
      }
      if (getDetectedBadWords(whatWorkedWell).length > 0) {
        setWhatWorkedWell("");
      }

      setLanguageError("You have used inappropriate language. Your text has been cleared, please rewrite it respectfully.");
      return;
    }

    setSubmitting(true);

    // Algorithmic Check for Suspicious Feedback Patterns
    const { data: pastFeedbacks } = await supabase
      .from("feedback")
      .select("overall_rating")
      .eq("user_id", user.id);

    const pastList = pastFeedbacks || [];
    const totalFeedbacks = pastList.length + 1;
    let badCount = pastList.filter(
      (f) => f.overall_rating === "Poor" || f.overall_rating === "Bad"
    ).length;
    
    if (overallRating === "Poor" || overallRating === "Bad") {
      badCount++;
    }

    const badRatio = badCount / totalFeedbacks;

    if (totalFeedbacks >= 4 && badRatio >= 0.70) {
      // Secretly insert into flagged_reviews without blocking the main submission
      await supabase.from("flagged_reviews").insert({
        user_id: user.id,
        lecture_id: lecture.id,
        what_worked_well: whatWorkedWell.trim(),
        topic_difficulty: topicDifficulty.trim(),
        improvements: "",
        detected_words: `Suspicious rating pattern: ${Math.round(badRatio * 100)}% poor or bad ratings out of ${totalFeedbacks} total reviews.`,
        status: "flagged",
      });
    }

    const { error } = await supabase.from("feedback").insert([
      {
        lecture_id: lecture.id,
        user_id: user.id,
        overall_rating: overallRating,
        what_worked_well: whatWorkedWell.trim(),
        topic_difficulty: understoodAll === "yes" ? "N/A" : topicDifficulty.trim(),
        improvements: "",
        clarity_rating: clarity,
        pace_rating: pace,
        engagement_rating: engagement,
      },
    ]);

    setSubmitting(false);

    if (error) {
      if (error.message.includes("unique_student_lecture_feedback")) {
        alert("You have already submitted feedback for this lecture.");
        return;
      }
      alert(error.message);
      return;
    }

    alert("Thank you! Your feedback has been submitted successfully.");
    navigate("/student-dashboard");
  };

  return (
    <div style={styles.page}>
      
      <div style={styles.headerArea}>
        <button style={styles.backLink} onClick={() => navigate("/student-feedbacks")}>
          <ArrowLeft size={18} /> Back to Feedbacks
        </button>
      </div>

      <div style={styles.lectureCard}>
        <div style={styles.lectureAvatar}>🟩</div>
        <div>
          <h3 style={styles.lectureHeading}>{lecture.title}</h3>
          <p style={styles.lectureMeta}>{lecture.subject} • {lecture.code}</p>
        </div>
      </div>

      <div style={styles.mainCard}>
        
        {/* Question 1: Overall Rating */}
        <div style={styles.sectionBlock}>
          <h2 style={styles.cardTitle}>1. How was the lecture overall?</h2>
          <p style={styles.cardSubtitle}>Tap to select your rating</p>
          <div style={styles.ratingGrid}>
            {ratingOptions.map((item) => {
              const isSelected = overallRating === item.label;
              return (
                <button
                  key={item.label}
                  onClick={() => setOverallRating(item.label)}
                  style={{
                    ...styles.ratingOption,
                    ...(isSelected ? styles.ratingOptionSelected : {}),
                  }}
                >
                  <div style={styles.ratingEmoji}>{item.emoji}</div>
                  <div style={{ ...styles.ratingLabel, color: isSelected ? "#159a80" : "#637381" }}>
                    {item.label}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Question 2: Topic Understanding */}
        <div style={styles.sectionBlock}>
          <h2 style={styles.cardTitle}>2. Did you understand every topic covered in this lecture?</h2>
          <div style={styles.yesNoRow}>
            <button
              onClick={() => { setUnderstoodAll("yes"); setTopicDifficulty(""); }}
              style={{
                ...styles.yesNoBtn,
                ...(understoodAll === "yes" ? styles.yesNoBtnActiveYes : {}),
              }}
            >
              ✅ Yes, I understood everything
            </button>
            <button
              onClick={() => setUnderstoodAll("no")}
              style={{
                ...styles.yesNoBtn,
                ...(understoodAll === "no" ? styles.yesNoBtnActiveNo : {}),
              }}
            >
              ❌ No, I had difficulty
            </button>
          </div>

          {understoodAll === "no" && (
            <>
              <p style={{ ...styles.cardSubtitle, marginTop: "20px" }}>Which topic did you not understand clearly?</p>
              <textarea
                value={topicDifficulty}
                onChange={(e) => setTopicDifficulty(e.target.value)}
                placeholder="Type the topic here..."
                style={styles.textarea}
              />
            </>
          )}
        </div>

        {/* Question 3: Specific Aspects */}
        <div style={styles.sectionBlock}>
          <h2 style={styles.cardTitle}>3. Rate specific aspects</h2>
          <p style={styles.cardSubtitle}>Rate these on a scale of 1–5</p>
          <AspectRow icon="🔎" label="Clarity of explanation" value={clarity} setValue={setClarity} />
          <AspectRow icon="⏱️" label="Pace of the lecture" value={pace} setValue={setPace} />
          <AspectRow icon="💬" label="Quality of interaction" value={engagement} setValue={setEngagement} />
        </div>

        {/* Question 4: General Feedback */}
        <div style={{...styles.sectionBlock, borderBottom: "none", paddingBottom: 0, marginBottom: 0}}>
          <h2 style={styles.cardTitle}>4. What did you like or dislike about this lecture?  <span style={{color: "#8FA3b3", fontSize: "16px", fontWeight: 500}}>(Optional)</span></h2>
          <textarea
            value={whatWorkedWell}
            onChange={(e) => setWhatWorkedWell(e.target.value)}
            placeholder="Write your thoughts here..."
            style={styles.textarea}
          />
        </div>

        {languageError && <div style={styles.errorBox}>{languageError}</div>}

        <div style={styles.bottomRow}>
          <button style={styles.cancelButton} onClick={() => navigate("/student-feedbacks")}>
            Cancel
          </button>
          <button
            style={{
              ...styles.submitButton,
              opacity: canSubmit && !submitting ? 1 : 0.6,
              cursor: canSubmit && !submitting ? "pointer" : "not-allowed",
            }}
            onClick={handleSubmit}
            disabled={!canSubmit || submitting}
          >
            <Send size={18} />
            <span>{submitting ? "Submitting..." : "Submit Feedback"}</span>
          </button>
        </div>

      </div>
    </div>
  );
}

function AspectRow({ icon, label, value, setValue }: { icon: string; label: string; value: number; setValue: (value: number) => void }) {
  return (
    <div style={styles.aspectBlock}>
      <div style={styles.aspectHeader}>
        <div style={styles.aspectLeft}>
          <span style={styles.aspectIcon}>{icon}</span>
          <span style={styles.aspectLabel}>{label}</span>
        </div>
        <span style={styles.aspectValue}>{value > 0 ? `${value}/5` : '-/5'}</span>
      </div>
      <div style={styles.scaleRow}>
        {[1, 2, 3, 4, 5].map((num) => (
          <button
            key={num}
            onClick={() => setValue(num)}
            style={{
              ...styles.scaleButton,
              ...(value >= num ? styles.scaleButtonActive : {}),
            }}
          >
            {num}
          </button>
        ))}
      </div>
    </div>
  );
}

const styles: { [key: string]: React.CSSProperties } = {
  page: { minHeight: "100vh", backgroundColor: "#f3f5f7", padding: "20px 18px 50px 18px", display: "flex", flexDirection: "column", alignItems: "center" },
  headerArea: { width: "100%", maxWidth: "700px", marginBottom: "16px" },
  backLink: { display: "flex", alignItems: "center", gap: "8px", background: "none", border: "none", color: "#6b7b88", fontSize: "16px", fontWeight: 600, cursor: "pointer", padding: 0 },
  lectureCard: { width: "100%", maxWidth: "700px", margin: "0 0 20px 0", backgroundColor: "#ffffff", border: "1px solid #e3e8ec", borderRadius: "18px", padding: "22px 18px", display: "flex", alignItems: "center", gap: "16px", boxShadow: "0 2px 10px rgba(0,0,0,0.03)" },
  lectureAvatar: { width: "48px", height: "48px", borderRadius: "999px", backgroundColor: "#159a80", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "18px", flexShrink: 0 },
  lectureHeading: { margin: 0, fontSize: "18px", fontWeight: 700, color: "#12202b" },
  lectureMeta: { margin: "6px 0 0 0", fontSize: "16px", color: "#6b7b88" },
  mainCard: { width: "100%", maxWidth: "700px", backgroundColor: "#ffffff", border: "1px solid #e3e8ec", borderRadius: "18px", padding: "40px", boxShadow: "0 2px 10px rgba(0,0,0,0.03)", boxSizing: "border-box" },
  sectionBlock: { marginBottom: "40px", paddingBottom: "40px", borderBottom: "1px solid #eef2f5" },
  cardTitle: { margin: "0 0 10px 0", fontSize: "20px", fontWeight: 800, color: "#12202b" },
  cardSubtitle: { marginTop: "0", marginBottom: "20px", fontSize: "15px", color: "#6b7b88" },
  ratingGrid: { display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: "12px" },
  ratingOption: { border: "2px solid #d6dde3", borderRadius: "18px", backgroundColor: "#ffffff", padding: "20px 10px", minHeight: "110px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", cursor: "pointer" },
  ratingOptionSelected: { borderColor: "#159a80", backgroundColor: "#f2fbf8", boxShadow: "0 4px 14px rgba(21,154,128,0.1)" },
  ratingEmoji: { fontSize: "36px", marginBottom: "8px" },
  ratingLabel: { fontSize: "15px", fontWeight: 700 },
  textarea: { width: "100%", minHeight: "120px", borderRadius: "14px", border: "1px solid #d5dde3", padding: "18px", fontSize: "16px", color: "#12202b", resize: "vertical", outline: "none", boxSizing: "border-box", marginTop: "16px" },
  aspectBlock: { marginBottom: "26px" },
  aspectHeader: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px", gap: "12px" },
  aspectLeft: { display: "flex", alignItems: "center", gap: "10px" },
  aspectIcon: { fontSize: "18px" },
  aspectLabel: { fontSize: "16px", fontWeight: 700, color: "#12202b" },
  aspectValue: { fontSize: "16px", fontWeight: 700, color: "#159a80" },
  scaleRow: { display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: "10px" },
  scaleButton: { border: "none", borderRadius: "14px", backgroundColor: "#dfe4e7", color: "#637381", fontSize: "18px", fontWeight: 800, height: "56px", cursor: "pointer" },
  scaleButtonActive: { backgroundColor: "#159a80", color: "#ffffff", boxShadow: "0 6px 16px rgba(21,154,128,0.18)" },
  bottomRow: { marginTop: "30px", display: "flex", justifyContent: "flex-end", alignItems: "center", gap: "14px" },
  cancelButton: { border: "1px solid #d6dde3", backgroundColor: "transparent", color: "#5b6b79", borderRadius: "14px", padding: "16px 24px", fontSize: "16px", fontWeight: 700, cursor: "pointer" },
  submitButton: { display: "flex", alignItems: "center", gap: "10px", border: "none", borderRadius: "14px", backgroundColor: "#159a80", color: "#ffffff", padding: "16px 32px", fontSize: "16px", fontWeight: 700, cursor: "pointer" },
  errorBox: { marginTop: "24px", backgroundColor: "#fff1f2", color: "#be123c", border: "1px solid #fecdd3", borderRadius: "12px", padding: "14px 16px", fontSize: "15px", fontWeight: 600 },
  fallbackPage: { minHeight: "100vh", backgroundColor: "#f3f5f7", display: "flex", alignItems: "center", justifyContent: "center", padding: "24px" },
  fallbackCard: { backgroundColor: "#ffffff", border: "1px solid #e3e8ec", borderRadius: "18px", padding: "30px", width: "100%", maxWidth: "460px", textAlign: "center" },
  fallbackTitle: { margin: 0, fontSize: "24px", fontWeight: 800, color: "#12202b" },
  fallbackText: { marginTop: "12px", marginBottom: "22px", color: "#6b7b88", fontSize: "16px" },
  primaryButton: { border: "none", borderRadius: "14px", backgroundColor: "#159a80", color: "#ffffff", padding: "14px 20px", fontSize: "16px", fontWeight: 700, cursor: "pointer" },
  yesNoRow: { display: "flex", gap: "14px", marginTop: "16px", flexWrap: "wrap" as const },
  yesNoBtn: { flex: 1, minWidth: "180px", padding: "16px 20px", border: "2px solid #d6dde3", borderRadius: "14px", backgroundColor: "#ffffff", fontSize: "16px", fontWeight: 600, cursor: "pointer", color: "#12202b" },
  yesNoBtnActiveYes: { borderColor: "#22c55e", backgroundColor: "#f0fdf4", color: "#15803d" },
  yesNoBtnActiveNo: { borderColor: "#f97316", backgroundColor: "#fff7ed", color: "#c2410c" },
};