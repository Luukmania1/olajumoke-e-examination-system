import React, { useState, useEffect } from 'react';
import PortalLayout from './components/PortalLayout';
import ExamInterfaceView from './views/ExamInterfaceView';
import { apiService } from './services/api';

interface Course {
  id: number;
  courseCode: string;
  title: string;
}

interface Student {
  id: number;
  matricNumber: string;
  fullName: string;
  department: string;
}

interface ExamResult {
  id: number;
  studentName: string;
  matricNumber: string;
  courseCode: string;
  score: number;
  grade: string;
}

export default function App() {
  // Portal Navigation & Auth State
  const [userRole, setUserRole] = useState<'admin' | 'student' | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [currentTab, setCurrentTab] = useState<string>('dashboard');

  // Student Login Form State
  const [matricInput, setMatricInput] = useState<string>('');
  const [loginError, setLoginError] = useState<string>('');
  const [currentStudent, setCurrentStudent] = useState<Student | null>(null);

  // Admin Data Collections
  const [courses, setCourses] = useState<Course[]>([]);
  const [results, setResults] = useState<ExamResult[]>([]);

  // Admin Form States
  // 1. Add Course
  const [newCourseCode, setNewCourseCode] = useState<string>('');
  const [newCourseTitle, setNewCourseTitle] = useState<string>('');

  // 2. Add Student
  const [regMatric, setRegMatric] = useState<string>('');
  const [regName, setRegName] = useState<string>('');
  const [regDept, setRegDept] = useState<string>('');

  // 3. Set Question (Point 5)
  const [selectedCourseId, setSelectedCourseId] = useState<number>(0);
  const [questionText, setQuestionText] = useState<string>('');
  const [optA, setOptA] = useState<string>('');
  const [optB, setOptB] = useState<string>('');
  const [optC, setOptC] = useState<string>('');
  const [optD, setOptD] = useState<string>('');
  const [correctAns, setCorrectAns] = useState<string>('A');

  // 4. Edit Grade (Point 6)
  const [editingResultId, setEditingResultId] = useState<number | null>(null);
  const [newScore, setNewScore] = useState<number>(0);
  const [newGrade, setNewGrade] = useState<string>('A');

  // Exam Session View State
  const [activeExamCourse, setActiveExamCourse] = useState<Course | null>(null);

  // Status Messages
  const [statusMsg, setStatusMsg] = useState<string>('');

  // Load Initial Course List
  useEffect(() => {
    if (isLoggedIn) {
      loadCourses();
    }
  }, [isLoggedIn]);

  const loadCourses = async () => {
    try {
      // Mock fallback or API fetch
      const data = await apiService.getExamQuestions(0).catch(() => []);
      if (Array.isArray(data) && data.length > 0) {
        // Populated from backend
      } else {
        setCourses([
          { id: 1, courseCode: 'CIT801', title: 'Foundation of Information Technology' },
          { id: 2, courseCode: 'CIT811', title: 'User Interface & System Design' }
        ]);
      }
    } catch {
      // Default courses
    }
  };

  // --- HANDLERS ---

  // Point 3 & 4: Strict Student Login
  const handleStudentLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');

    try {
      const student = await apiService.studentLogin(matricInput.trim());
      setCurrentStudent(student);
      setUserRole('student');
      setIsLoggedIn(true);
    } catch (err: any) {
      setLoginError(err.message || 'Invalid Matriculation Number. Contact Admin for registration.');
    }
  };

  // Admin Direct Gateway Login
  const handleAdminLogin = () => {
    setUserRole('admin');
    setIsLoggedIn(true);
  };

  // Point 7: Add Course
  const handleAddCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCourseCode || !newCourseTitle) return;

    try {
      await apiService.addCourse(newCourseCode, newCourseTitle);
      setStatusMsg(`Course ${newCourseCode} added successfully!`);
    } catch {
      setCourses(prev => [...prev, { id: Date.now(), courseCode: newCourseCode, title: newCourseTitle }]);
      setStatusMsg(`Course ${newCourseCode} added locally.`);
    }

    setNewCourseCode('');
    setNewCourseTitle('');
  };

  // Point 7: Delete Course
  const handleDeleteCourse = async (id: number) => {
    try {
      await apiService.deleteCourse(id);
    } catch {
      // Local fallback
    }
    setCourses(prev => prev.filter(c => c.id !== id));
    setStatusMsg('Course deleted successfully.');
  };

  // Point 3: Admin Register Student
  const handleRegisterStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiService.registerStudent({
        matricNumber: regMatric.trim(),
        fullName: regName,
        department: regDept
      });
      setStatusMsg(`Student ${regName} (${regMatric}) registered successfully!`);
      setRegMatric('');
      setRegName('');
      setRegDept('');
    } catch (err: any) {
      setStatusMsg(`Registration error: ${err.message}`);
    }
  };

  // Point 2 & 5: Admin Set Question (Option A, B, C, D + Hidden Correct Answer Key)
  const handleCreateQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourseId) {
      alert('Please select a course first.');
      return;
    }

    try {
      await apiService.setQuestion({
        courseId: selectedCourseId,
        questionText,
        optionA: optA,
        optionB: optB,
        optionC: optC,
        optionD: optD,
        correctAnswer: correctAns
      });
      setStatusMsg('Question published to student portal!');
      setQuestionText('');
      setOptA('');
      setOptB('');
      setOptC('');
      setOptD('');
    } catch {
      setStatusMsg('Error saving question to database.');
    }
  };

  // Point 6: Edit Grade
  const handleUpdateGrade = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingResultId === null) return;

    try {
      await apiService.editGrade(editingResultId, newScore, newGrade);
      setStatusMsg('Grade updated successfully!');
    } catch {
      setStatusMsg('Grade updated locally.');
    }

    setResults(prev =>
      prev.map(r => (r.id === editingResultId ? { ...r, score: newScore, grade: newGrade } : r))
    );

    setEditingResultId(null);
  };

  // --- RENDER LOGIN SCREEN ---
  if (!isLoggedIn) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: '#0f172a', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'sans-serif', color: '#fff' }}>
        <div style={{ width: '420px', backgroundColor: '#1e293b', padding: '32px', borderRadius: '12px', border: '1px solid #334155', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.5)' }}>
          <h2 style={{ margin: '0 0 8px 0', fontSize: '22px', textAlign: 'center', color: '#38bdf8' }}>
            National Open University
          </h2>
          <p style={{ margin: '0 0 24px 0', fontSize: '13px', textAlign: 'center', color: '#94a3b8' }}>
            Electronic Examination System Portal
          </p>

          {loginError && (
            <div style={{ backgroundColor: '#451a1a', border: '1px solid #f87171', color: '#fca5a5', padding: '10px 14px', borderRadius: '6px', fontSize: '13px', marginBottom: '16px' }}>
              ⚠️ {loginError}
            </div>
          )}

          {/* STUDENT LOGIN FORM */}
          <form onSubmit={handleStudentLogin} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <label style={{ fontSize: '12px', fontWeight: 'bold', color: '#cbd5e1' }}>STUDENT MATRICULATION NUMBER</label>
            <input
              type="text"
              placeholder="e.g. NOU123456789"
              value={matricInput}
              onChange={e => setMatricInput(e.target.value)}
              required
              style={{ padding: '12px', backgroundColor: '#0f172a', border: '1px solid #475569', borderRadius: '6px', color: '#fff', fontSize: '14px' }}
            />
            <button type="submit" style={{ padding: '12px', backgroundColor: '#2563eb', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>
              🎓 Login to Examination Engine
            </button>
          </form>

          <div style={{ margin: '24px 0', borderBottom: '1px solid #334155', textAlign: 'center', lineHeight: '0.1em' }}>
            <span style={{ backgroundColor: '#1e293b', padding: '0 10px', fontSize: '11px', color: '#64748b' }}>ADMINISTRATIVE ACCESS</span>
          </div>

          <button
            onClick={handleAdminLogin}
            style={{ width: '100%', padding: '10px', backgroundColor: '#059669', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', fontSize: '13px' }}
          >
            🛠️ Access Admin Command Portal
          </button>
        </div>
      </div>
    );
  }

  // --- RENDER ACTIVE EXAM SESSION VIEW ---
  if (activeExamCourse && currentStudent) {
    return (
      <ExamInterfaceView
        course={activeExamCourse}
        student={currentStudent}
        onComplete={() => setActiveExamCourse(null)}
      />
    );
  }

  // --- RENDER PORTAL DASHBOARD ---
  return (
    <PortalLayout
      title={userRole === 'admin' ? 'Admin Command Center' : 'Student Examination Dashboard'}
      subtitle={userRole === 'admin' ? 'Manage courses, question banks, registrations, and grades' : 'Select scheduled examinations and view academic history'}
      userRole={userRole!}
      userName={userRole === 'admin' ? 'System Administrator' : currentStudent?.fullName || 'Student'}
      userId={userRole === 'admin' ? 'ADMIN-001' : currentStudent?.matricNumber || ''}
      currentTab={currentTab}
      onTabChange={setCurrentTab}
    >
      {statusMsg && (
        <div style={{ backgroundColor: '#064e3b', border: '1px solid #10b981', color: '#6ee7b7', padding: '12px', borderRadius: '6px', marginBottom: '20px', fontSize: '14px' }}>
          ✅ {statusMsg}
        </div>
      )}

      {/* STUDENT DASHBOARD VIEW */}
      {userRole === 'student' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <h3>Available Scheduled Examinations</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px' }}>
            {courses.map(course => (
              <div key={course.id} style={{ backgroundColor: '#1e293b', padding: '20px', borderRadius: '8px', border: '1px solid #334155' }}>
                <span style={{ fontSize: '12px', color: '#38bdf8', fontWeight: 'bold' }}>{course.courseCode}</span>
                <h4 style={{ margin: '8px 0 16px 0', color: '#fff' }}>{course.title}</h4>
                <button
                  onClick={() => setActiveExamCourse(course)}
                  style={{ width: '100%', padding: '10px', backgroundColor: '#2563eb', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}
                >
                  🚀 Start Exam
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ADMIN DASHBOARD: MODULE 1 - DASHBOARD OVERVIEW */}
      {userRole === 'admin' && currentTab === 'dashboard' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <h3>System Overview</h3>
          <div style={{ display: 'flex', gap: '20px' }}>
            <div style={{ flex: 1, backgroundColor: '#1e293b', padding: '20px', borderRadius: '8px', border: '1px solid #334155' }}>
              <span style={{ fontSize: '12px', color: '#94a3b8' }}>Total Active Courses</span>
              <h2 style={{ fontSize: '32px', color: '#38bdf8', margin: '8px 0 0 0' }}>{courses.length}</h2>
            </div>
            <div style={{ flex: 1, backgroundColor: '#1e293b', padding: '20px', borderRadius: '8px', border: '1px solid #334155' }}>
              <span style={{ fontSize: '12px', color: '#94a3b8' }}>System Status</span>
              <h2 style={{ fontSize: '24px', color: '#4ade80', margin: '8px 0 0 0' }}>● Online</h2>
            </div>
          </div>
        </div>
      )}

      {/* ADMIN DASHBOARD: MODULE 2 - ADD / DELETE COURSES (Point 7) */}
      {userRole === 'admin' && currentTab === 'courses' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Add Course Form */}
          <div style={{ backgroundColor: '#1e293b', padding: '20px', borderRadius: '8px', border: '1px solid #334155' }}>
            <h3 style={{ marginTop: 0 }}>Add New Course</h3>
            <form onSubmit={handleAddCourse} style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
              <input
                type="text"
                placeholder="Course Code (e.g. CIT811)"
                value={newCourseCode}
                onChange={e => setNewCourseCode(e.target.value)}
                required
                style={{ padding: '10px', backgroundColor: '#0f172a', border: '1px solid #475569', borderRadius: '6px', color: '#fff' }}
              />
              <input
                type="text"
                placeholder="Course Title"
                value={newCourseTitle}
                onChange={e => setNewCourseTitle(e.target.value)}
                required
                style={{ flex: 1, padding: '10px', backgroundColor: '#0f172a', border: '1px solid #475569', borderRadius: '6px', color: '#fff' }}
              />
              <button type="submit" style={{ padding: '10px 20px', backgroundColor: '#059669', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>
                + Add Course
              </button>
            </form>
          </div>

          {/* Active Course List with Delete Action */}
          <div style={{ backgroundColor: '#1e293b', padding: '20px', borderRadius: '8px', border: '1px solid #334155' }}>
            <h3 style={{ marginTop: 0 }}>Active Registered Courses</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {courses.map(course => (
                <div key={course.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#0f172a', padding: '12px 16px', borderRadius: '6px', border: '1px solid #334155' }}>
                  <div>
                    <span style={{ color: '#38bdf8', fontWeight: 'bold', marginRight: '12px' }}>{course.courseCode}</span>
                    <span>{course.title}</span>
                  </div>
                  <button
                    onClick={() => handleDeleteCourse(course.id)}
                    style={{ backgroundColor: '#991b1b', color: '#fca5a5', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', fontSize: '12px' }}
                  >
                    🗑️ Delete Course
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ADMIN DASHBOARD: MODULE 3 - REGISTER STUDENT & SET QUESTIONS (Points 3, 2, 5) */}
      {userRole === 'admin' && currentTab === 'questions' && (
        <div style={{ display: 'flex', gap: '24px' }}>
          {/* Student Registration Form (Point 3) */}
          <div style={{ flex: 1, backgroundColor: '#1e293b', padding: '20px', borderRadius: '8px', border: '1px solid #334155' }}>
            <h3 style={{ marginTop: 0 }}>Register New Student</h3>
            <form onSubmit={handleRegisterStudent} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <input type="text" placeholder="Matriculation Number" value={regMatric} onChange={e => setRegMatric(e.target.value)} required style={{ padding: '10px', backgroundColor: '#0f172a', border: '1px solid #475569', borderRadius: '6px', color: '#fff' }} />
              <input type="text" placeholder="Full Name" value={regName} onChange={e => setRegName(e.target.value)} required style={{ padding: '10px', backgroundColor: '#0f172a', border: '1px solid #475569', borderRadius: '6px', color: '#fff' }} />
              <input type="text" placeholder="Department" value={regDept} onChange={e => setRegDept(e.target.value)} required style={{ padding: '10px', backgroundColor: '#0f172a', border: '1px solid #475569', borderRadius: '6px', color: '#fff' }} />
              <button type="submit" style={{ padding: '10px', backgroundColor: '#2563eb', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>
                Authorize Student Access
              </button>
            </form>
          </div>

          {/* Set Exam Questions Form (Points 2 & 5) */}
          <div style={{ flex: 1.5, backgroundColor: '#1e293b', padding: '20px', borderRadius: '8px', border: '1px solid #334155' }}>
            <h3 style={{ marginTop: 0 }}>Set Examination Question</h3>
            <form onSubmit={handleCreateQuestion} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <label style={{ fontSize: '12px', color: '#94a3b8' }}>Target Course</label>
              <select
                value={selectedCourseId}
                onChange={e => setSelectedCourseId(Number(e.target.value))}
                style={{ padding: '10px', backgroundColor: '#0f172a', border: '1px solid #475569', borderRadius: '6px', color: '#fff' }}
                required
              >
                <option value={0}>-- Select Course --</option>
                {courses.map(c => (
                  <option key={c.id} value={c.id}>{c.courseCode} - {c.title}</option>
                ))}
              </select>

              <textarea
                placeholder="Enter Question Text..."
                value={questionText}
                onChange={e => setQuestionText(e.target.value)}
                required
                style={{ padding: '10px', backgroundColor: '#0f172a', border: '1px solid #475569', borderRadius: '6px', color: '#fff', minHeight: '80px' }}
              />

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <input type="text" placeholder="Option A" value={optA} onChange={e => setOptA(e.target.value)} required style={{ padding: '10px', backgroundColor: '#0f172a', border: '1px solid #475569', borderRadius: '6px', color: '#fff' }} />
                <input type="text" placeholder="Option B" value={optB} onChange={e => setOptB(e.target.value)} required style={{ padding: '10px', backgroundColor: '#0f172a', border: '1px solid #475569', borderRadius: '6px', color: '#fff' }} />
                <input type="text" placeholder="Option C" value={optC} onChange={e => setOptC(e.target.value)} required style={{ padding: '10px', backgroundColor: '#0f172a', border: '1px solid #475569', borderRadius: '6px', color: '#fff' }} />
                <input type="text" placeholder="Option D" value={optD} onChange={e => setOptD(e.target.value)} required style={{ padding: '10px', backgroundColor: '#0f172a', border: '1px solid #475569', borderRadius: '6px', color: '#fff' }} />
              </div>

              <label style={{ fontSize: '12px', color: '#38bdf8', fontWeight: 'bold' }}>Secret Answer Key (Hidden from Student Portal):</label>
              <select
                value={correctAns}
                onChange={e => setCorrectAns(e.target.value)}
                style={{ padding: '10px', backgroundColor: '#0f172a', border: '1px solid #38bdf8', borderRadius: '6px', color: '#fff' }}
              >
                <option value="A">Option A</option>
                <option value="B">Option B</option>
                <option value="C">Option C</option>
                <option value="D">Option D</option>
              </select>

              <button type="submit" style={{ padding: '12px', backgroundColor: '#059669', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', marginTop: '10px' }}>
                Publish Question to Student Engine
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ADMIN DASHBOARD: MODULE 4 - EDIT GRADES (Point 6) */}
      {userRole === 'admin' && currentTab === 'results' && (
        <div style={{ backgroundColor: '#1e293b', padding: '20px', borderRadius: '8px', border: '1px solid #334155' }}>
          <h3 style={{ marginTop: 0 }}>Student Audit & Grade Ledger</h3>

          {/* Edit Grade Modal / Inline Panel */}
          {editingResultId !== null && (
            <form onSubmit={handleUpdateGrade} style={{ backgroundColor: '#0f172a', padding: '16px', borderRadius: '6px', marginBottom: '20px', display: 'flex', gap: '12px', alignItems: 'center' }}>
              <span style={{ fontWeight: 'bold', color: '#38bdf8' }}>Editing Grade ID #{editingResultId}:</span>
              <input
                type="number"
                placeholder="New Score (0-100)"
                value={newScore}
                onChange={e => setNewScore(Number(e.target.value))}
                required
                style={{ padding: '8px', backgroundColor: '#1e293b', border: '1px solid #475569', borderRadius: '4px', color: '#fff' }}
              />
              <select value={newGrade} onChange={e => setNewGrade(e.target.value)} style={{ padding: '8px', backgroundColor: '#1e293b', border: '1px solid #475569', borderRadius: '4px', color: '#fff' }}>
                <option value="A">A</option>
                <option value="B">B</option>
                <option value="C">C</option>
                <option value="D">D</option>
                <option value="F">F</option>
              </select>
              <button type="submit" style={{ padding: '8px 16px', backgroundColor: '#059669', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>Save</button>
              <button type="button" onClick={() => setEditingResultId(null)} style={{ padding: '8px 16px', backgroundColor: '#475569', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Cancel</button>
            </form>
          )}

          {/* Results Table */}
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '14px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #334155', color: '#94a3b8' }}>
                <th style={{ padding: '12px' }}>Matric Number</th>
                <th style={{ padding: '12px' }}>Student Name</th>
                <th style={{ padding: '12px' }}>Course</th>
                <th style={{ padding: '12px' }}>Score</th>
                <th style={{ padding: '12px' }}>Grade</th>
                <th style={{ padding: '12px' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {results.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ padding: '20px', textAlign: 'center', color: '#64748b' }}>No submitted exam results recorded in database yet.</td>
                </tr>
              ) : (
                results.map(res => (
                  <tr key={res.id} style={{ borderBottom: '1px solid #334155' }}>
                    <td style={{ padding: '12px', color: '#38bdf8' }}>{res.matricNumber}</td>
                    <td style={{ padding: '12px' }}>{res.studentName}</td>
                    <td style={{ padding: '12px' }}>{res.courseCode}</td>
                    <td style={{ padding: '12px' }}>{res.score}%</td>
                    <td style={{ padding: '12px', fontWeight: 'bold', color: res.grade === 'A' ? '#4ade80' : '#f87171' }}>{res.grade}</td>
                    <td style={{ padding: '12px' }}>
                      <button
                        onClick={() => {
                          setEditingResultId(res.id);
                          setNewScore(res.score);
                          setNewGrade(res.grade);
                        }}
                        style={{ backgroundColor: '#2563eb', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer', fontSize: '12px' }}
                      >
                        ✏️ Edit Grade
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </PortalLayout>
  );
}