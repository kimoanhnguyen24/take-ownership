import type { GradeCode } from '../types';
import { GRADE_MEANINGS } from '../utils/format';

export function GradeBadge({
  grade,
  showMeaning = false,
}: {
  grade: GradeCode;
  showMeaning?: boolean;
}) {
  return (
    <span className={`grade-badge grade-${grade}`}>
      <span>Grade {grade}</span>
      {showMeaning && <span>· {GRADE_MEANINGS[grade]}</span>}
    </span>
  );
}
