import React from "react";
import { teacherAnalyticsStyles as styles } from "./styles";

type TeacherStatCardProps = {
  icon: React.ReactNode;
  value: string;
  label: string;
  extra: string;
  tint: string;
};

export default function TeacherStatCard({
  icon,
  value,
  label,
  extra,
  tint,
}: TeacherStatCardProps) {
  return (
    <div style={styles.statCard}>
      <div style={styles.statTop}>
        <div>
          <div style={styles.statValue}>{value}</div>
          <div style={styles.statLabel}>{label}</div>
          {extra ? <div style={styles.statExtra}>{extra}</div> : null}
        </div>
        <div style={{ ...styles.statIconWrap, backgroundColor: tint }}>{icon}</div>
      </div>
    </div>
  );
}