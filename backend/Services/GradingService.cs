using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using backend.Data;
using backend.Models;

namespace backend.Services
{
    public class GradingService : IGradingService
    {
        private readonly ApplicationDbContext _context;

        public GradingService(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<ExamResultDto> GradeSubmissionAsync(string studentId, int examId, Dictionary<int, string> studentAnswers)
        {
            var exam = await _context.Exams.FirstOrDefaultAsync(e => e.Id == examId);
            if (exam == null) 
                throw new ArgumentException("Specified examination record was not found.");

            var questions = await _context.Questions.Where(q => q.CourseId == exam.CourseId).ToListAsync();

            int totalScore = 0;
            int totalPossibleMarks = 0;
            var breakdown = new List<QuestionFeedbackDto>();

            foreach (var question in questions)
            {
                totalPossibleMarks += question.Marks;
                studentAnswers.TryGetValue(question.Id, out string studentSelection);

                bool isCorrect = false;
                if (!string.IsNullOrEmpty(studentSelection) && 
                    string.Equals(studentSelection.Trim(), question.CorrectAnswer.Trim(), StringComparison.OrdinalIgnoreCase))
                {
                    totalScore += question.Marks;
                    isCorrect = true;
                }

                breakdown.Add(new QuestionFeedbackDto
                {
                    QuestionText = question.Text,
                    StudentAnswer = studentSelection ?? "Unanswered",
                    CorrectAnswer = question.CorrectAnswer,
                    MarksAwarded = isCorrect ? question.Marks : 0,
                    MaxMarks = question.Marks
                });
            }

            double percentage = totalPossibleMarks > 0 ? ((double)totalScore / totalPossibleMarks) * 100 : 0;
            string grade = CalculateGrade(percentage);

            var resultRecord = new Result
            {
                StudentId = studentId,
                ExamId = examId,
                Score = totalScore,
                Percentage = percentage,
                Grade = grade,
                DateSubmitted = DateTime.UtcNow
            };

            _context.Results.Add(resultRecord);
            await _context.SaveChangesAsync();

            return new ExamResultDto
            {
                ExamTitle = exam.Title,
                Score = totalScore,
                MaxMarks = totalPossibleMarks,
                Percentage = percentage,
                Grade = grade,
                QuestionBreakdown = breakdown
            };
        }

        private string CalculateGrade(double percentage)
        {
            if (percentage >= 90) return "A+";
            if (percentage >= 80) return "A";
            if (percentage >= 70) return "B+";
            if (percentage >= 60) return "B";
            if (percentage >= 50) return "C";
            return "F";
        }
    }
}