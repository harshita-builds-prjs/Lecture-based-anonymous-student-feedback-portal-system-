import { teacherAnalyticsStyles as styles } from "./styles";

type TeacherResponseRowProps = {
  emoji: string;
  label: string;
  count: number;
  total: number;
  activeColor: string;
};

export default function TeacherResponseRow({
  emoji,
  label,
  count,
  total,
  activeColor,
}: TeacherResponseRowProps) {
  const width = total > 0 ? (count / total) * 100 : 0;

  return (
    <div style={styles.responseRow}>
      <div style={styles.responseLeft}>
        <span style={styles.responseEmoji}>{emoji}</span>
        <span style={styles.responseLabel}>{label}</span>
      </div>

      <div style={styles.responseTrack}>
        <div
          style={{
            ...styles.responseFill,
            width: `${width}%`,
            backgroundColor: activeColor,
          }}
        />
      </div>

      <div style={styles.responseCount}>{count}</div>
    </div>
  );
}