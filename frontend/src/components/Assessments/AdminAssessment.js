import React, { useState, useEffect } from "react";
import axiosInstance from "../../utils/axiosInstance";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";
import { CSVLink } from "react-csv";
import { cilPrint, cilDescription } from "@coreui/icons";
import CIcon from "@coreui/icons-react";

function AdminAssessment() {
  const [assessments, setAssessments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedAssessment, setSelectedAssessment] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [search, setSearch] = useState("");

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

  const exportToExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(assessments);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Assessments");
    XLSX.writeFile(workbook, "assessments.xlsx");
  };

  const exportToPDF = () => {
    const doc = new jsPDF();
    const tableColumn = ["Paper ID", "Subject", "Company", "Colleges", "Courses"];
    const tableRows = assessments.map((a) => [
      a.question_paper_id,
      a.subject,
      a.company?.company || "—",
      a.assigned_to?.join(", ") || "—",
      a.courses?.join(", ") || "—",
    ]);
    autoTable(doc, { head: [tableColumn], body: tableRows });
    doc.save("assessment-history.pdf");
  };

  const handlePrint = () => {
    const content = document.getElementById("print-area").innerHTML;
    const win = window.open();
    win.document.write("<html><head><title>Print</title></head><body>");
    win.document.write(content);
    win.document.write("</body></html>");
    win.document.close();
    win.print();
  };

  const filteredAssessments = assessments.filter((a) =>
    (a.subject || "").toLowerCase().includes(search.toLowerCase())
  );
  

  const renderQuestionPaper = () => {
    return (
      <div className="mt-4">
        <button className="btn btn-secondary mb-4" onClick={() => setSelectedAssessment(null)}>
          ⬅ Back to Assessments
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

          <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap">
            <div className="d-flex gap-2 mb-2 mb-md-0">
              <button className="btn btn-success" onClick={exportToExcel}>Excel</button>
              <CSVLink data={filteredAssessments} filename="assessments.csv" className="btn btn-info">
                CSV
              </CSVLink>
              <button className="btn btn-danger" onClick={exportToPDF}>
                <CIcon icon={cilDescription} className="me-1" />
                PDF
              </button>
              <button className="btn btn-dark" onClick={handlePrint}>
                <CIcon icon={cilPrint} className="me-1" />
                Print
              </button>
            </div>
            <div className="ms-auto" style={{ maxWidth: "250px" }}>
              <input
                type="text"
                placeholder="Search..."
                className="form-control"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div id="print-area" className="table-responsive">
            <table className="table table-bordered">
              <thead className="table-dark">
                <tr>
                  <th>Question Paper ID</th>
                  <th>Assessment</th>
                  <th>Subject</th>
                  <th>Company</th>
                  <th>Assigned Colleges</th>
                  <th>Courses</th>
                </tr>
              </thead>
              <tbody>
                {filteredAssessments.length > 0 ? (
                  filteredAssessments.map((assessment) => (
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
                      <td>{assessment.assigned_to?.join(", ") || "—"}</td>
                      <td>{assessment.courses?.join(", ") || "—"}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="text-center">No assessment history found.</td>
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