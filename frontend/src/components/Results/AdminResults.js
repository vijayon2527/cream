import React, { useEffect, useState } from "react";
import axiosInstance from "../../utils/axiosInstance";
import { ChevronDown } from "lucide-react";

const AssessmentResults = () => {
  const [assessments, setAssessments] = useState([]);
  const [selectedAssessmentId, setSelectedAssessmentId] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  // Fetch list of assessments on mount
  useEffect(() => {
    axiosInstance
      .get("/api/students/college-assessment-results/")
      .then((res) => {
        const assessmentsData = res.data;
        setAssessments(assessmentsData);
  
        if (assessmentsData.length > 0) {
          const latestAssessment = assessmentsData[0]; // Assuming first one is the latest
          setSelectedAssessmentId(latestAssessment.id);
          fetchAssessmentResults(latestAssessment.id);
        }
      })
      .catch((err) => {
        console.error("Error fetching assessments", err);
      });
  }, []);
  

  const fetchAssessmentResults = (assessmentId) => {
    setLoading(true);
    axiosInstance
      .get(`/api/students/college-assessment-results/assessment/${assessmentId}/`)
      .then((res) => {
        setResults(Array.isArray(res.data) ? res.data : []);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching results", err);
        setResults([]);
        setLoading(false);
      });
  };
  console.log(results);
  

  const handleSelectChange = (e) => {
    const id = e.target.value;
    setSelectedAssessmentId(id);
    if (id) fetchAssessmentResults(id);
    else setResults([]);
  };

  return (
    <div className="container mx-auto p-4">
      <h2 className="text-2xl font-semibold mb-4">Assessment Results</h2>

    
<div className="mb-6 max-w-md">
  <label className="block mb-2 text-lg font-semibold text-gray-800">
    Select Assessment
  </label>
  <div className="relative">
    <select
      value={selectedAssessmentId}
      onChange={handleSelectChange}
      className="block w-full appearance-none rounded-lg border border-gray-300 bg-white px-4 py-3 pr-10 text-gray-700 shadow-sm transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
    >
      <option value="">-- Select Assessment --</option>
      {assessments.map((assessment) => (
        <option key={assessment.id} value={assessment.id}>
          {assessment.title}
        </option>
      ))}
    </select>
    <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-gray-400">
      <ChevronDown size={20} />
    </div>
  </div>
</div>


      {loading && <p>Loading results...</p>}

      {!loading && results.length > 0 && (
        <div className="overflow-x-auto">
          <table className="min-w-full border border-gray-300">
            <thead className="bg-gray-100">
              <tr>
                <th className="py-2 px-4 border">#</th>
                <th className="border px-4 py-2 text-left">Reg. No</th>
                <th className="py-2 px-4 border">Student Name</th>
                {/* <th className="py-2 px-4 border">Email</th> */}
                <th className="py-2 px-4 border">Company Name</th>
                <th className="py-2 px-4 border">College Name</th>
                <th className="py-2 px-4 border">Course</th>
                
                <th className="py-2 px-4 border">Score</th>
                <th className="py-2 px-4 border">Percentage</th>
              </tr>
            </thead>
            <tbody>
              {results.map((result, index) => (
                <tr key={index} className="text-center">
                  <td className="py-2 px-4 border">{index + 1}</td>
                  <td className="border px-4 py-2">{result.regnumber}</td>
                  <td className="py-2 px-4 border">{result.student_name}</td>
                  {/* <td className="py-2 px-4 border">{result.student_email}</td> */}
                  <td className="py-2 px-4 border">{result.company || "-"}</td>
                  <td className="py-2 px-4 border">{result.college || "-"}</td>
                  <td className="py-2 px-4 border">{result.course || "-"}</td>
                  <td className="py-2 px-4 border">{result.score}</td>
                  <td className="py-2 px-4 border">{result.percentage}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {!loading && selectedAssessmentId && results.length === 0 && (
        <p className="text-gray-500 mt-4">
          No results found for this assessment.
        </p>
      )}
    </div>
  );
};

export default AssessmentResults;
