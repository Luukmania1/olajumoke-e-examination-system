using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

[ApiController]
[Route("api/[controller]")]
public class ExamController : ControllerBase
{
    private readonly ApplicationDbContext _db;

    public ExamController(ApplicationDbContext db)
    {
        _db = db;
    }

    // 3 & 4. Validate Student Matriculation Number against Admin Database
    [HttpPost("login/student")]
    public async Task<IActionResult> StudentLogin([FromBody] StudentLoginDto dto)
    {
        var student = await _db.Students.FirstOrDefaultAsync(s => s.MatricNumber == dto.MatricNumber);
        if (student == null)
        {
            return BadRequest(new { message = "Invalid Matriculation Number. Contact Admin for registration." });
        }

        return Ok(new { 
            student.Id, 
            student.FullName, 
            student.MatricNumber, 
            student.Department 
        });
    }

    // 2 & 5. Fetch Questions for Student Exam (Hides the Correct Answer field)
    [HttpGet("questions/{courseId}")]
    public async Task<IActionResult> GetStudentQuestions(int courseId)
    {
        var questions = await _db.Questions
            .Where(q => q.CourseId == courseId)
            .Select(q => new {
                q.Id,
                q.QuestionText,
                q.OptionA,
                q.OptionB,
                q.OptionC,
                q.OptionD
                // Note: CorrectAnswer is deliberately excluded here so students cannot inspect it
            })
            .ToListAsync();

        return Ok(questions);
    }

    // 5. Admin: Create Question with Options A, B, C, D & Correct Answer Key
    [HttpPost("admin/questions")]
    public async Task<IActionResult> CreateQuestion([FromBody] QuestionDto dto)
    {
        var question = new Question
        {
            CourseId = dto.CourseId,
            QuestionText = dto.QuestionText,
            OptionA = dto.OptionA,
            OptionB = dto.OptionB,
            OptionC = dto.OptionC,
            OptionD = dto.OptionD,
            CorrectAnswer = dto.CorrectAnswer.ToUpper() // 'A', 'B', 'C', or 'D'
        };

        _db.Questions.Add(question);
        await _db.SaveChangesAsync();
        return Ok(new { message = "Question set successfully." });
    }

    // 3. Admin: Register Student
    [HttpPost("admin/students")]
    public async Task<IActionResult> RegisterStudent([FromBody] Student student)
    {
        var exists = await _db.Students.AnyAsync(s => s.MatricNumber == student.MatricNumber);
        if (exists) return BadRequest(new { message = "Matriculation Number already registered." });

        _db.Students.Add(student);
        await _db.SaveChangesAsync();
        return Ok(student);
    }

    // 7. Admin: Add & Delete Courses
    [HttpPost("admin/courses")]
    public async Task<IActionResult> AddCourse([FromBody] Course course)
    {
        _db.Courses.Add(course);
        await _db.SaveChangesAsync();
        return Ok(course);
    }

    [HttpDelete("admin/courses/{id}")]
    public async Task<IActionResult> DeleteCourse(int id)
    {
        var course = await _db.Courses.FindAsync(id);
        if (course == null) return NotFound();

        _db.Courses.Remove(course);
        await _db.SaveChangesAsync();
        return Ok(new { message = "Course deleted successfully." });
    }

    // 6. Admin: Edit Student Grades
    [HttpPut("admin/grades/{resultId}")]
    public async Task<IActionResult> UpdateGrade(int resultId, [FromBody] GradeUpdateDto dto)
    {
        var result = await _db.ExamResults.FindAsync(resultId);
        if (result == null) return NotFound();

        result.Score = dto.NewScore;
        result.Grade = dto.NewGrade;
        await _db.SaveChangesAsync();
        return Ok(new { message = "Grade updated successfully." });
    }
}