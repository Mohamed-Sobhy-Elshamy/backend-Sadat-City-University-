/**
 * GPA Calculation Logic
 * 
 * Total Score = (Quiz × 0.1) + (Midterm × 0.3) + (Final × 0.6)
 * Letter Grade: ≥90=A, ≥80=B, ≥70=C, ≥60=D, <60=F
 * GPA Scale: A=4.0, B=3.0, C=2.0, D=1.0, F=0.0
 */

/**
 * Calculate total score from component scores
 */
const calculateTotalScore = (quizScore, midtermScore, finalScore) => {
  const total = (quizScore * 0.1) + (midtermScore * 0.3) + (finalScore * 0.6);
  return Math.round(total * 100) / 100; // Round to 2 decimal places
};

/**
 * Determine letter grade from total score
 */
const getLetterGrade = (totalScore) => {
  if (totalScore >= 90) return 'A';
  if (totalScore >= 80) return 'B';
  if (totalScore >= 70) return 'C';
  if (totalScore >= 60) return 'D';
  return 'F';
};

/**
 * Get GPA points for a letter grade
 */
const getGradePoints = (letterGrade) => {
  const gradePoints = {
    'A': 4.0,
    'B': 3.0,
    'C': 2.0,
    'D': 1.0,
    'F': 0.0,
  };
  return gradePoints[letterGrade] || 0.0;
};

/**
 * Calculate GPA from an array of grade objects
 * Each grade object must have: { credit_hours, letter_grade }
 * @param {Array} grades - Array of grade objects
 * @returns {{ gpa: number, averageScore: number }}
 */
const calculateGPA = (grades) => {
  if (!grades || grades.length === 0) {
    return { gpa: 0.0, averageScore: 0.0 };
  }

  let totalPoints = 0;
  let totalCreditHours = 0;
  let totalScore = 0;

  for (const grade of grades) {
    const creditHours = parseFloat(grade.credit_hours) || 0;
    const gradePoints = getGradePoints(grade.letter_grade);
    totalPoints += gradePoints * creditHours;
    totalCreditHours += creditHours;
    totalScore += parseFloat(grade.total_score) || 0;
  }

  const gpa = totalCreditHours > 0
    ? Math.round((totalPoints / totalCreditHours) * 100) / 100
    : 0.0;

  const averageScore = grades.length > 0
    ? Math.round((totalScore / grades.length) * 100) / 100
    : 0.0;

  return { gpa, averageScore };
};

/**
 * Compute a grade record: given quiz, midterm, final, returns total + letter
 */
const computeGrade = (quizScore, midtermScore, finalScore) => {
  const totalScore = calculateTotalScore(quizScore, midtermScore, finalScore);
  const letterGrade = getLetterGrade(totalScore);
  return { totalScore, letterGrade };
};

module.exports = {
  calculateTotalScore,
  getLetterGrade,
  getGradePoints,
  calculateGPA,
  computeGrade,
};
