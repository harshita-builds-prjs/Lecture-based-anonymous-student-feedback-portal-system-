import { teacherAnalyticsStyles as styles } from "./styles";

type TeacherAspectProgressRowProps = {
  icon: string;
  label: string;
  value: number;
};

export default function TeacherAspectProgressRow({
  icon,
  label,
  value,
}: TeacherAspectProgressRowProps) {
  const percentage = Math.max(0, Math.min(100, (value / 5) * 100));

  return (
    <div style={styles.aspectRow}>
      <div style={styles.aspectTop}>
        <div style={styles.aspectLabelWrap}>
          <span style={styles.aspectEmoji}>{icon}</span>
          <span style={styles.aspectText}>{label}</span>
        </div>
        <span style={styles.aspectScore}>{value.toFixed(1)}/5</span>
      </div>

      <div style={styles.aspectTrack}>
        <div style={{ ...styles.aspectFill, width: `${percentage}%` }} />
      </div>
    </div>
  );
}