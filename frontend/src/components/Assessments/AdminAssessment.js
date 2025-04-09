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


// import React, { useState, useEffect } from "react";
// import axiosInstance from "../../utils/axiosInstance";
// import DataTable from "react-data-table-component";
// import {
//   CContainer,
//   CRow,
//   CCol,
//   CButton,
//   CFormInput,
//   CSpinner,
// } from "@coreui/react";
// import CIcon from "@coreui/icons-react";
// import {
//   cilDescription,
//   cilPrint,
//   cilSpreadsheet,
// } from "@coreui/icons";
// import * as XLSX from "xlsx";
// import jsPDF from "jspdf";
// import autoTable from "jspdf-autotable";
// import Papa from "papaparse";

// const AdminAssessment = () => {
//   const [assessments, setAssessments] = useState([]);
//   const [questions, setQuestions] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [selectedAssessment, setSelectedAssessment] = useState(null);
//   const [search, setSearch] = useState("");

//   useEffect(() => {
//     axiosInstance
//       .get("/api/assessments/super-admin-assessment-history/")
//       .then((response) => {
//         setAssessments(response.data);
//         setLoading(false);
//       })
//       .catch((error) => {
//         console.error("Error fetching assessment history:", error);
//         setLoading(false);
//       });
//   }, []);

//   const filteredAssessments = assessments.filter((a) =>
//     a.title?.toLowerCase().includes(search.toLowerCase()) ||
//     a.company?.company?.toLowerCase().includes(search.toLowerCase()) ||
//     a.assigned_to?.join(", ").toLowerCase().includes(search.toLowerCase())
//   );

//   const handleQuestionPaperClick = (questionPaperId) => {
//     setSelectedAssessment(questionPaperId);
//     setQuestions([]);
//     axiosInstance
//       .get(`/api/assessments/questions/by-question-paper/${questionPaperId}/`)
//       .then((response) => setQuestions(response.data))
//       .catch((error) => console.error("Error fetching questions:", error));
//   };

//   const exportToExcel = () => {
//     const worksheet = XLSX.utils.json_to_sheet(filteredAssessments);
//     const workbook = XLSX.utils.book_new();
//     XLSX.utils.book_append_sheet(workbook, worksheet, "Assessments");
//     XLSX.writeFile(workbook, "assessment_history.xlsx");
//   };

//   const exportToCSV = () => {
//     const csvData = filteredAssessments.map((a, i) => ({
//       "#": i + 1,
//       "Question Paper ID": a.question_paper_id || "-",
//       Title: a.title,
//       Subject: a.subject,
//       Company: a.company?.company || "-",
//       Colleges: a.assigned_to?.join(", ") || "-",
//       Courses: a.courses?.join(", ") || "-",
//       "Created On": new Date(a.created_at).toLocaleDateString(),
//       Duration: a.duration,
//     }));

//     const blob = new Blob(
//       [
//         new Uint8Array([0xef, 0xbb, 0xbf]),
//         new Blob([Papa.unparse(csvData)], {
//           type: "text/csv;charset=utf-8;",
//         }),
//       ],
//       { type: "text/csv;charset=utf-8;" }
//     );

//     const link = document.createElement("a");
//     link.href = URL.createObjectURL(blob);
//     link.setAttribute("download", "assessment_history.csv");
//     document.body.appendChild(link);
//     link.click();
//     document.body.removeChild(link);
//   };

//   const exportToPDF = () => {
//     const doc = new jsPDF();
//     doc.text("Assessment History", 14, 10);
//     autoTable(doc, {
//       head: [
//         [
//           "#",
//           "Q.Paper ID",
//           "Title",
//           "Subject",
//           "Company",
//           "Colleges",
//           "Courses",
//           "Created On",
//           "Duration",
//         ],
//       ],
//       body: filteredAssessments.map((a, i) => [
//         i + 1,
//         a.question_paper_id || "-",
//         a.title,
//         a.subject,
//         a.company?.company || "-",
//         a.assigned_to?.join(", ") || "-",
//         a.courses?.join(", ") || "-",
//         new Date(a.created_at).toLocaleDateString(),
//         a.duration,
//       ]),
//       startY: 20,
//     });
//     doc.save("assessment_history.pdf");
//   };

