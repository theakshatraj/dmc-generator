const XLSX = require('xlsx');
const { validateStudentData } = require('../utils/validator');

class ExcelParserService {
  parseExcelFile(filePath) {
    try {
      // Read the Excel file
      const workbook = XLSX.readFile(filePath);
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      
      // Convert to JSON
      const rawData = XLSX.utils.sheet_to_json(worksheet);
      
      // Parse and normalize data
      const students = this.normalizeExcelData(rawData);
      
      return {
        success: true,
        students,
        totalStudents: students.length
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  normalizeExcelData(rawData) {
    const students = [];
    const studentMap = new Map();

    rawData.forEach(row => {
      // Extract student basic info
      const studentId = row['Roll No'] || row['Admission No'] || row['Student ID'];
      const name = row['Name'] || row['Student Name'];
      const className = row['Class'] || row['Section'];

      if (!studentId || !name) return;

      // If student doesn't exist, create entry
      if (!studentMap.has(studentId)) {
        studentMap.set(studentId, {
          studentId: String(studentId).trim(),
          name: String(name).trim().toUpperCase(),
          class: className ? String(className).trim() : '',
          subjects: []
        });
      }

      const student = studentMap.get(studentId);

      // Extract subject and marks
      // Handle multiple formats
      const subjectKeys = Object.keys(row).filter(key => 
        !['Roll No', 'Admission No', 'Student ID', 'Name', 'Student Name', 'Class', 'Section'].includes(key)
      );

      subjectKeys.forEach(subjectKey => {
        const marks = row[subjectKey];
        
        if (marks !== undefined && marks !== null && marks !== '') {
          // Check if it's a subject-marks pair or separate columns
          let subjectName = subjectKey;
          let obtainedMarks = marks;
          let maxMarks = 100; // Default

          // Handle formats like "English (100)" or "English - 100"
          const match = subjectKey.match(/(.+?)\s*[\(\-]\s*(\d+)\s*[\)]/);
          if (match) {
            subjectName = match[1].trim();
            maxMarks = parseInt(match[2]);
          }

          student.subjects.push({
            name: subjectName.trim(),
            marks: parseFloat(obtainedMarks),
            maxMarks: maxMarks
          });
        }
      });
    });

    // Convert map to array and validate
    studentMap.forEach(student => {
      const validation = validateStudentData(student);
      if (validation.isValid) {
        students.push(student);
      } else {
        console.warn(`Invalid student data for ${student.name}:`, validation.errors);
      }
    });

    return students;
  }
}

module.exports = new ExcelParserService();