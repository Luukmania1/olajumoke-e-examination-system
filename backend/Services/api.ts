// Centralized API configuration connection interface
const BASE_URL = 'http://localhost:5173/proxy/api'; // Standard Codespaces port proxy prefix

export async function submitExamResponse(examId: number, selectedAnswers: Record<number, string>) {
  try {
    const response = await fetch(`${BASE_URL}/exam/submit?examId=${examId}`, {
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