//   const printData = () => {
//     const printWindow = window.open("", "_blank");
//     const content = `
//       <html>
//         <head><title>Assessment History</title></head>
//         <body>
//           <h2>Assessment History</h2>
//           <table border="1" cellpadding="5" cellspacing="0">
//             <thead>
//               <tr>
//                 <th>#</th>
//                 <th>Q.Paper ID</th>
//                 <th>Title</th>
//                 <th>Subject</th>
//                 <th>Company</th>
//                 <th>Colleges</th>
//                 <th>Courses</th>
//                 <th>Created On</th>
//                 <th>Duration</th>
//               </tr>
//             </thead>
//             <tbody>
//               ${filteredAssessments
//                 .map(
//                   (a, i) => `
//                 <tr>
//                   <td>${i + 1}</td>
//                   <td>${a.question_paper_id || "-"}</td>
//                   <td>${a.title}</td>
//                   <td>${a.subject}</td>
//                   <td>${a.company?.company || "-"}</td>
//                   <td>${a.assigned_to?.join(", ") || "-"}</td>
//                   <td>${a.courses?.join(", ") || "-"}</td>
//                   <td>${new Date(a.created_at).toLocaleDateString()}</td>
//                   <td>${a.duration}</td>
//                 </tr>
//               `
//                 )
//                 .join("")}
//             </tbody>
//           </table>
//         </body>
//       </html>
//     `;
//     printWindow.document.write(content);
//     printWindow.document.close();
//     printWindow.print();
//   };

//   const columns = [
//     {
//       name: "#",
//       selector: (_, index) => index + 1,
//       maxWidth: "20px",
//       wrap: true,
//     },
//     {
//       name: "Q.Paper ID",
//       selector: (row) => row.question_paper_id || "-",
//       cell: (row) => (
//         <button
//           className="btn btn-link p-0"
//           onClick={() => handleQuestionPaperClick(row.question_paper_id)}
//         >
//           {row.question_paper_id || "-"}
//         </button>
//       ),
//     },
//     { name: "Subject", selector: (row) => row.subject, sortable: true },
//     {
//       name: "Company",
//       selector: (row) => row.company?.company || "-",
//       sortable: true,
//     },
//     {
//       name: "Colleges",
//       selector: (row) => row.assigned_to?.join(", ") || "-",
//       sortable: true,
//     },
//     {
//       name: "Courses",
//       selector: (row) => row.courses?.join(", ") || "-",
//       sortable: true,
//     },
//   ];

//   return (
//     <CContainer fluid className="p-3 bg-light" style={{ overflowX: "hidden" }}>
//       <h4 className="mb-3">Assessment History (Companies → Colleges)</h4>

//       {!selectedAssessment ? (
//         <>
//           <CRow className="mb-3">
//             <CCol md="4" sm="6" className="mb-2">
//               <CFormInput
//                 size="sm"
//                 type="text"
//                 placeholder="🔍 Search by title"
//                 value={search}
//                 onChange={(e) => setSearch(e.target.value)}
//               />
//             </CCol>
//             <CCol className="d-flex flex-wrap justify-content-end gap-2">
//               <CButton color="info" size="sm" onClick={exportToExcel}>
//                 <CIcon icon={cilSpreadsheet} className="me-1" /> Excel
//               </CButton>
//               <CButton color="success" size="sm" onClick={exportToCSV}>
//                 <CIcon icon={cilDescription} className="me-1" /> CSV
//               </CButton>
//               <CButton color="danger" size="sm" onClick={exportToPDF}>
//                 <CIcon icon={cilPrint} className="me-1" /> PDF
//               </CButton>
//               <CButton color="secondary" size="sm" onClick={printData}>
//                 <CIcon icon={cilPrint} className="me-1" /> Print
//               </CButton>
//             </CCol>
//           </CRow>

//           {loading ? (
//             <CSpinner color="primary" />
//           ) : (
//             <div style={{ width: "100%" }}>
//               <DataTable
//                 columns={columns}
//                 data={filteredAssessments}
//                 striped
//                 highlightOnHover
//                 pagination
//                 responsive
//                 customStyles={{
//                   tableWrapper: {
//                     style: {
//                       overflowX: "hidden",
//                     },
//                   },
//                 }}
//               />
//             </div>
//           )}
//         </>
//       ) : (
//         <>
//           <CButton
//             size="sm"
//             color="secondary"
//             className="mb-3"
//             onClick={() => setSelectedAssessment(null)}
//           >
//             ⬅ Back to Assessment List
//           </CButton>
//           <div className="card p-3">
//             <h5>Question Paper (ID: {selectedAssessment})</h5>
//             {questions.length > 0 ? (
//               questions.map((q, i) => (
//                 <div key={q.id} className="mb-3 border p-2 rounded">
//                   <strong>
//                     {i + 1}. {q.content}
//                   </strong>
//                   <ul>
//                     {q.options?.map((opt) => (
//                       <li key={opt.id}>{opt.text}</li>
//                     ))}
//                   </ul>
//                 </div>
//               ))
//             ) : (
//               <p>No questions found.</p>
//             )}
//           </div>
//         </>
//       )}
//     </CContainer>
//   );
// };

// export default AdminAssessment;
