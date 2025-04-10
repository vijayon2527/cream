
import React, { useState, useEffect } from "react";
import axiosInstance from "../../utils/axiosInstance";
import { toast } from "react-toastify";

function TpoAssessment() {
  const [assessments, setAssessments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedAssessment, setSelectedAssessment] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);

  // Modal state
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [assessmentToConfirm, setAssessmentToConfirm] = useState(null);

  const notify = (message) => toast(message);

  useEffect(() => {
    fetchAssessments();
  }, []);

  const fetchAssessments = () => {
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
  };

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

  // Show modal
  const handleConfirmClick = (id) => {
    setAssessmentToConfirm(id);
    setShowConfirmModal(true);
  };

  // Final confirm from modal
  const confirmAssessment = async () => {
    try {
      await axiosInstance.patch(
        `/api/assessments/assessments/${assessmentToConfirm}/confirm/`,
        {},
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
          },
        }
      );
      toast.success("Assessment confirmed successfully!");
      setShowConfirmModal(false);
      setAssessmentToConfirm(null);
      fetchAssessments();
    } catch (error) {
      console.error(error);
      toast.error("Failed to confirm assessment.");
    }
  };

  const renderQuestionPaper = () => {
    if (!selectedAssessment) return null;

    return (
      <div className="mt-4">
        <button
          className="btn btn-secondary mb-4"
          onClick={() => setSelectedAssessment(null)}
        >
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
                        onChange={() =>
                          handleOptionChange(question.id, option.id)
                        }
                        className="form-check-input"
                      />
                      <label
                        htmlFor={`question-${question.id}-option-${option.id}`}
                        className="form-check-label"
                      >
                        {option.text}
                      </label>
                    </div>
                  ))}
                </div>
              ))}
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
                  <th>Courses</th>
                  <th>Confirmation</th>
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
                            onClick={() =>
                              handleQuestionPaperClick(
                                assessment.question_paper_id
                              )
                            }
                          >
                            {assessment.question_paper_id}
                          </button>
                        )}
                      </td>
                      <td>{assessment.title}</td>
                      <td>{assessment.subject}</td>
                      <td>
                        {new Date(assessment.created_at).toLocaleDateString()}
                      </td>
                      <td>{assessment.duration} minutes</td>
                      <td>{assessment.courses?.join(", ") || "—"}</td>
                      <td>
                        {assessment.is_confirmed ? (
                          <span className="badge bg-success">
                            Confirmed{" "}
                            {assessment.confirmed_by?.email &&
                              `by ${assessment.confirmed_by.email}`}
                          </span>
                        ) : (
                          <button
                            className="btn btn-sm btn-primary"
                            onClick={() => handleConfirmClick(assessment.id)}
                          >
                            Confirm
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className="text-center">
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

      {/* ✅ Confirm Modal */}
      {showConfirmModal && (
        <div
          className="modal d-block"
          tabIndex="-1"
          role="dialog"
          style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
        >
          <div className="modal-dialog" role="document">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Confirm Assessment</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowConfirmModal(false)}
                ></button>
              </div>
              <div className="modal-body">
                <p>Are you sure you want to confirm this assessment?</p>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowConfirmModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={confirmAssessment}
                >
                  Confirm
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default TpoAssessment;
