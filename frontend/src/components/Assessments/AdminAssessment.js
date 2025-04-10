import React, { useState, useEffect } from "react";
import axiosInstance from "../../utils/axiosInstance";

function AdminAssessment() {
  const [assessments, setAssessments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedAssessment, setSelectedAssessment] = useState(null);
  const [questions, setQuestions] = useState([]);

  useEffect(() => {
    axiosInstance
      .get("/api/assessments/super-admin-assessment-history/")
      .then((response) => {
        setAssessments(response.data);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Error fetching assessment history:", error);
        setError("Failed to load assessment history.");
        setLoading(false);
      });
  }, []);

  const handleQuestionPaperClick = (questionPaperId) => {
    setSelectedAssessment(questionPaperId);

    axiosInstance
      .get(`/api/assessments/questions/by-question-paper/${questionPaperId}/`)
      .then((response) => {
        setQuestions(response.data);
      })
      .catch((error) => {
        console.error("Error fetching questions:", error);
      });
  };

  const renderQuestionPaper = () => {
    if (!selectedAssessment) return null;

    return (
      <div className="mt-4">
        <button className="btn btn-secondary mb-3" onClick={() => setSelectedAssessment(null)}>
          ⬅ Back to Assessment List
        </button>

        <div className="card p-4">
          <h3>Question Paper (ID: {selectedAssessment})</h3>
          {questions.length > 0 ? (
            questions.map((question, index) => (
              <div key={question.id} className="mb-4 border p-3 rounded">
                <p><strong>{index + 1}. {question.content}</strong></p>
                <ul>
                  {question.options?.map((option) => (
                    <li key={option.id}>{option.text}</li>
                  ))}
                </ul>
              </div>
            ))
          ) : (
            <p>No questions found for this paper.</p>
          )}
        </div>
      </div>
    );
  };

  if (loading) return <p>Loading assessment history...</p>;
  if (error) return <p className="alert alert-danger">{error}</p>;

  return (
    <div className="container mt-4">
      {!selectedAssessment ? (
        <>
          <h2 className="mb-4">Assessment History (Companies → Colleges)</h2>
          <div className="table-responsive">
            <table className="table table-bordered">
              <thead className="table-dark">
                <tr>
                  <th>Question Paper ID</th>
                  <th>Title</th>
                  <th>Subject</th>
                  <th>Company</th>
                  <th>Assigned Colleges</th>
                  <th>Courses</th>
                  <th>Created On</th>
                  <th>Duration</th>
                </tr>
              </thead>
              <tbody>
                {assessments.length > 0 ? (
                  assessments.map((assessment) => (
                    <tr key={assessment.id}>
                      <td>
                        {assessment.question_paper_id ? (
                          <button
                            className="btn btn-link p-0"
                            style={{ cursor: "pointer", color: "blue" }}
                            onClick={() => handleQuestionPaperClick(assessment.question_paper_id)}
                          >
                            {assessment.question_paper_id}
                          </button>
                        ) : (
                          "-"
                        )}
                      </td>
                      <td>{assessment.title}</td>
                      <td>{assessment.subject}</td>
                      <td>{assessment.company?.company || "—"}</td>
                      <td>
                      <td>{assessment.assigned_to?.join(", ") || "—"}</td>
                      </td>
                      <td>{assessment.courses?.join(", ") || "—"}</td>
                      <td>{new Date(assessment.created_at).toLocaleDateString()}</td>
                      <td>{assessment.duration}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="8" className="text-center">
                      No assessment history found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        renderQuestionPaper()
      )}
    </div>
  );
}

export default AdminAssessment;

