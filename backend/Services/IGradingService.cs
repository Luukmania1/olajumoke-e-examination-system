using System.Collections.Generic;
using System.Threading.Tasks;
using backend.Models;

namespace backend.Services
{
    public interface IGradingService 
    {
        Task<ExamResultDto> GradeSubmissionAsync(string studentId, int examId, Dictionary<int, string> studentAnswers);
    }
}