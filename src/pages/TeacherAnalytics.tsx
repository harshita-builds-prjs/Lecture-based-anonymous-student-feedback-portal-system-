import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BarChart3,
  Brain,
  ChevronDown,
  LayoutDashboard,
  MessageSquare,
  RefreshCw,
  Users,
  ThumbsUp,
  TrendingUp,
  BookOpen,
  Search,
  TimerReset,
} from "lucide-react";
import StudentLayout from "../components/StudentLayout";
import { supabase } from "../lib/supabase";
import { teacherAnalyticsStyles as styles } from "../components/teacher-analytics/styles";
import TeacherStatCard from "../components/teacher-analytics/TeacherStatCard";
import TeacherAspectProgressRow from "../components/teacher-analytics/TeacherAspectProgressRow";
import TeacherResponseRow from "../components/teacher-analytics/TeacherResponseRow";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
} from "chart.js";
import { Bar } from "react-chartjs-2";

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

type Lecture = {
  id: number;
  title: string;
  subject: string;
  code: string;
  active: boolean;
};

type FeedbackRow = {
  id: number;
  lecture_id: number;
  overall_rating: string | null;
  what_worked_well: string | null;
  improvements: string | null;
  topic_difficulty: string | null;
  clarity_rating: number | null;
  pace_rating: number | null;
  engagement_rating: number | null;
  user_id: string | null;
  created_at: string | null;
};

const ratingOrder = ["Excellent", "Good", "Average", "Poor", "Bad"];

