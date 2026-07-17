using System;
using System.Collections.Generic;

namespace backend.Models
{
    // 1. Course Table Structure
    public class Course
    {
        public int Id { get; set; }
        public string Code { get; set; }
        public string Title { get; set; }
        public string Description { get; set; }
    }

    // 2. Question Bank Structure
    public class Question
    {
        public int Id { get; set; }
        public string Text { get; set; }
        public int QuestionType { get; set; } // 0=MCQ, 1=True/False
        public string Options { get; set; } // JSON array string
        public string CorrectAnswer { get; set; }
        public int Marks { get; set; }
        public int CourseId { get; set; }
    }

    // 3. Active Exam Model Structure
    public class Exam
    {
        public int Id { get; set; }
        public string Title { get; set; }
        public int CourseId { get; set; }
        public DateTime StartTime { get; set; }
        public DateTime EndTime { get; set; }
        public int DurationMinutes { get; set; }
        public bool IsActive { get; set; }
    }

    // 4. Result Logging Table
    public class Result
    {
        public int Id { get; set; }
        public string StudentId { get; set; }
        public int ExamId { get; set; }
        public int Score { get; set; }
        public double Percentage { get; set; }
        public string Grade { get; set; }
        public DateTime DateSubmitted { get; set; }
    }

    // 5. Data Transfer Objects (DTOs) for Grading Responses
    public class ExamResultDto
    {
        public string ExamTitle { get; set; }
        public int Score { get; set; }
        public int MaxMarks { get; set; }
        public double Percentage { get; set; }
        public string Grade { get; set; }
        public List<QuestionFeedbackDto> QuestionBreakdown { get; set; }
    }

    public class QuestionFeedbackDto
    {
        public string QuestionText { get; set; }
        public string StudentAnswer { get; set; }
        public string CorrectAnswer { get; set; }
        public int MarksAwarded { get; set; }
        public int MaxMarks { get; set; }
    }
}