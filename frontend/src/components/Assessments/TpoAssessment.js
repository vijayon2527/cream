import React, { useState, useEffect } from "react";
import axiosInstance from "../../utils/axiosInstance";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";
import { CSVLink } from "react-csv";
import { cilPrint, cilDescription } from "@coreui/icons";
import CIcon from "@coreui/icons-react";
import { toast } from "react-toastify";

function TpoAssessment() {
  const [assessments, setAssessments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedAssessment, setSelectedAssessment] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [search, setSearch] = useState("");
  const [scheduledDate, setScheduledDate] = useState("");
  const [scheduledTime, setScheduledTime] = useState("");
  const [assessmentMeta, setAssessmentMeta] = useState({});

  useEffect(() => {
    fetchAssessments();
  }, []);

  const fetchAssessments = () => {
    axiosInstance
      .get("/api/assessments/college-user-assessments/")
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
    const meta = assessments.find((a) => a.question_paper_id === questionPaperId);
    setAssessmentMeta(meta || {});
    setScheduledDate(meta?.assigned_date || "");
    setScheduledTime(meta?.assigned_time || "");
    setSelectedAssessment(questionPaperId);
    setSubmitted(false);
    setAnswers({});

    // Only fetch questions if assessment is confirmed
    if (meta?.is_confirmed) {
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
    } else {
      setQuestions([]);
    }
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
        toast.success("Exam submitted successfully!");
        setSubmitted(true);
      })
      .catch((error) => {
        console.error("Error submitting exam:", error);
      });
  };

  const handleConfirmFromQuestionPaper = async () => {
    if (!scheduledDate || !scheduledTime) {
      toast.warning("Please select both date and time before confirming.");
      return;
    }

    try {
      await axiosInstance.patch(
        `/api/assessments/assessments/${assessmentMeta.id}/confirm/`,
        {
          assigned_date: scheduledDate,
          assigned_time: scheduledTime,
        },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
          },
        }
      );
      toast.success("Assessment confirmed successfully!");
      fetchAssessments();
      setAssessmentMeta({ ...assessmentMeta, is_confirmed: true });
    } catch (error) {
      console.error(error);
      toast.error("Failed to confirm assessment.");
    }
  };

  const exportToExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(assessments);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Assessments");
    XLSX.writeFile(workbook, "assessments.xlsx");
  };

  const exportToPDF = () => {
    const doc = new jsPDF();
    const tableColumn = ["Question Paper ID", "Title", "Subject", "Created At", "Duration"];
    const tableRows = assessments.map((a) => [
      a.question_paper_id,
      a.title,
      a.subject,
      new Date(a.created_at).toLocaleDateString(),
      `${a.duration} minutes`,
    ]);
    autoTable(doc, { head: [tableColumn], body: tableRows });
    doc.save("assessments.pdf");
  };

  const handlePrint = () => {
    const printContent = document.getElementById("print-area").innerHTML;
    const win = window.open();
    win.document.write("<html><head><title>Print</title></head><body>");
    win.document.write(printContent);
    win.document.write("</body></html>");
    win.document.close();
    win.print();
  };

  const filteredAssessments = assessments.filter((a) =>
    a.title.toLowerCase().includes(search.toLowerCase())
  );

  const renderQuestionPaper = () => {
    if (!selectedAssessment) return null;

    return (
      <div className="mt-4">
        <button className="btn btn-secondary mb-4" onClick={() => setSelectedAssessment(null)}>
          ⬅ Back to Assessments
        </button>

        <div className="row text-center mb-4">
          <div className="col-md-4"><strong>College:</strong> {assessmentMeta.assigned_to || "—"}</div>
          <div className="col-md-4"><strong>Company:</strong> {assessmentMeta.company_detail?.company || "—"}</div>
          <div className="col-md-4"><strong>Courses:</strong> {assessmentMeta.courses?.join(", ") || "—"}</div>
        </div>

        <div className="card p-4 position-relative">
          <h3 className="mb-3">Question Paper (ID: {selectedAssessment})</h3>

          {assessmentMeta.is_confirmed ? (
            submitted ? (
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
            )
          ) : (
            <p className="alert alert-warning">
              This assessment has not been confirmed yet. Please confirm to view questions.
            </p>
          )}

          {/* Confirmation Section */}
          <div className="d-flex justify-content-end mt-4">
            <div className="d-flex gap-3 align-items-end flex-wrap">
              <div>
                <label className="form-label mb-1"><strong>Schedule Date</strong></label>
                <input
                  type="date"
                  value={scheduledDate}
                  onChange={(e) => setScheduledDate(e.target.value)}
                  className="form-control"
                  disabled={assessmentMeta.is_confirmed}
                />
              </div>
              <div>
                <label className="form-label mb-1"><strong>Schedule Time</strong></label>
                <input
                  type="time"
                  value={scheduledTime}
                  onChange={(e) => setScheduledTime(e.target.value)}
                  className="form-control"
                  disabled={assessmentMeta.is_confirmed}
                />
              </div>
              <div className="align-self-end">
                {!assessmentMeta.is_confirmed ? (
                  <button className="btn btn-primary" onClick={handleConfirmFromQuestionPaper}>
                    Confirm Assessment
                  </button>
                ) : (
                  <span className="badge bg-success p-2">Confirmed</span>
                )}
              </div>
            </div>
          </div>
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

          <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap">
            <div className="d-flex gap-2 mb-2 mb-md-0">
              <button className="btn btn-success" onClick={exportToExcel}>Excel</button>
              <CSVLink data={filteredAssessments} filename="assessments.csv" className="btn btn-info">CSV</CSVLink>
              <button className="btn btn-danger" onClick={exportToPDF}>
                <CIcon icon={cilDescription} className="me-1" /> PDF
              </button>
              <button className="btn btn-dark" onClick={handlePrint}>
                <CIcon icon={cilPrint} className="me-1" /> Print
              </button>
            </div>
            <input
              type="text"
              placeholder="Search..."
              className="form-control"
              style={{ maxWidth: "250px" }}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div id="print-area" className="table-responsive">
            <table className="table table-bordered">
              <thead className="table-dark">
                <tr>
                  <th>Question Paper ID</th>
                  <th>Title</th>
                  <th>Subject</th>
                  <th>Courses</th>
                  <th>Duration</th>
                  <th>Assigned Date</th>
                  <th>Assigned Time</th>
                  <th>Confirmation</th>
                </tr>
              </thead>
              <tbody>
                {filteredAssessments.map((assessment) => (
                  <tr key={assessment.id}>
                    <td>
                      <button
                        className="btn btn-link p-0"
                        style={{ color: "blue" }}
                        onClick={() => handleQuestionPaperClick(assessment.question_paper_id)}
                      >
                        {assessment.question_paper_id}
                      </button>
                    </td>
                    <td>{assessment.title}</td>
                    <td>{assessment.subject}</td>
                    <td>{assessment.courses?.join(", ")}</td>
                    <td>{assessment.duration} minutes</td>
                    <td>{assessment.assigned_date || "—"}</td>
                    <td>{assessment.assigned_time || "—"}</td>
                    <td>
                      {assessment.is_confirmed ? (
                        <span className="badge bg-success">Confirmed</span>
                      ) : (
                        <span className="badge bg-warning text-dark">Pending</span>
                      )}
                    </td>
                  </tr>
                ))}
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
