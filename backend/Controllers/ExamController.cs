using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using backend.Data;
using backend.Models;
using backend.Services;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace backend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ExamController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly IGradingService _gradingService;

        public ExamController(ApplicationDbContext context, IGradingService gradingService)
        {
            _context = context;
            _gradingService = gradingService;
        }

        [HttpGet("dashboard-stats")]
        public async Task<IActionResult> GetStats()
        {
            var coursesCount = await _context.Courses.CountAsync();
            var questionsCount = await _context.Questions.CountAsync();
            var studentsCount = await _context.Results.Select(r => r.StudentId).Distinct().CountAsync();
            var examsCount = await _context.Exams.CountAsync();

            return Ok(new {
                courses = coursesCount,
                questions = questionsCount,
                students = studentsCount,
                exams = examsCount
            });
        }

        [HttpPost("submit")]
        public async Task<IActionResult> SubmitExam([FromQuery] int examId, [FromBody] Dictionary<int, string> answers)
        {
            try
            {
                string studentId = "NOU254200465"; 
                var outcome = await _gradingService.GradeSubmissionAsync(studentId, examId, answers);
                return Ok(outcome);
            }
            catch (System.ArgumentException ex)
            {
                return NotFound(ex.Message);
            }
        }
    }
}