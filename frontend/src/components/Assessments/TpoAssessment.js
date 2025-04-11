// TpoAssessment.js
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
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [assessmentToConfirm, setAssessmentToConfirm] = useState(null);
  const [assessmentMeta, setAssessmentMeta] = useState({});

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
    const meta = assessments.find((a) => a.question_paper_id === questionPaperId);
    setAssessmentMeta(meta || {});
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
        toast.success("Exam submitted successfully!");
        setSubmitted(true);
      })
      .catch((error) => {
        console.error("Error submitting exam:", error);
      });
  };

  const handleConfirmClick = (id) => {
    setAssessmentToConfirm(id);
    setShowConfirmModal(true);
  };

  const confirmAssessment = async () => {
    if (!scheduledDate || !scheduledTime) {
      toast.warning("Please select both date and time before confirming.");
      return;
    }
  
    try {
      await axiosInstance.patch(
        `/api/assessments/assessments/${assessmentToConfirm}/confirm/`,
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
      setShowConfirmModal(false);
      setAssessmentToConfirm(null);
      setScheduledDate("");
      setScheduledTime("");
      fetchAssessments();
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
          <div className="col-md-4">
            <h5><strong>College:</strong> {assessmentMeta.assigned_to || "—"}</h5>
          </div>
          <div className="col-md-4">
            <h5><strong>Company:</strong> {assessmentMeta.company_detail?.company || "—"}</h5>
          </div>
          <div className="col-md-4">
            <h5><strong>Courses:</strong> {assessmentMeta.courses?.join(", ") || "—"}</h5>
          </div>
        </div>

        <div className="card p-4">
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

          {!assessmentMeta.is_confirmed && (
            <div className="d-flex justify-content-end mt-3">
              <button className="btn btn-primary" onClick={() => handleConfirmClick(assessmentMeta.id)}>
                Confirm
              </button>
            </div>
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
                  <th>Duration</th>
                  <th>Courses</th>
                  <th>Confirmation</th>
                  <th>AssignedDate</th>
                  <th>AssignedTime</th>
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
                    <td>{assessment.duration} minutes</td>
                    <td>{assessment.courses?.join(", ") || "—"}</td>
                    <td>{assessment.assigned_date || "—"}</td>
                    <td>{assessment.assigned_time|| "—"}</td>
                    <td>
                      {assessment.is_confirmed ? (
                        <span className="badge bg-success">
                          Confirmed {assessment.confirmed_by?.email && `by ${assessment.confirmed_by.email}`}
                        </span>
                      ) : (
                        <button className="btn btn-sm btn-outline-primary" onClick={() => handleConfirmClick(assessment.id)}>
                          Confirm
                        </button>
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

     {/* Confirmation Modal */}
{showConfirmModal && (
  <div className="modal show fade d-block" tabIndex="-1" style={{ backgroundColor: "rgba(0,0,0,0.5)" }}>
    <div className="modal-dialog modal-dialog-centered">
      <div className="modal-content">
        <div className="modal-header">
          <h5 className="modal-title">Confirm Assessment</h5>
          <button type="button" className="btn-close" onClick={() => setShowConfirmModal(false)}></button>
        </div>
        <div className="modal-body">
          <div className="mb-3">
            <label htmlFor="scheduledDate" className="form-label">Scheduled Date</label>
            <input
              type="date"
              className="form-control"
              id="scheduledDate"
              value={scheduledDate}
              onChange={(e) => setScheduledDate(e.target.value)}
            />
          </div>
          <div className="mb-3">
            <label htmlFor="scheduledTime" className="form-label">Scheduled Time</label>
            <input
              type="time"
              className="form-control"
              id="scheduledTime"
              value={scheduledTime}
              onChange={(e) => setScheduledTime(e.target.value)}
            />
          </div>
        </div>
        <div className="modal-footer">
          <button type="button" className="btn btn-secondary" onClick={() => setShowConfirmModal(false)}>
            Cancel
          </button>
          <button type="button" className="btn btn-primary" onClick={confirmAssessment}>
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
