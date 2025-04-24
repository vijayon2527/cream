import React, { useEffect, useState } from 'react';
import axiosInstance from '../../utils/axiosInstance';

const RecruiterAssessmentResults = () => {
  const [assessments, setAssessments] = useState([]);
  const [selectedAssessment, setSelectedAssessment] = useState(null);
  const [selectedAssessmentTitle, setSelectedAssessmentTitle] = useState('');
  const [results, setResults] = useState([]);
  const [loadingResults, setLoadingResults] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    axiosInstance
      .get('/api/students/recruiter-assessment-results/')
      .then(response => setAssessments(response.data))
      .catch(error => console.error('Error fetching assessments:', error));
  }, []);

  const handleAssessmentClick = (assessmentId, title) => {
    setSelectedAssessment(assessmentId);
    setSelectedAssessmentTitle(title);
    setLoadingResults(true);
    setResults([]);
    setSearchTerm('');

    axiosInstance
      .get(`/api/students/recruiter-assessment-results/assessment/${assessmentId}/`)
      .then(response => {
        setResults(response.data);
        setLoadingResults(false);
      })
      .catch(error => {
        console.error('Error fetching results:', error);
        setLoadingResults(false);
      });
  };
  console.log(results);
  

  const handleBack = () => {
    setSelectedAssessment(null);
    setSelectedAssessmentTitle('');
    setResults([]);
  };

  const filteredResults = results.filter((result) => {
    const combined = `${result.student_name} ${result.student_email} ${result.college} ${result.course} ${result.score}`.toLowerCase();
    return combined.includes(searchTerm.toLowerCase());
  });

  return (
    <div className="p-6 max-w-6xl mx-auto">
      {!selectedAssessment ? (
        <>
          <h2 className="text-2xl font-bold mb-6 text-gray-800">Recruiter Assessments Results</h2>
          <table className="w-full border border-gray-300 shadow-sm rounded-lg overflow-hidden">
            <thead className="bg-gray-100">
              <tr>
                <th className="border px-4 py-2 text-left">Assessment</th>
                <th className="border px-4 py-2 text-left">Colleges</th>
                <th className="border px-4 py-2 text-left">Courses</th>
              </tr>
            </thead>
            <tbody>
              {assessments.map((assessment) => (
                <tr key={assessment.id} className="hover:bg-gray-50 transition-all">
                  <td className="border px-4 py-2">
                    <a
                      href="#"
                      className="text-blue-600 hover:underline"
                      onClick={(e) => {
                        e.preventDefault();
                        handleAssessmentClick(assessment.id, assessment.title);
                      }}
                    >
                      {assessment.title}
                    </a>
                  </td>
                  <td className="border px-4 py-2">{assessment.colleges.join(', ')}</td>
                  <td className="border px-4 py-2">{assessment.courses.join(', ')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      ) : (
        <>
          {/* Back Link */}
          <div className="mb-2">
            <button className="btn btn-secondary mb-4" onClick={() => setSelectedAssessment(null)}>
                      ⬅ Back to Assessments
                    </button>
          </div>

          {/* Header and Search */}
          <div className="flex flex-col md:flex-row md:justify-between md:items-center mb-4 gap-3">
            <h3 className="text-xl font-semibold text-gray-800">
              Students Who Attempted: <span className="text-blue-700">{selectedAssessmentTitle}</span>
            </h3>

            <input
              type="text"
              placeholder="Search by student, email, college, course, or score"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="border px-3 py-2 rounded shadow-sm focus:ring-2 focus:ring-blue-200 w-full md:w-96"
            />
          </div>

          {/* Results Table */}
          {loadingResults ? (
            <p>Loading results...</p>
          ) : results.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full border border-gray-300 shadow-sm rounded">
                <thead className="bg-gray-100">
                  <tr>
                  <th className="border px-4 py-2 text-left">Reg. No</th>
                    <th className="border px-4 py-2 text-left">Student</th>
                    <th className="border px-4 py-2 text-left">Email</th>
                    <th className="border px-4 py-2 text-left">College</th>
                    <th className="border px-4 py-2 text-left">Course</th>
                    <th className="border px-4 py-2 text-left">Score</th>
                    <th className="border px-4 py-2 text-left">Percentage</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredResults.map((result, index) => (
                    <tr key={index} className="hover:bg-gray-50">
                      <td className="border px-4 py-2">{result.regnumber}</td>
                        <td className="border px-4 py-2">{result.student_name}</td>
                      <td className="border px-4 py-2">{result.student_email}</td>
                      <td className="border px-4 py-2">{result.college}</td>
                      <td className="border px-4 py-2">{result.course}</td>
                      <td className="border px-4 py-2">{result.score}</td>
                      <td className="border px-4 py-2">{result.percentage}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p>No students have attempted this assessment.</p>
          )}
        </>
      )}
    </div>
  );
};

export default RecruiterAssessmentResults;
