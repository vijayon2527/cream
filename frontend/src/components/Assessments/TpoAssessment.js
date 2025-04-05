import React, { useState, useEffect } from "react";
import axiosInstance from "../../utils/axiosInstance";

function TpoAssessment() {
  const [assessments, setAssessments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedAssessment, setSelectedAssessment] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    axiosInstance
      .get("/api/assessments/college-user-assessments/", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
        },
      })
      .then((response) => {
        setAssessments(response.data);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Error fetching assessments:", error);
        setError("Failed to load assessments.");
        setLoading(false);
      });
  }, []);

  const handleQuestionPaperClick = (questionPaperId) => {
    setSelectedAssessment(questionPaperId);
    setSubmitted(false);
    setAnswers({});

    axiosInstance
      .get(`/api/assessments/questions/by-question-paper/${questionPaperId}/`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
        },
      })
      .then((response) => {
        setQuestions(response.data);
      })
      .catch((error) => {
        console.error("Error fetching questions:", error);
      });
  };

  const handleOptionChange = (questionId, selectedOption) => {
    setAnswers({ ...answers, [questionId]: selectedOption });
  };

  const handleSubmit = () => {
    const submissionData = {
      assessment_id: selectedAssessment,
      answers: answers,
    };

    axiosInstance
      .post("/api/assessments/submit/", submissionData, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
        },
      })
      .then(() => {
        alert("Exam submitted successfully!");
        setSubmitted(true);
      })
      .catch((error) => {
        console.error("Error submitting exam:", error);
      });
  };

  const renderQuestionPaper = () => {
    if (!selectedAssessment) return null;

    return (
      <div className="mt-4">
        <button className="btn btn-secondary mb-4" onClick={() => setSelectedAssessment(null)}>
          ⬅ Back to Assessments
        </button>

        <div className="card p-3">
          <h3 className="mb-3">Question Paper (ID: {selectedAssessment})</h3>

          {submitted ? (
            <p className="alert alert-success">Exam submitted successfully!</p>
          ) : (
            <form>
              {questions.map((question, index) => (
                <div key={question.id} className="mb-4 p-3 border rounded">
                  <p className="fw-bold">
                    {index + 1}. {question.content}
                  </p>
                  {question.options?.map((option) => (
                    <div key={option.id} className="form-check">
                      <input
                        type="radio"
                        id={`question-${question.id}-option-${option.id}`}
                        name={`question-${question.id}`}
                        value={option.id}
                        checked={answers[question.id] === option.id}
                        onChange={() => handleOptionChange(question.id, option.id)}
                        className="form-check-input"
                      />
                      <label htmlFor={`question-${question.id}-option-${option.id}`} className="form-check-label">
                        {option.text}
                      </label>
                    </div>
                  ))}
                </div>
              ))}
              {/* <button type="button" className="btn btn-primary mt-3" onClick={handleSubmit}>
                Submit Exam
              </button> */}
            </form>
          )}
        </div>
      </div>
    );
  };

  if (loading) return <p>Loading assessments...</p>;
  if (error) return <p className="alert alert-danger">{error}</p>;

  return (
    <div className="container mt-4">
      {!selectedAssessment ? (
        <>
          <h2 className="mb-4">Assigned Assessments</h2>
          <div className="table-responsive">
            <table className="table table-bordered">
              <thead className="table-dark">
                <tr>
                  <th>Question Paper ID</th>
                  <th>Title</th>
                  <th>Subject</th>
                  <th>Created At</th>
                  <th>Duration</th>
                </tr>
              </thead>
              <tbody>
                {assessments.length > 0 ? (
                  assessments.map((assessment) => (
                    <tr key={assessment.id}>
                      <td>
                        {assessment.question_paper_id && (
                          <button
                            className="btn btn-link p-0"
                            style={{ cursor: "pointer", color: "blue" }}
                            onClick={() => handleQuestionPaperClick(assessment.question_paper_id)}
                          >
                            {assessment.question_paper_id}
                          </button>
                        )}
                      </td>
                      <td>{assessment.title}</td>
                      <td>{assessment.subject}</td>
                      <td>{new Date(assessment.created_at).toLocaleDateString()}</td>
                      <td>{assessment.duration} minutes</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="text-center">
                      No assessments assigned to your college.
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

export default TpoAssessment;
