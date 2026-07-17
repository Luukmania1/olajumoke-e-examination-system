import React, { useState } from 'react';
import PortalLayout from './components/PortalLayout';
import ExamInterfaceView from './views/ExamInterfaceView';

// --- Structural Data Interfaces ---
interface CourseRecord {
  id: string;
  code: string;
  title: string;
  description: string;
}

interface QuestionRecord {
  id: string;
  courseId: string;
  type: 'MCQ' | 'TF';
  text: string;
  options: string[];
  correctAnswer: string;
  marks: number;
}

interface ExamRecord {
  id: string;
  courseId: string;
  title: string;
  durationMinutes: number;
  startTime: string;
  isActive: boolean;
}

interface StudentResultRecord {
  id: string;
  studentName: string;
  matricNumber: string;
  courseCode: string;
  score: number;
  maxMarks: number;
  percentage: number;
  grade: string;
}

export default function App() {
  // --- Global Application Navigation & Auth States ---
  const [authState, setAuthState] = useState<'login' | 'student' | 'admin' | 'score'>('login');
  const [currentTab, setCurrentTab] = useState('dashboard');
  const [isTakingExam, setIsTakingExam] = useState(false);
  
  const [loginRole, setLoginRole] = useState<'student' | 'admin'>('student');
  const [matricNumber, setMatricNumber] = useState('');
  const [staffId, setStaffId] = useState('');
  const [authError, setAuthError] = useState('');

  // --- Module 2: Courses State Management ---
  const [coursesList, setCoursesList] = useState<CourseRecord[]>([
    { id: 'c1', code: 'CIT892', title: 'Computer Programming', description: 'Intro to Java/C#' },
    { id: 'c2', code: 'CSC301', title: 'Data Structures & Algorithms', description: 'Core computational structure analysis.' }
  ]);
  const [showCourseForm, setShowCourseForm] = useState(false);
  const [editingCourse, setEditingCourse] = useState<CourseRecord | null>(null);
  const [courseForm, setCourseForm] = useState({ code: '', title: '', description: '' });
  const [courseSearch, setCourseSearch] = useState('');

  // --- Module 3: Questions State Management ---
  const [questionsList, setQuestionsList] = useState<QuestionRecord[]>([
    { id: 'q1', courseId: 'c1', type: 'MCQ', text: 'Which sorting algorithm has O(n log n) average time complexity?', options: ['Bubble Sort', 'Insertion Sort', 'Merge Sort', 'Selection Sort'], correctAnswer: 'Merge Sort', marks: 2 },
    { id: 'q2', courseId: 'c1', type: 'MCQ', text: 'What is the time complexity of binary search on a sorted array?', options: ['O(n)', 'O(log n)', 'O(n^2)', 'O(1)'], correctAnswer: 'O(log n)', marks: 2 }
  ]);
  const [showQuestionForm, setShowQuestionForm] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<QuestionRecord | null>(null);
  const [questionSearch, setQuestionSearch] = useState('');
  const [questionForm, setQuestionForm] = useState({
    courseId: 'c1',
    type: 'MCQ' as 'MCQ' | 'TF',
    text: '',
    optA: '', optB: '', optC: '', optD: '',
    correctAnswer: '',
    marks: 2
  });

  // --- Module 4: Exams State Management ---
  const [examsList, setExamsList] = useState<ExamRecord[]>([
    { id: 'e1', courseId: 'c1', title: 'First Semester Examination', durationMinutes: 30, startTime: '2026-07-20T10:00', isActive: true }
  ]);
  const [showExamForm, setShowExamForm] = useState(false);
  const [editingExam, setEditingExam] = useState<ExamRecord | null>(null);
  const [examSearch, setExamSearch] = useState('');
  const [examForm, setExamForm] = useState({
    courseId: 'c1',
    title: '',
    durationMinutes: 30,
    startTime: '',
    isActive: true
  });

  // --- Module 5: Results Ledger State Management ---
  const [resultsList, setResultsList] = useState<StudentResultRecord[]>([
    { id: 'r1', studentName: 'Jane Doe', matricNumber: 'MAT/2023/001', courseCode: 'CIT892', score: 4, maxMarks: 4, percentage: 100, grade: 'A' }
  ]);
  const [resultSearch, setResultSearch] = useState('');
  const [examResult, setExamResult] = useState<any>(null);

  // --- Course Logic Handlers ---
  const handleCreateOrUpdateCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingCourse) {
      setCoursesList(coursesList.map(c => c.id === editingCourse.id ? { ...c, ...courseForm, code: courseForm.code.toUpperCase() } : c));
    } else {
      setCoursesList([...coursesList, { id: 'c_' + Date.now(), ...courseForm, code: courseForm.code.toUpperCase() }]);
    }
    setCourseForm({ code: '', title: '', description: '' });
    setEditingCourse(null);
    setShowCourseForm(false);
  };

  const handleEditCourse = (course: CourseRecord) => {
    setEditingCourse(course);
    setCourseForm({ code: course.code, title: course.title, description: course.description });
    setShowCourseForm(true);
  };

  // --- Question Logic Handlers ---
  const handleCreateOrUpdateQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    const finalOptions = questionForm.type === 'MCQ' 
      ? [questionForm.optA, questionForm.optB, questionForm.optC, questionForm.optD]
      : ['True', 'False'];

    const targetData = {
      courseId: questionForm.courseId,
      type: questionForm.type,
      text: questionForm.text,
      options: finalOptions,
      correctAnswer: questionForm.correctAnswer,
      marks: Number(questionForm.marks)
    };

    if (editingQuestion) {
      setQuestionsList(questionsList.map(q => q.id === editingQuestion.id ? { ...q, ...targetData } : q));
    } else {
      setQuestionsList([...questionsList, { id: 'q_' + Date.now(), ...targetData }]);
    }

    setQuestionForm({ courseId: 'c1', type: 'MCQ', text: '', optA: '', optB: '', optC: '', optD: '', correctAnswer: '', marks: 2 });
    setEditingQuestion(null);
    setShowQuestionForm(false);
  };

  const handleEditQuestion = (q: QuestionRecord) => {
    setEditingQuestion(q);
    setQuestionForm({
      courseId: q.courseId,
      type: q.type,
      text: q.text,
      optA: q.options[0] || '',
      optB: q.options[1] || '',
      optC: q.options[2] || '',
      optD: q.options[3] || '',
      correctAnswer: q.correctAnswer,
      marks: q.marks
    });
    setShowQuestionForm(true);
  };

  // --- Exam Logic Handlers ---
  const handleCreateOrUpdateExam = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingExam) {
      setExamsList(examsList.map(ex => ex.id === editingExam.id ? { ...ex, ...examForm, durationMinutes: Number(examForm.durationMinutes) } : ex));
    } else {
      setExamsList([...examsList, { id: 'ex_' + Date.now(), ...examForm, durationMinutes: Number(examForm.durationMinutes) }]);
    }
    setExamForm({ courseId: 'c1', title: '', durationMinutes: 30, startTime: '', isActive: true });
    setEditingExam(null);
    setShowExamForm(false);
  };

  const handleEditExam = (ex: ExamRecord) => {
    setEditingExam(ex);
    setExamForm({ courseId: ex.courseId, title: ex.title, durationMinutes: ex.durationMinutes, startTime: ex.startTime, isActive: ex.isActive });
    setShowExamForm(true);
  };

  // --- Exam Delivery Interceptors ---
  const handleExamCompletion = (scoreData: { score: number; maxMarks: number; percentage: number; grade: string }) => {
    const freshResult: StudentResultRecord = {
      id: 'res_' + Date.now(),
      studentName: 'Jane Doe',
      matricNumber: matricNumber || 'MAT/2023/001',
      courseCode: 'CIT892',
      score: scoreData.score,
      maxMarks: scoreData.maxMarks,
      percentage: scoreData.percentage,
      grade: scoreData.grade
    };
    setResultsList(prev => [freshResult, ...prev]);
    setExamResult(scoreData);
    setIsTakingExam(false);
    setAuthState('score');
  };

  const triggerResetLogout = () => {
    setAuthState('login');
    setMatricNumber('');
    setStaffId('');
    setExamResult(null);
    setCurrentTab('dashboard');
  };

  // --- Client-Side Real-Time Filter Modules ---
  const filteredCourses = coursesList.filter(c => c.code.toLowerCase().includes(courseSearch.toLowerCase()) || c.title.toLowerCase().includes(courseSearch.toLowerCase()));
  const filteredQuestions = questionsList.filter(q => q.text.toLowerCase().includes(questionSearch.toLowerCase()));
  const filteredExams = examsList.filter(ex => ex.title.toLowerCase().includes(examSearch.toLowerCase()));
  const filteredResults = resultsList.filter(r => r.studentName.toLowerCase().includes(resultSearch.toLowerCase()) || r.matricNumber.toLowerCase().includes(resultSearch.toLowerCase()) || r.courseCode.toLowerCase().includes(resultSearch.toLowerCase()));

  // ================= 1. SYSTEM SECURITY LOGIN INTERFACE =================
  if (authState === 'login') {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: '#0f172a', display: 'flex', justifyContent: 'center', alignItems: 'center', fontFamily: 'sans-serif' }}>
        <div style={{ width: '100%', maxWidth: '420px', backgroundColor: '#1e293b', padding: '40px', borderRadius: '16px', border: '1px solid #334155', boxShadow: '0 10px 30px rgba(0,0,0,0.4)' }}>
          <h2 style={{ color: '#fff', margin: '0 0 8px 0', fontSize: '24px', fontWeight: 'bold', textAlign: 'center' }}>Electronic Examination System</h2>
          <p style={{ color: '#94a3b8', textAlign: 'center', fontSize: '14px', margin: '0 0 30px 0' }}>Secure Institutional Portal Gate</p>
          
          <div style={{ display: 'flex', backgroundColor: '#0f172a', padding: '6px', borderRadius: '10px', marginBottom: '25px', border: '1px solid #334155' }}>
            <button type="button" onClick={() => { setLoginRole('student'); setAuthError(''); }} style={{ flex: 1, padding: '10px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontWeight: 'bold', fontSize: '14px', backgroundColor: loginRole === 'student' ? '#2563eb' : 'transparent', color: loginRole === 'student' ? '#fff' : '#64748b' }}>👤 Student Login</button>
            <button type="button" onClick={() => { setLoginRole('admin'); setAuthError(''); }} style={{ flex: 1, padding: '10px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontWeight: 'bold', fontSize: '14px', backgroundColor: loginRole === 'admin' ? '#059669' : 'transparent', color: loginRole === 'admin' ? '#fff' : '#64748b' }}>🛠️ Admin Access</button>
          </div>

          <form onSubmit={(e) => { e.preventDefault(); setAuthState(loginRole); }} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {loginRole === 'student' ? (
              <div>
                <label style={{ display: 'block', color: '#cbd5e1', fontSize: '14px', marginBottom: '8px' }}>Matriculation Number</label>
                <input type="text" placeholder="e.g., MAT/2023/001" value={matricNumber} onChange={(e) => setMatricNumber(e.target.value)} style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #475569', backgroundColor: '#0f172a', color: '#fff', boxSizing: 'border-box' }} required />
              </div>
            ) : (
              <div>
                <label style={{ display: 'block', color: '#cbd5e1', fontSize: '14px', marginBottom: '8px' }}>Administrative Staff ID</label>
                <input type="text" placeholder="e.g., ADM-2026-X9" value={staffId} onChange={(e) => setStaffId(e.target.value)} style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #475569', backgroundColor: '#0f172a', color: '#fff', boxSizing: 'border-box' }} required />
              </div>
            )}
            <button type="submit" style={{ width: '100%', padding: '14px', border: 'none', color: '#fff', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '16px', backgroundColor: loginRole === 'student' ? '#2563eb' : '#059669' }}>Sign In to Portal →</button>
          </form>
        </div>
      </div>
    );
  }

  // ================= 2. LIVE EXAMINATION WINDOW CONTEXT =================
  if (isTakingExam) {
    return (
      <ExamInterfaceView examId={1} durationMinutes={30} questions={questionsList} onExamComplete={handleExamCompletion} />
    );
  }

  // ================= 3. STUDENT REAL-TIME SCORE REVIEW CARD =================
  if (authState === 'score') {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: '#0f172a', display: 'flex', justifyContent: 'center', alignItems: 'center', fontFamily: 'sans-serif', padding: '20px' }}>
        <div style={{ width: '100%', maxWidth: '500px', backgroundColor: '#1e293b', border: '1px solid #334155', padding: '40px', borderRadius: '16px', textAlign: 'center' }}>
          <span style={{ fontSize: '50px' }}>🎓</span>
          <h2 style={{ color: '#fff', fontSize: '26px', margin: '15px 0 5px 0' }}>Examination Completed</h2>
          <p style={{ color: '#94a3b8', fontSize: '14px', margin: '0 0 30px 0' }}>Student ID: {matricNumber}</p>
          <div style={{ backgroundColor: '#0f172a', borderRadius: '12px', padding: '25px', border: '1px solid #334155', display: 'flex', flexDirection: 'column', gap: '15px', marginBottom: '30px', textAlign: 'left' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #1e293b', paddingBottom: '10px' }}><span style={{ color: '#94a3b8' }}>Points:</span><strong style={{ color: '#fff' }}>{examResult?.score} / {examResult?.maxMarks} Marks</strong></div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #1e293b', paddingBottom: '10px' }}><span style={{ color: '#94a3b8' }}>Percentage:</span><strong style={{ color: '#38bdf8' }}>{examResult?.percentage}%</strong></div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><span style={{ color: '#94a3b8' }}>Grade:</span><strong style={{ color: '#4ade80', fontSize: '28px' }}>{examResult?.grade}</strong></div>
          </div>
          <button onClick={triggerResetLogout} style={{ width: '100%', padding: '14px', border: 'none', backgroundColor: '#ef4444', color: '#fff', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>🚪 Log Out and Terminate Session</button>
        </div>
      </div>
    );
  }

  // ================= 4. CORE STUDENT DASHBOARD VIEW SYSTEM =================
  if (authState === 'student') {
    return (
      <PortalLayout title="Welcome, Student" subtitle="Academic testing overview module" userRole="student" userName="Jane Doe" userId={matricNumber} currentTab={currentTab} onTabChange={setCurrentTab}>
        {currentTab === 'dashboard' && (
          <div>
            <h3 style={{ color: '#fff' }}>⚡ Active Assigned Assessments</h3>
            <div style={{ backgroundColor: '#0f172a', padding: '20px', borderRadius: '8px', border: '1px solid #334155', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <strong style={{ display: 'block', color: '#fff', fontSize: '16px' }}>CIT892: Computer Programming (First Semester Exam)</strong>
                <span style={{ color: '#64748b', fontSize: '13px' }}>Duration: 30 Minutes | Weight: {questionsList.reduce((acc, q) => acc + q.marks, 0)} Marks</span>
              </div>
              <button onClick={() => setIsTakingExam(true)} style={{ padding: '10px 20px', backgroundColor: '#2563eb', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>Launch Secure Exam 🚀</button>
            </div>
          </div>
        )}
      </PortalLayout>
    );
  }

  // ================= 5. MASTER GLOBAL ADMIN CONTROL PORTAL =================
  return (
    <PortalLayout title="Admin Command Center" subtitle="Prepare, schedule, deliver, and review examinations." userRole="admin" userName="Temi Tope" userId={staffId || 'ADM-10214'} currentTab={currentTab} onTabChange={setCurrentTab}>
      
      {/* MODULE 1: ADMIN DASHBOARD LAUNCHPAD */}
      {currentTab === 'dashboard' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px' }}>
            {[
              { label: 'Courses', count: coursesList.length, color: '#3b82f6', icon: '📖', tab: 'courses' },
              { label: 'Questions', count: questionsList.length, color: '#0d9488', icon: '❓', tab: 'questions' },
              { label: 'Students', count: '3', color: '#f59e0b', icon: 'components', tab: 'results' },
              { label: 'Exams', count: examsList.length, color: '#ef4444', icon: '📅', tab: 'exams' }
            ].map((stat, idx) => (
              <div key={idx} onClick={() => setCurrentTab(stat.tab)} style={{ padding: '25px', borderRadius: '12px', backgroundColor: '#1e293b', borderLeft: `6px solid ${stat.color}`, borderTop: '1px solid #334155', borderRight: '1px solid #334155', borderBottom: '1px solid #334155', cursor: 'pointer', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.2)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#fff' }}>{stat.count}</div>
                    <div style={{ color: '#94a3b8', fontSize: '14px', marginTop: '4px', fontWeight: '500' }}>{stat.label}</div>
                  </div>
                  <span style={{ fontSize: '28px' }}>{stat.icon}</span>
                </div>
              </div>
            ))}
          </div>

          <div>
            <h3 style={{ color: '#fff', fontSize: '18px', marginBottom: '15px' }}>Task-Oriented Entry Actions</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '15px' }}>
              <div onClick={() => setCurrentTab('courses')} style={{ padding: '16px', backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '6px', cursor: 'pointer' }}>
                <strong style={{ color: '#fff', display: 'block' }}>📖 Manage Courses Container</strong>
                <span style={{ color: '#64748b', fontSize: '12px' }}>Initialize operational infrastructure foundations.</span>
              </div>
              <div onClick={() => setCurrentTab('questions')} style={{ padding: '16px', backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '6px', cursor: 'pointer' }}>
                <strong style={{ color: '#fff', display: 'block' }}>❓ Build Question Banks</strong>
                <span style={{ color: '#64748b', fontSize: '12px' }}>Construct MCQ/True-False multi-choice variables.</span>
              </div>
              <div onClick={() => setCurrentTab('exams')} style={{ padding: '16px', backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '6px', cursor: 'pointer' }}>
                <strong style={{ color: '#fff', display: 'block' }}>📅 Schedulers Engine</strong>
                <span style={{ color: '#64748b', fontSize: '12px' }}>Allocate timing window restrictions and parameters.</span>
              </div>
              <div onClick={() => setCurrentTab('results')} style={{ padding: '16px', backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '6px', cursor: 'pointer' }}>
                <strong style={{ color: '#fff', display: 'block' }}>📈 Performance Audit Ledger</strong>
                <span style={{ color: '#64748b', fontSize: '12px' }}>Review cross-examination analytical transcripts.</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODULE 2: INTERACTIVE COURSES SYSTEM */}
      {currentTab === 'courses' && (
        <div style={{ color: '#fff' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h2 style={{ margin: 0, fontSize: '22px' }}>Academic Curriculum</h2>
            <button onClick={() => { setShowCourseForm(true); setEditingCourse(null); setCourseForm({code: '', title: '', description: ''}); }} style={{ padding: '10px 20px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>+ Add Course</button>
          </div>

          <input type="text" placeholder="🔍 Filter courses client-side instantly..." value={courseSearch} onChange={(e) => setCourseSearch(e.target.value)} style={{ width: '100%', padding: '12px', marginBottom: '20px', borderRadius: '6px', border: '1px solid #475569', background: '#0f172a', color: '#fff' }} />

          {showCourseForm && (
            <form onSubmit={handleCreateOrUpdateCourse} style={{ padding: '20px', background: '#1e293b', borderRadius: '8px', marginBottom: '25px', border: '1px solid #334155' }}>
              <h3 style={{ marginTop: 0 }}>{editingCourse ? 'Update Selected Course' : 'Create New Course Entry'}</h3>
              <input required value={courseForm.code} onChange={e => setCourseForm({...courseForm, code: e.target.value})} placeholder="Course Code (e.g. CIT892)" style={{ width: '100%', padding: '10px', marginBottom: '10px', background: '#0f172a', color: '#fff', border: '1px solid #334155' }} />
              <input required value={courseForm.title} onChange={e => setCourseForm({...courseForm, title: e.target.value})} placeholder="Title (e.g. Computer Programming)" style={{ width: '100%', padding: '10px', marginBottom: '10px', background: '#0f172a', color: '#fff', border: '1px solid #334155' }} />
              <textarea value={courseForm.description} onChange={e => setCourseForm({...courseForm, description: e.target.value})} placeholder="Optional Layout Description Map Details..." style={{ width: '100%', padding: '10px', marginBottom: '15px', background: '#0f172a', color: '#fff', border: '1px solid #334155' }} />
              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="submit" style={{ padding: '10px 20px', background: '#059669', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>{editingCourse ? 'Update' : 'Create'}</button>
                <button type="button" onClick={() => setShowCourseForm(false)} style={{ padding: '10px 20px', background: '#475569', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Cancel</button>
              </div>
            </form>
          )}

          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #334155', textAlign: 'left', color: '#38bdf8' }}>
                <th style={{ padding: '12px' }}>Code</th>
                <th style={{ padding: '12px' }}>Title</th>
                <th style={{ padding: '12px' }}>Description</th>
                <th style={{ padding: '12px' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredCourses.map(course => (
                <tr key={course.id} style={{ borderBottom: '1px solid #1e293b' }}>
                  <td style={{ padding: '12px', fontWeight: 'bold' }}>📖 {course.code}</td>
                  <td style={{ padding: '12px' }}>{course.title}</td>
                  <td style={{ padding: '12px', color: '#94a3b8' }}>{course.description || '—'}</td>
                  <td style={{ padding: '12px' }}>
                    <button onClick={() => handleEditCourse(course)} style={{ background: 'none', border: 'none', color: '#3b82f6', cursor: 'pointer', marginRight: '10px' }}>Edit</button>
                    <button onClick={() => setCoursesList(coursesList.filter(c => c.id !== course.id))} style={{ background: 'none', border: 'none', color: '#f87171', cursor: 'pointer' }}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* MODULE 3: CENTRALIZED QUESTION BANK */}
      {currentTab === 'questions' && (
        <div style={{ color: '#fff' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h2 style={{ margin: 0, fontSize: '22px' }}>Question Banks Manager</h2>
            <button onClick={() => { setShowQuestionForm(true); setEditingQuestion(null); }} style={{ padding: '10px 20px', background: '#0d9488', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>+ New Question</button>
          </div>

          <input type="text" placeholder="🔍 Search question corpus context..." value={questionSearch} onChange={(e) => setQuestionSearch(e.target.value)} style={{ width: '100%', padding: '12px', marginBottom: '20px', borderRadius: '6px', border: '1px solid #475569', background: '#0f172a', color: '#fff' }} />

          {showQuestionForm && (
            <form onSubmit={handleCreateOrUpdateQuestion} style={{ padding: '20px', background: '#1e293b', borderRadius: '8px', marginBottom: '25px', border: '1px solid #334155' }}>
              <h3 style={{ marginTop: 0 }}>{editingQuestion ? 'Modify Item Settings' : 'Compose Item Parameter Schema'}</h3>
              
              <label style={{ display: 'block', marginBottom: '5px', fontSize: '13px' }}>Link to Specific Course</label>
              <select value={questionForm.courseId} onChange={e => setQuestionForm({...questionForm, courseId: e.target.value})} style={{ width: '100%', padding: '10px', marginBottom: '10px', background: '#0f172a', color: '#fff', border: '1px solid #334155' }}>
                {coursesList.map(c => <option key={c.id} value={c.id}>{c.code} - {c.title}</option>)}
              </select>

              <label style={{ display: 'block', marginBottom: '5px', fontSize: '13px' }}>Interaction Matrix Metric Type</label>
              <select value={questionForm.type} onChange={e => setQuestionForm({...questionForm, type: e.target.value as 'MCQ' | 'TF'})} style={{ width: '100%', padding: '10px', marginBottom: '10px', background: '#0f172a', color: '#fff', border: '1px solid #334155' }}>
                <option value="MCQ">Multiple Choice Questionnaire (MCQ)</option>
                <option value="TF">Boolean Verification Matrix (True/False)</option>
              </select>

              <input required value={questionForm.text} onChange={e => setQuestionForm({...questionForm, text: e.target.value})} placeholder="Question Statement Content Prompt..." style={{ width: '100%', padding: '10px', marginBottom: '10px', background: '#0f172a', color: '#fff', border: '1px solid #334155' }} />

              {questionForm.type === 'MCQ' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '10px' }}>
                  <input required placeholder="Option A Value" value={questionForm.optA} onChange={e => setQuestionForm({...questionForm, optA: e.target.value})} style={{ padding: '10px', background: '#0f172a', color: '#fff', border: '1px solid #334155' }} />
                  <input required placeholder="Option B Value" value={questionForm.optB} onChange={e => setQuestionForm({...questionForm, optB: e.target.value})} style={{ padding: '10px', background: '#0f172a', color: '#fff', border: '1px solid #334155' }} />
                  <input required placeholder="Option C Value" value={questionForm.optA} onChange={e => setQuestionForm({...questionForm, optC: e.target.value})} style={{ padding: '10px', background: '#0f172a', color: '#fff', border: '1px solid #334155' }} />
                  <input required placeholder="Option D Value" value={questionForm.optB} onChange={e => setQuestionForm({...questionForm, optD: e.target.value})} style={{ padding: '10px', background: '#0f172a', color: '#fff', border: '1px solid #334155' }} />
                </div>
              )}

              <input required value={questionForm.correctAnswer} placeholder="Exact Correct String Key Matching Answer..." onChange={e => setQuestionForm({...questionForm, correctAnswer: e.target.value})} style={{ width: '100%', padding: '10px', marginBottom: '10px', background: '#0f172a', color: '#fff', border: '1px solid #334155' }} />
              <input type="number" required value={questionForm.marks} placeholder="Score Point Valuation Allocation Weight (e.g., 2)" onChange={e => setQuestionForm({...questionForm, marks: Number(e.target.value)})} style={{ width: '100%', padding: '10px', marginBottom: '15px', background: '#0f172a', color: '#fff', border: '1px solid #334155' }} />

              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="submit" style={{ padding: '10px 20px', background: '#059669', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Commit</button>
                <button type="button" onClick={() => setShowQuestionForm(false)} style={{ padding: '10px 20px', background: '#475569', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Dismiss</button>
              </div>
            </form>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            {filteredQuestions.map(q => {
              const matchedCourse = coursesList.find(c => c.id === q.courseId);
              return (
                <div key={q.id} style={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px', padding: '20px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <span style={{ backgroundColor: '#0f172a', padding: '4px 8px', borderRadius: '4px', fontSize: '12px', color: '#38bdf8', fontWeight: 'bold' }}>{matchedCourse?.code || 'Core Class'}</span>
                    <span style={{ color: '#94a3b8', fontSize: '13px' }}>Weight Valuation Scale: <strong>{q.marks} Pts</strong></span>
                  </div>
                  <h4 style={{ margin: '0 0 12px 0', fontSize: '16px', fontWeight: '500' }}>❓ {q.text}</h4>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '13px', color: '#cbd5e1', paddingLeft: '10px' }}>
                    {q.options.map((opt, i) => <div key={i}>• {opt} {q.correctAnswer === opt && <span style={{ color: '#4ade80' }}>✔</span>}</div>)}
                  </div>
                  <div style={{ display: 'flex', gap: '15px', marginTop: '15px', borderTop: '1px solid #334155', paddingTop: '10px', justifyContent: 'flex-end' }}>
                    <button onClick={() => handleEditQuestion(q)} style={{ background: 'none', border: 'none', color: '#38bdf8', cursor: 'pointer', padding: 0 }}>Edit</button>
                    <button onClick={() => setQuestionsList(questionsList.filter(item => item.id !== q.id))} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: 0 }}>Delete</button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* MODULE 4: SCHEDULER & TIMING CONTROL ENGINE */}
      {currentTab === 'exams' && (
        <div style={{ color: '#fff' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h2 style={{ margin: 0, fontSize: '22px' }}>Examination Schedulers Panel</h2>
            <button onClick={() => { setShowExamForm(true); setEditingExam(null); }} style={{ padding: '10px 20px', background: '#ef4444', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>+ Prepare Window</button>
          </div>

          <input type="text" placeholder="🔍 Search operational testing matrices..." value={examSearch} onChange={(e) => setExamSearch(e.target.value)} style={{ width: '100%', padding: '12px', marginBottom: '20px', borderRadius: '6px', border: '1px solid #475569', background: '#0f172a', color: '#fff' }} />

          {showExamForm && (
            <form onSubmit={handleCreateOrUpdateExam} style={{ padding: '20px', background: '#1e293b', borderRadius: '8px', marginBottom: '25px', border: '1px solid #334155' }}>
              <h3 style={{ marginTop: 0 }}>{editingExam ? 'Modify Testing Threshold' : 'Open Institutional Testing Matrix Window'}</h3>
              
              <input required value={examForm.title} onChange={e => setExamForm({...examForm, title: e.target.value})} placeholder="Exam Title Header Context..." style={{ width: '100%', padding: '10px', marginBottom: '10px', background: '#0f172a', color: '#fff', border: '1px solid #334155' }} />
              
              <label style={{ display: 'block', marginBottom: '5px', fontSize: '13px' }}>Target Curriculum Container</label>
              <select value={examForm.courseId} onChange={e => setExamForm({...examForm, courseId: e.target.value})} style={{ width: '100%', padding: '10px', marginBottom: '10px', background: '#0f172a', color: '#fff', border: '1px solid #334155' }}>
                {coursesList.map(c => <option key={c.id} value={c.id}>{c.code} - {c.title}</option>)}
              </select>

              <label style={{ display: 'block', marginBottom: '5px', fontSize: '13px' }}>Duration Metric Allocation (Minutes)</label>
              <input type="number" required value={examForm.durationMinutes} onChange={e => setExamForm({...examForm, durationMinutes: Number(e.target.value)})} style={{ width: '100%', padding: '10px', marginBottom: '10px', background: '#0f172a', color: '#fff', border: '1px solid #334155' }} />

              <label style={{ display: 'block', marginBottom: '5px', fontSize: '13px' }}>Window Operational Commencement Timestamp</label>
              <input type="datetime-local" required value={examForm.startTime} onChange={e => setExamForm({...examForm, startTime: e.target.value})} style={{ width: '100%', padding: '10px', marginBottom: '15px', background: '#0f172a', color: '#fff', border: '1px solid #334155' }} />

              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="submit" style={{ padding: '10px 20px', background: '#ef4444', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Schedule</button>
                <button type="button" onClick={() => setShowExamForm(false)} style={{ padding: '10px 20px', background: '#475569', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Cancel</button>
              </div>
            </form>
          )}

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #334155', textAlign: 'left', color: '#ef4444' }}>
                  <th style={{ padding: '12px' }}>Event Target Details</th>
                  <th style={{ padding: '12px' }}>Time Allocation Threshold</th>
                  <th style={{ padding: '12px' }}>Commencement Window</th>
                  <th style={{ padding: '12px' }}>State Status</th>
                  <th style={{ padding: '12px' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredExams.map(ex => {
                  const targetC = coursesList.find(c => c.id === ex.courseId);
                  return (
                    <tr key={ex.id} style={{ borderBottom: '1px solid #1e293b' }}>
                      <td style={{ padding: '12px' }}><strong style={{ color: '#fff' }}>{ex.title}</strong><span style={{ display: 'block', fontSize: '12px', color: '#94a3b8' }}>Course: {targetC?.code}</span></td>
                      <td style={{ padding: '12px' }}>⏱️ {ex.durationMinutes} Mins</td>
                      <td style={{ padding: '12px', fontFamily: 'monospace' }}>{ex.startTime.replace('T', ' ')}</td>
                      <td style={{ padding: '12px' }}><span style={{ color: ex.isActive ? '#4ade80' : '#64748b', fontSize: '13px' }}>● {ex.isActive ? 'Active Pipeline' : 'Spun Down'}</span></td>
                      <td style={{ padding: '12px' }}>
                        <button onClick={() => handleEditExam(ex)} style={{ background: 'none', border: 'none', color: '#38bdf8', cursor: 'pointer', marginRight: '10px' }}>Edit</button>
                        <button onClick={() => setExamsList(examsList.map(item => item.id === ex.id ? {...item, isActive: !item.isActive} : item))} style={{ background: 'none', border: 'none', color: '#f59e0b', cursor: 'pointer' }}>Toggle</button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODULE 5: PERFORMANCE AUDIT LEDGER */}
      {currentTab === 'results' && (
        <div style={{ color: '#fff' }}>
          <div style={{ marginBottom: '20px' }}>
            <h2 style={{ margin: 0, fontSize: '22px' }}>Performance Audit Transcript Ledger</h2>
            <p style={{ color: '#94a3b8', fontSize: '13px', margin: '4px 0 0 0' }}>Cross-examination audit tracking framework for administrative review.</p>
          </div>

          <input type="text" placeholder="🔍 Search ledger rows by parameters (Name, Matriculation ID, Course Code)..." value={resultSearch} onChange={(e) => setResultSearch(e.target.value)} style={{ width: '100%', padding: '12px', marginBottom: '20px', borderRadius: '6px', border: '1px solid #475569', background: '#0f172a', color: '#fff' }} />

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #334155', textAlign: 'left', color: '#f59e0b' }}>
                  <th style={{ padding: '12px' }}>Student Profile Context</th>
                  <th style={{ padding: '12px' }}>Target Course</th>
                  <th style={{ padding: '12px' }}>Score Matrix Accumulated</th>
                  <th style={{ padding: '12px' }}>Calculated Scale</th>
                  <th style={{ padding: '12px' }}>Letter Grade</th>
                </tr>
              </thead>
              <tbody>
                {filteredResults.map(res => (
                  <tr key={res.id} style={{ borderBottom: '1px solid #1e293b', color: '#cbd5e1' }}>
                    <td style={{ padding: '12px' }}><strong style={{ color: '#fff' }}>{res.studentName}</strong><span style={{ display: 'block', fontSize: '12px', color: '#94a3b8', fontFamily: 'monospace' }}>{res.matricNumber}</span></td>
                    <td style={{ padding: '12px', fontWeight: 'bold' }}>📚 {res.courseCode}</td>
                    <td style={{ padding: '12px' }}>{res.score} / {res.maxMarks}</td>
                    <td style={{ padding: '12px', color: '#38bdf8', fontWeight: 'bold' }}>{res.percentage}%</td>
                    <td style={{ padding: '12px' }}><span style={{ backgroundColor: res.grade === 'F' ? '#7f1d1d' : '#064e3b', color: res.grade === 'F' ? '#f87171' : '#4ade80', padding: '4px 10px', borderRadius: '4px', fontFamily: 'monospace', fontWeight: 'bold' }}>{res.grade}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </PortalLayout>
  );
}