export default function TeacherAnalytics() {
  const navigate = useNavigate();

  const [lectures, setLectures] = useState<Lecture[]>([]);
  const [selectedLectureId, setSelectedLectureId] = useState<number | null>(null);
  const [feedbackRows, setFeedbackRows] = useState<FeedbackRow[]>([]);
  const [loadingLectures, setLoadingLectures] = useState(true);
  const [loadingAnalytics, setLoadingAnalytics] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    fetchTeacherLectures();
  }, []);

  useEffect(() => {
    if (selectedLectureId !== null) {
      fetchLectureFeedback(selectedLectureId);
    } else {
      setFeedbackRows([]);
    }
  }, [selectedLectureId]);

  const fetchTeacherLectures = async () => {
    setLoadingLectures(true);
    setErrorMessage("");

    const { data: userData, error: userError } = await supabase.auth.getUser();
    const user = userData.user;

    if (userError || !user) {
      setErrorMessage("Unable to load teacher account.");
      setLoadingLectures(false);
      return;
    }

    const { data, error } = await supabase
      .from("lectures")
      .select("id, title, subject, code, active")
      .eq("teacher_id", user.id)
      .order("created_at", { ascending: false });

    setLoadingLectures(false);

    if (error) {
      setErrorMessage(error.message);
      return;
    }

    const lectureList = (data || []) as Lecture[];
    setLectures(lectureList);

    if (lectureList.length > 0) {
      setSelectedLectureId(lectureList[0].id);
    } else {
      setSelectedLectureId(null);
    }
  };

  const fetchLectureFeedback = async (lectureId: number) => {
    setLoadingAnalytics(true);
    setErrorMessage("");

    const { data, error } = await supabase
      .from("feedback")
      .select(
        "id, lecture_id, overall_rating, what_worked_well, improvements, topic_difficulty, clarity_rating, pace_rating, engagement_rating, user_id, created_at"
      )
      .eq("lecture_id", lectureId)
      .order("created_at", { ascending: false });

    setLoadingAnalytics(false);

    if (error) {
      setErrorMessage(error.message);
      return;
    }

    setFeedbackRows((data || []) as FeedbackRow[]);
  };

  const selectedLecture = useMemo(() => {
    return lectures.find((lecture) => lecture.id === selectedLectureId) || null;
  }, [lectures, selectedLectureId]);

  const totalResponses = feedbackRows.length;

  const averageClarity = useMemo(() => {
    if (feedbackRows.length === 0) return 0;
    const valid = feedbackRows.filter((item) => item.clarity_rating !== null);
    if (valid.length === 0) return 0;
    const total = valid.reduce((sum, item) => sum + Number(item.clarity_rating || 0), 0);
    return total / valid.length;
  }, [feedbackRows]);

  const averagePace = useMemo(() => {
    if (feedbackRows.length === 0) return 0;
    const valid = feedbackRows.filter((item) => item.pace_rating !== null);
    if (valid.length === 0) return 0;
    const total = valid.reduce((sum, item) => sum + Number(item.pace_rating || 0), 0);
    return total / valid.length;
  }, [feedbackRows]);

  const averageEngagement = useMemo(() => {
    if (feedbackRows.length === 0) return 0;
    const valid = feedbackRows.filter((item) => item.engagement_rating !== null);
    if (valid.length === 0) return 0;
    const total = valid.reduce((sum, item) => sum + Number(item.engagement_rating || 0), 0);
    return total / valid.length;
  }, [feedbackRows]);

  const responseCounts = useMemo(() => {
    const counts: Record<string, number> = {
      Excellent: 0,
      Good: 0,
      Average: 0,
      Poor: 0,
      Bad: 0,
    };

    feedbackRows.forEach((item) => {
      const rating = item.overall_rating || "";
      if (counts[rating] !== undefined) {
        counts[rating] += 1;
      }
    });

    return counts;
  }, [feedbackRows]);

  const positiveCount = responseCounts.Excellent + responseCounts.Good;
  const positivePercent =
    totalResponses > 0 ? Math.round((positiveCount / totalResponses) * 100) : 0;

  const chartData = {
    labels: ratingOrder,
    datasets: [
      {
        label: "Responses",
        data: ratingOrder.map((label) => responseCounts[label] || 0),
        backgroundColor: ["#10b981", "#3b82f6", "#f59e0b", "#f97316", "#ef4444"],
        borderRadius: 10,
        maxBarThickness: 46,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: "#ffffff",
        titleColor: "#12202b",
        bodyColor: "#12202b",
        borderColor: "#d7dde3",
        borderWidth: 1,
        displayColors: false,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          precision: 0,
          color: "#6b7b88",
          font: {
            size: 14,
          },
        },
        grid: {
          color: "#d9e0e5",
          borderDash: [4, 4] as number[],
        },
      },
      x: {
        ticks: {
          color: "#6b7b88",
          font: {
            size: 14,
          },
        },
        grid: {
          color: "#eef2f5",
          borderDash: [4, 4] as number[],
        },
      },
    },
  };

  const topicSummary = useMemo(() => {
    const topicMap = new Map<string, number>();

    feedbackRows.forEach((item) => {
      const rawText = (item.topic_difficulty || "").trim().toLowerCase();
      if (!rawText) return;

      const cleaned = rawText
        .replace(/\./g, ",")
        .replace(/\//g, ",")
        .replace(/\n/g, ",")
        .replace(/\band\b/g, ",")
        .replace(/\bbut\b/g, ",")
        .replace(/\s+/g, " ");

      const parts = cleaned
        .split(",")
        .map((part) => part.trim())
        .filter(Boolean);

      parts.forEach((part) => {
        let topic = part
          .replace(/^i (did not|didn't|didnt|could not|couldn't|couldnt) (understand|understood|follow|get)\s+/i, "")
          .replace(/^i (don't|dont) (understand|get)\s+/i, "")
          .replace(/^(did not|didn't|didnt|could not|couldn't) (understand|understood)\s+/i, "")
          .replace(/^not clear (about|on|with|regarding)\s+/i, "")
          .replace(/^(was |am |)(confused|unclear) (about|on|with|regarding)\s+/i, "")
          .replace(/^difficulty (in|with|on|understanding)\s+/i, "")
          .replace(/^problem (with|in|on)\s+/i, "")
          .replace(/^issue (with|in|on)\s+/i, "")
          .replace(/^topic:\s*/i, "")
          .replace(/^the (topic|concept|idea) of\s+/i, "")
          .trim();

        if (!topic || topic.length < 2) return;

        const normalized =
          topic.charAt(0).toUpperCase() + topic.slice(1).toLowerCase();

        topicMap.set(normalized, (topicMap.get(normalized) || 0) + 1);
      });
    });

    return Array.from(topicMap.entries())
      .map(([topic, count]) => ({ topic, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);
  }, [feedbackRows]);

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
          onClick: () => navigate("/teacher-lectures"),
        },
        {
          label: "Analytics",
          icon: <BarChart3 size={20} />,
          active: true,
          onClick: () => navigate("/teacher-analytics"),
        },
      ]}
    >
      <div style={styles.page}>
        <div style={styles.headerBlock}>
          <h1 style={styles.pageTitle}>Analytics</h1>
          <p style={styles.pageSubtitle}>
            View anonymous feedback statistics for your lectures.
          </p>
        </div>

        <div style={styles.selectCard}>
          <div style={styles.selectWrap}>
            <select
              value={selectedLectureId ?? ""}
              onChange={(e) =>
                setSelectedLectureId(
                  e.target.value ? Number(e.target.value) : null
                )
              }
              style={styles.select}
              disabled={loadingLectures || lectures.length === 0}
            >
              {lectures.length === 0 ? (
                <option value="">
                  {loadingLectures
                    ? "Loading lectures..."
                    : "No lectures available"}
                </option>
              ) : (
                lectures.map((lecture) => (
                  <option key={lecture.id} value={lecture.id}>
                    {lecture.title} ({lecture.subject})
                  </option>
                ))
              )}
            </select>
            <ChevronDown size={20} color="#7a8792" style={styles.selectIcon} />
          </div>

          {selectedLecture && (
            <div style={styles.selectedLecturePill}>
              {selectedLecture.title} ({selectedLecture.subject})
            </div>
          )}
        </div>

        {errorMessage && <div style={styles.errorBox}>{errorMessage}</div>}

        {selectedLectureId !== null && (
          <>
            <div style={styles.statsGrid}>
              <TeacherStatCard
                icon={<Users size={24} color="#159a80" />}
                value={String(totalResponses)}
                label="Total Responses"
                extra=""
                tint="#dff2ec"
              />

              <TeacherStatCard
                icon={<ThumbsUp size={24} color="#22a06b" />}
                value={`${positivePercent}%`}
                label="Positive Response"
                extra={`${positiveCount} positive, ${totalResponses - positiveCount} non-positive`}
                tint="#e2f3ea"
              />

              <TeacherStatCard
                icon={<BarChart3 size={24} color="#3b82f6" />}
                value={averageClarity.toFixed(1)}
                label="Avg Clarity"
                extra=""
                tint="#e6eefb"
              />

              <TeacherStatCard
                icon={<TrendingUp size={24} color="#f59e0b" />}
                value={averageEngagement.toFixed(1)}
                label="Avg Engagement"
                extra=""
                tint="#f8edd9"
              />
            </div>

            <div style={styles.bigCard}>
              <h2 style={styles.cardHeading}>Detailed Aspect Ratings</h2>

              <TeacherAspectProgressRow
                icon="🔎"
                label="Clarity of Explanation"
                value={averageClarity}
              />

              <TeacherAspectProgressRow
                icon="⏱️"
                label="Pace of Lecture"
                value={averagePace}
              />

              <TeacherAspectProgressRow
                icon="💬"
                label="Engagement & Interaction"
                value={averageEngagement}
              />
            </div>

            <div style={styles.twoColGrid}>
              <div style={styles.chartCard}>
                <h2 style={styles.cardHeading}>Rating Distribution</h2>
                <p style={styles.cardSmallText}>
                  How students rated this lecture
                </p>

                <div style={styles.chartWrap}>
                  {loadingAnalytics ? (
                    <div style={styles.emptyText}>Loading chart...</div>
                  ) : (
                    <Bar data={chartData} options={chartOptions} />
                  )}
                </div>
              </div>

              <div style={styles.chartCard}>
                <h2 style={styles.cardHeading}>Response Breakdown</h2>
                <p style={styles.cardSmallText}>At a glance</p>

                <TeacherResponseRow
                  emoji="🌟"
                  label="Excellent"
                  count={responseCounts.Excellent}
                  total={totalResponses}
                  activeColor="#10b981"
                />
                <TeacherResponseRow
                  emoji="👍"
                  label="Good"
                  count={responseCounts.Good}
                  total={totalResponses}
                  activeColor="#3b82f6"
                />
                <TeacherResponseRow
                  emoji="😐"
                  label="Average"
                  count={responseCounts.Average}
                  total={totalResponses}
                  activeColor="#f59e0b"
                />
                <TeacherResponseRow
                  emoji="🙁"
                  label="Poor"
                  count={responseCounts.Poor}
                  total={totalResponses}
                  activeColor="#f97316"
                />
                <TeacherResponseRow
                  emoji="👎"
                  label="Bad"
                  count={responseCounts.Bad}
                  total={totalResponses}
                  activeColor="#ef4444"
                />
              </div>
            </div>

            <div style={styles.topicCard}>
              <div style={styles.topicHeader}>
                <div>
                  <div style={styles.topicTitleRow}>
                    <Brain size={24} color="#159a80" />
                    <h2 style={styles.cardHeadingNoMargin}>
                      Topic Understanding Summary
                    </h2>
                  </div>
                  <p style={styles.cardSmallText}>
                    Topics students found difficult in this lecture.
                  </p>
                </div>

                <button
                  style={styles.refreshButton}
                  onClick={() => {
                    if (selectedLectureId !== null) {
                      fetchLectureFeedback(selectedLectureId);
                    }
                  }}
                >
                  <RefreshCw size={16} />
                  <span>Refresh</span>
                </button>
              </div>

              {topicSummary.length === 0 ? (
                <div style={styles.emptyTopicBox}>
                  <Search size={20} color="#7a8792" />
                  <span>No difficult topics reported yet.</span>
                </div>
              ) : (
                <div style={styles.topicList}>
                  {topicSummary.map((item) => (
                    <div key={item.topic} style={styles.topicItem}>
                      <div style={styles.topicLeft}>
                        <span style={styles.topicBullet}>•</span>
                        <span style={styles.topicText}>{item.topic}</span>
                      </div>
                      <div style={styles.topicCountBadge}>
                        {item.count} {item.count === 1 ? "student" : "students"}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div style={styles.topicCard}>
              <div style={styles.topicTitleRow}>
                <TimerReset size={22} color="#159a80" />
                <h2 style={styles.cardHeadingNoMargin}>Recent Feedback Notes</h2>
              </div>
              <p style={styles.cardSmallText}>
                Latest comments shared by students for this lecture.
              </p>

              {feedbackRows.length === 0 ? (
                <div style={styles.emptyTopicBox}>
                  <MessageSquare size={20} color="#7a8792" />
                  <span>No feedback submitted yet.</span>
                </div>
              ) : (
                <div style={styles.noteList}>
                  {feedbackRows.slice(0, 5).map((item) => (
                    <div key={item.id} style={styles.noteCard}>
                      <div style={styles.noteTag}>{item.overall_rating || "No rating"}</div>

                      <div style={styles.noteSection}>
                        <div style={styles.noteLabel}>What did you like or dislike?</div>
                        <div style={styles.noteText}>
                          {item.what_worked_well || "—"}
                        </div>
                      </div>

                      <div style={styles.noteSection}>
                        <div style={styles.noteLabel}>Topic not understood</div>
                        <div style={styles.noteText}>
                          {item.topic_difficulty || "—"}
                        </div>
                      </div>


                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </StudentLayout>
  );
}