const BASE_URL = '/proxy/api/Exam';

export const apiService = {
  // Point 3 & 4: Strict Student Login Validation
  async studentLogin(matricNumber: string) {
    const res = await fetch(`${BASE_URL}/login/student`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ matricNumber })
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.message || 'Invalid Matriculation Number');
    }
    return res.json();
  },

  // Point 2 & 5: Load questions without revealing answers
  async getExamQuestions(courseId: number) {
    const res = await fetch(`${BASE_URL}/questions/${courseId}`);
    return res.json();
  },

  // Point 5: Admin Question Setting
  async setQuestion(data: { courseId: number; questionText: string; optionA: string; optionB: string; optionC: string; optionD: string; correctAnswer: string }) {
    const res = await fetch(`${BASE_URL}/admin/questions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return res.json();
  },

  // Point 3: Admin Student Registration
  async registerStudent(studentData: { matricNumber: string; fullName: string; department: string }) {
    const res = await fetch(`${BASE_URL}/admin/students`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(studentData)
    });
    return res.json();
  },

  // Point 7: Add/Delete Courses
  async addCourse(courseCode: string, title: string) {
    const res = await fetch(`${BASE_URL}/admin/courses`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ courseCode, title })
    });
    return res.json();
  },

  async deleteCourse(courseId: number) {
    const res = await fetch(`${BASE_URL}/admin/courses/${courseId}`, {
      method: 'DELETE'
    });
    return res.json();
  },

  // Point 6: Edit Grade
  async editGrade(resultId: number, newScore: number, newGrade: string) {
    const res = await fetch(`${BASE_URL}/admin/grades/${resultId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ newScore, newGrade })
    });
    return res.json();
  }
};