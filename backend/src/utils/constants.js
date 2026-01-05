const GRADING_SYSTEM = {
  O: { min: 90, max: 100, label: 'Outstanding' },
  A: { min: 80, max: 89, label: 'Excellent' },
  B: { min: 70, max: 79, label: 'Very Good' },
  C: { min: 60, max: 69, label: 'Good' },
  D: { min: 0, max: 59, label: 'Needs Improvement' }
};

// Remove DEFAULT_SCHOOL, make it dynamic
const DEFAULT_SCHOOL = {
  name: 'School Name',
  address: 'School Address',
  affiliation: 'Affiliation Number',
  session: new Date().getFullYear() + '-' + (new Date().getFullYear() + 1)
};

const ALLOWED_FILE_TYPES = {
  excel: ['.xlsx', '.xls'],
  pdf: ['.pdf']
};

module.exports = {
  GRADING_SYSTEM,
  DEFAULT_SCHOOL, // Keep as fallback
  ALLOWED_FILE_TYPES
};