import React from "react";

export const teacherAnalyticsStyles: { [key: string]: React.CSSProperties } = {
  page: {
    padding: "14px 14px 34px 14px",
    width: "100%",
    boxSizing: "border-box",
  },

  headerBlock: {
    marginBottom: "18px",
  },

  pageTitle: {
    margin: 0,
    fontSize: "38px",
    fontWeight: 800,
    color: "#0f2233",
  },

  pageSubtitle: {
    margin: "8px 0 0 0",
    fontSize: "16px",
    color: "#667786",
  },

  selectCard: {
    backgroundColor: "#f7f8f8",
    border: "1px solid #e3e8ec",
    borderRadius: "20px",
    padding: "18px",
    marginBottom: "22px",
    boxShadow: "0 8px 28px rgba(0,0,0,0.04)",
  },

  selectWrap: {
    position: "relative",
  },

  select: {
    width: "100%",
    borderRadius: "16px",
    border: "1px solid #d5dde3",
    padding: "18px 48px 18px 16px",
    fontSize: "18px",
    outline: "none",
    appearance: "none",
    backgroundColor: "#ffffff",
    color: "#12202b",
  },

  selectIcon: {
    position: "absolute",
    right: "16px",
    top: "50%",
    transform: "translateY(-50%)",
    pointerEvents: "none",
  },

  selectedLecturePill: {
    marginTop: "12px",
    backgroundColor: "#f2ab1f",
    color: "#ffffff",
    borderRadius: "12px",
    padding: "12px 16px",
    fontSize: "16px",
    fontWeight: 700,
    boxShadow: "0 4px 10px rgba(0,0,0,0.10)",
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

  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
    gap: "18px",
    marginBottom: "22px",
  },

  statCard: {
    backgroundColor: "#ffffff",
    border: "1px solid #e3e8ec",
    borderRadius: "20px",
    padding: "20px",
    minHeight: "122px",
    boxShadow: "0 6px 18px rgba(0,0,0,0.04)",
  },

  statTop: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: "16px",
  },

  statIconWrap: {
    width: "50px",
    height: "50px",
    borderRadius: "16px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },

  statValue: {
    fontSize: "30px",
    fontWeight: 800,
    color: "#12202b",
    lineHeight: 1.1,
  },

  statLabel: {
    marginTop: "8px",
    fontSize: "15px",
    color: "#6b7b88",
    fontWeight: 600,
  },

  statExtra: {
    marginTop: "8px",
    fontSize: "14px",
    color: "#6b7b88",
    lineHeight: 1.35,
  },

  bigCard: {
    backgroundColor: "#ffffff",
    border: "1px solid #e3e8ec",
    borderRadius: "22px",
    padding: "28px",
    marginBottom: "22px",
    boxShadow: "0 6px 18px rgba(0,0,0,0.04)",
  },

  cardHeading: {
    margin: "0 0 18px 0",
    fontSize: "28px",
    fontWeight: 800,
    color: "#182834",
  },

  cardHeadingNoMargin: {
    margin: 0,
    fontSize: "28px",
    fontWeight: 800,
    color: "#182834",
  },

  cardSmallText: {
    margin: "0 0 20px 0",
    fontSize: "16px",
    color: "#6b7b88",
  },

  aspectRow: {
    marginBottom: "24px",
  },

  aspectTop: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "12px",
    marginBottom: "12px",
  },

  aspectLabelWrap: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },

  aspectEmoji: {
    fontSize: "20px",
  },

  aspectText: {
    fontSize: "16px",
    fontWeight: 700,
    color: "#162733",
  },

  aspectScore: {
    fontSize: "16px",
    fontWeight: 800,
    color: "#159a80",
  },

  aspectTrack: {
    width: "100%",
    height: "16px",
    borderRadius: "999px",
    backgroundColor: "#e7ecef",
    overflow: "hidden",
  },

  aspectFill: {
    height: "100%",
    backgroundColor: "#2a9d8f",
    borderRadius: "999px",
  },

  twoColGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "22px",
    marginBottom: "22px",
  },

  chartCard: {
    backgroundColor: "#ffffff",
    border: "1px solid #e3e8ec",
    borderRadius: "22px",
    padding: "28px",
    boxShadow: "0 6px 18px rgba(0,0,0,0.04)",
    minHeight: "420px",
  },

  chartWrap: {
    height: "290px",
    width: "100%",
  },

  responseRow: {
    display: "grid",
    gridTemplateColumns: "140px 1fr 28px",
    alignItems: "center",
    gap: "14px",
    marginBottom: "22px",
  },

  responseLeft: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },

  responseEmoji: {
    fontSize: "22px",
  },

  responseLabel: {
    fontSize: "16px",
    fontWeight: 700,
    color: "#182834",
  },

  responseTrack: {
    width: "100%",
    height: "16px",
    backgroundColor: "#e5e7eb",
    borderRadius: "999px",
    overflow: "hidden",
  },

  responseFill: {
    height: "100%",
    borderRadius: "999px",
  },

  responseCount: {
    fontSize: "16px",
    fontWeight: 800,
    color: "#6b7b88",
    textAlign: "right",
  },

  topicCard: {
    backgroundColor: "#ffffff",
    border: "1px solid #e3e8ec",
    borderRadius: "22px",
    padding: "24px",
    marginBottom: "22px",
    boxShadow: "0 6px 18px rgba(0,0,0,0.04)",
  },

  topicHeader: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: "16px",
    marginBottom: "10px",
    flexWrap: "wrap",
  },

  topicTitleRow: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    marginBottom: "8px",
  },

  refreshButton: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    border: "1px solid #d5dde3",
    borderRadius: "14px",
    backgroundColor: "#f8fafb",
    color: "#182834",
    padding: "12px 16px",
    fontSize: "15px",
    fontWeight: 700,
    cursor: "pointer",
  },

  emptyTopicBox: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    backgroundColor: "#f8fafb",
    border: "1px dashed #d5dde3",
    borderRadius: "14px",
    padding: "16px",
    color: "#6b7b88",
    fontSize: "15px",
    fontWeight: 600,
  },

  topicList: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
    marginTop: "10px",
  },

  topicItem: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "16px",
    border: "1px solid #e8edef",
    borderRadius: "14px",
    padding: "14px 16px",
    backgroundColor: "#fbfcfc",
    flexWrap: "wrap",
  },

  topicLeft: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },

  topicBullet: {
    fontSize: "22px",
    lineHeight: 1,
    color: "#159a80",
  },

  topicText: {
    fontSize: "16px",
    fontWeight: 700,
    color: "#182834",
  },

  topicCountBadge: {
    backgroundColor: "#e8f5f1",
    color: "#159a80",
    borderRadius: "999px",
    padding: "8px 12px",
    fontSize: "14px",
    fontWeight: 800,
  },

  noteList: {
    display: "grid",
    gridTemplateColumns: "1fr",
    gap: "14px",
    marginTop: "10px",
  },

  noteCard: {
    border: "1px solid #e8edef",
    borderRadius: "16px",
    padding: "16px",
    backgroundColor: "#fbfcfc",
  },

  noteTag: {
    display: "inline-flex",
    marginBottom: "14px",
    backgroundColor: "#eaf6f2",
    color: "#159a80",
    borderRadius: "999px",
    padding: "6px 12px",
    fontSize: "13px",
    fontWeight: 800,
  },

  noteSection: {
    marginBottom: "12px",
  },

  noteLabel: {
    fontSize: "14px",
    fontWeight: 800,
    color: "#12202b",
    marginBottom: "4px",
  },

  noteText: {
    fontSize: "15px",
    lineHeight: 1.45,
    color: "#5f6f7c",
  },

  emptyText: {
    height: "100%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#6b7b88",
    fontSize: "16px",
    fontWeight: 600,
  },
};