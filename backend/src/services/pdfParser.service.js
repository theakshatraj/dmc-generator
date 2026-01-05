const fs = require('fs');
const pdfParse = require('pdf-parse');
const { validateStudentData } = require('../utils/validator');

class PDFParserService {
  async parsePDFFile(filePath) {
    try {
      const dataBuffer = fs.readFileSync(filePath);
      const pdfData = await pdfParse(dataBuffer);
      
      // Extract text content
      const text = pdfData.text;
      
      // Parse the text to extract student data
      const students = this.extractStudentData(text);
      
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

  extractStudentData(text) {
    const students = [];
    
    // Split text into lines
    const lines = text.split('\n').map(line => line.trim()).filter(line => line);
    
    let currentStudent = null;
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      
      // Detect student ID patterns (Roll No, Admission No, etc.)
      const idMatch = line.match(/(?:Roll\s*No|Admission\s*No|Student\s*ID)[\s:]*(\d+)/i);
      
      if (idMatch) {
        // Save previous student if exists
        if (currentStudent && currentStudent.subjects.length > 0) {
          const validation = validateStudentData(currentStudent);
          if (validation.isValid) {
            students.push(currentStudent);
          }
        }
        
        // Start new student
        currentStudent = {
          studentId: idMatch[1],
          name: '',
          class: '',
          subjects: []
        };
        
        // Look for name in next few lines
        for (let j = i + 1; j < Math.min(i + 5, lines.length); j++) {
          const nameLine = lines[j];
          if (nameLine.match(/^[A-Z\s]{5,}$/)) {
            currentStudent.name = nameLine.trim();
            break;
          }
        }
      }
      
      // Extract class information
      const classMatch = line.match(/Class[\s:]*(\d+[A-Z]?)/i);
      if (classMatch && currentStudent) {
        currentStudent.class = classMatch[1];
      }
      
      // Extract subject and marks (common patterns)
      const subjectMatch = line.match(/([A-Za-z\s]+)\s+(\d+)\s*(?:\/|\|)\s*(\d+)/);
      if (subjectMatch && currentStudent) {
        currentStudent.subjects.push({
          name: subjectMatch[1].trim(),
          marks: parseInt(subjectMatch[2]),
          maxMarks: parseInt(subjectMatch[3])
        });
      }
    }
    
    // Add last student
    if (currentStudent && currentStudent.subjects.length > 0) {
      const validation = validateStudentData(currentStudent);
      if (validation.isValid) {
        students.push(currentStudent);
      }
    }
    
    return students;
  }
}

module.exports = new PDFParserService();