const validateStudentData = (student) => {
  const errors = [];

  if (!student.name || student.name.trim() === '') {
    errors.push('Student name is required');
  }

  if (!student.studentId) {
    errors.push('Student ID is required');
  }

  if (!student.subjects || student.subjects.length === 0) {
    errors.push('At least one subject is required');
  }

  student.subjects?.forEach((subject, index) => {
    if (!subject.name) {
      errors.push(`Subject ${index + 1}: Name is required`);
    }
    if (subject.marks === undefined || subject.marks < 0) {
      errors.push(`Subject ${index + 1}: Valid marks required`);
    }
    if (subject.maxMarks && subject.marks > subject.maxMarks) {
      errors.push(`Subject ${index + 1}: Marks exceed maximum`);
    }
  });

  return {
    isValid: errors.length === 0,
    errors
  };
};

module.exports = { validateStudentData };