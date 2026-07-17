const BASE_URL = 'http://localhost:5173/proxy/api';

export async function submitExamResponse(examId: number, selectedAnswers: Record<number, string>) {
  try {
    const response = await fetch(`${BASE_URL}/Exam/submit?examId=${examId}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(selectedAnswers),
    });

    if (!response.ok) {
      throw new Error('Server returned an error during grading evaluation process.');
    }

    return await response.json();
  } catch (error) {
    console.error('Network translation error encountered:', error);
    throw error;
  }
}