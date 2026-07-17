import React, { useState, useEffect } from 'react';

interface Question {
  id: number;
  text: string;
  options: string[];
  marks: number;
}

interface ExamInterfaceProps {
  examId: number;
  durationMinutes: number;
  questions: Question[];
  onExamComplete: (scoreData: { score: number; maxMarks: number; percentage: number; grade: string }) => void;
}

export default function ExamInterfaceView({ examId, durationMinutes, questions, onExamComplete }: ExamInterfaceProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [timeLeft, setTimeLeft] = useState(durationMinutes * 60);
  const [violations, setViolations] = useState(0);

  useEffect(() => {
    if (timeLeft <= 0) {
      handleAutoSubmit(true);
      return;
    }
    const timer = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
    return () => clearInterval(timer);
  }, [timeLeft]);

  useEffect(() => {
    document.documentElement.requestFullscreen().catch(() => {});

    const handleVisibilityChange = () => {
      if (document.hidden) {
        setViolations(prev => {
          const updated = prev + 1;
          if (updated >= 3) {
            alert("Examination automatically submitted due to security infractions.");
            handleAutoSubmit(true);
          } else {
            alert(`Security Warning! Do not leave this tab. Violation index: ${updated}/3`);
          }
          return updated;
        });
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [answers]);

  const handleAutoSubmit = (isSystemForced = false) => {
    // Only show the manual submission prompt if it wasn't triggered by a security lock/timeout
    if (!isSystemForced) {
      alert("Submission complete! Sent data to grading service ledger.");
    }

    let totalScore = 0;
    let maxMarks = 0;

    const answerKey: Record<number, string> = {
      1: "Merge Sort",
      2: "O(log n)"
    };

    questions.forEach(q => {
      maxMarks += q.marks;
      if (answers[q.id] === answerKey[q.id]) {
        totalScore += q.marks;
      }
    });

    const percentage = maxMarks > 0 ? Math.round((totalScore / maxMarks) * 100) : 0;
    let grade = 'F';
    if (percentage >= 70) grade = 'A';
    else if (percentage >= 60) grade = 'B';
    else if (percentage >= 50) grade = 'C';
    else if (percentage >= 45) grade = 'D';

    // This triggers the routing shift in App.tsx
    onExamComplete({
      score: totalScore,
      maxMarks,
      percentage,
      grade
    });
  };

  const currentQuestion = questions[currentIndex];

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#0f172a', color: '#f8fafc', fontFamily: 'sans-serif', display: 'flex', flexDirection: 'column', userSelect: 'none' }}>
      <header style={{ backgroundColor: '#1e293b', borderBottom: '1px solid #334155', padding: '15px 40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '20px', fontWeight: 'bold', color: '#fff' }}>Electronic Examination System Portal</h2>
          <p style={{ margin: '5px 0 0 0', fontSize: '13px', color: '#94a3b8' }}>
            Security Infractions: <strong style={{ color: violations > 0 ? '#f87171' : '#4ade80' }}>{violations} / 3 Warnings</strong>
          </p>
        </div>
        <div style={{ padding: '10px 20px', backgroundColor: '#020617', border: '1px solid #334155', borderRadius: '8px', color: '#34d399', fontFamily: 'monospace', fontSize: '22px', fontWeight: 'bold' }}>
          ⏱️ {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}
        </div>
      </header>

      <main style={{ flex: 1, display: 'flex', justifyContent: 'center', padding: '40px 20px' }}>
        <div style={{ width: '100%', maxWidth: '800px', backgroundColor: '#1e293b', padding: '40px', borderRadius: '16px', border: '1px solid #334155', height: 'fit-content' }}>
          <span style={{ fontSize: '13px', fontWeight: '600', color: '#38bdf8', fontFamily: 'monospace' }}>
            QUESTION {currentIndex + 1} OF {questions.length} ({currentQuestion?.marks} Marks)
          </span>
          <h1 style={{ fontSize: '24px', fontWeight: '500', marginTop: '15px', color: '#ffffff', lineHeight: '1.4' }}>
            {currentQuestion?.text}
          </h1>
          
          <div style={{ marginTop: '30px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {currentQuestion?.options.map((option, idx) => {
              const isSelected = answers[currentQuestion.id] === option;
              return (
                <button
                  key={idx}
                  onClick={() => setAnswers(prev => ({ ...prev, [currentQuestion.id]: option }))}
                  style={{
                    width: '100%', textAlign: 'left', padding: '16px 24px', borderRadius: '12px',
                    border: isSelected ? '2px solid #3b82f6' : '1px solid #475569',
                    backgroundColor: isSelected ? '#1e3a8a' : '#0f172a',
                    color: isSelected ? '#ffffff' : '#cbd5e1', fontSize: '16px', cursor: 'pointer'
                  }}
                >
                  <span style={{ marginRight: '15px', fontWeight: 'bold', color: '#38bdf8' }}>
                    {String.fromCharCode(65 + idx)}.
                  </span>
                  {option}
                </button>
              );
            })}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #334155', paddingTop: '24px', marginTop: '40px' }}>
            <button
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex(prev => prev - 1)}
              style={{ padding: '12px 24px', backgroundColor: '#475569', border: 'none', borderRadius: '8px', color: '#fff', fontSize: '16px', cursor: currentIndex === 0 ? 'not-allowed' : 'pointer', opacity: currentIndex === 0 ? 0.4 : 1 }}
            >
              ⬅️ Previous
            </button>
            
            {currentIndex < questions.length - 1 ? (
              <button
                onClick={() => setCurrentIndex(prev => prev + 1)}
                style={{ padding: '12px 28px', backgroundColor: '#2563eb', border: 'none', borderRadius: '8px', color: '#fff', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer' }}
              >
                Next ➡️
              </button>
            ) : (
              <button
                onClick={() => handleAutoSubmit(false)}
                style={{ padding: '12px 32px', backgroundColor: '#059669', border: 'none', borderRadius: '8px', color: '#fff', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer' }}
              >
                Submit Examination 🎓
              </button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}