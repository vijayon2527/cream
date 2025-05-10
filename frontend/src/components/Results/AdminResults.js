import React, { useEffect, useState } from "react";
import {
  CContainer,
  CTooltip,
  CSpinner,
  CButton,
  CFormInput,
  CRow,
  CCol,
} from "@coreui/react";
import CIcon from "@coreui/icons-react";
import {
  cilPrint,
  cilDescription,
} from "@coreui/icons";
import { CSVLink } from "react-csv";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import DataTable from "react-data-table-component";
import * as XLSX from "xlsx";
import axiosInstance from "../../utils/axiosInstance";

const AssessmentResults = () => {
  const [assessments, setAssessments] = useState([]);
  const [selectedAssessmentId, setSelectedAssessmentId] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    axiosInstance
      .get("/api/students/college-assessment-results/")
      .then((res) => {
        setAssessments(res.data);
        if (res.data.length > 0) {
          setSelectedAssessmentId(res.data[0].id);
          fetchAssessmentResults(res.data[0].id);
        }
      })
      .catch((err) => console.error("Error fetching assessments", err));
  }, []);

  const fetchAssessmentResults = (assessmentId) => {
    setLoading(true);
    axiosInstance
      .get(`/api/students/college-assessment-results/assessment/${assessmentId}/`)
      .then((res) => {
        setResults(res.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching results", err);
        setLoading(false);
      });
  };

  const handleSelectChange = (e) => {
    const id = e.target.value;
    setSelectedAssessmentId(id);
    if (id) fetchAssessmentResults(id);
    else setResults([]);
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.text("Assessment Results", 14, 10);
    const tableColumn = ["#", "Reg. No", "Student Name", "Company", "College", "Course", "Score", "Percentage"];
    const tableRows = results.map((result, index) => [
      index + 1,
      result.regnumber,
      result.student_name,
      result.company || "-",
      result.college || "-",
      result.course || "-",
      result.score,
      result.percentage + "%"
    ]);
    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 20,
    });
    doc.save("assessment_results.pdf");
  };

  const exportToExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(results);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Assessment Results");
    XLSX.writeFile(workbook, "assessment_results.xlsx");
  };

  const columns = [
    { name: "#", selector: (row, index) => index + 1, width: "60px" },
    { name: "Reg. No", selector: (row) => row.regnumber, sortable: true },
    { name: "Student Name", selector: (row) => row.student_name, sortable: true },
    { name: "Company", selector: (row) => row.company || "-", sortable: true },
    { name: "College", selector: (row) => row.college || "-", sortable: true },
    { name: "Course", selector: (row) => row.course || "-", sortable: true },
    { name: "Score", selector: (row) => row.score, sortable: true },
    { name: "Percentage", selector: (row) => row.percentage + "%", sortable: true },
  ];

  return (
    <CContainer fluid className="p-3 bg-light">
      <CRow className="mb-3">
        <CCol md={4}>
          <select
            value={selectedAssessmentId}
            onChange={handleSelectChange}
            className="form-select"
          >
            <option value="">-- Select Assessment --</option>
            {assessments.map((assessment) => (
              <option key={assessment.id} value={assessment.id}>
                {assessment.title}
              </option>
            ))}
          </select>
        </CCol>
        <CCol md={8} className="d-flex gap-2 justify-content-end">
          <CSVLink data={results} filename={"assessment_results.csv"} className="btn btn-success">
            CSV
          </CSVLink>
          <CButton color="info" onClick={exportToExcel}>Excel</CButton>
          <CButton color="danger" onClick={exportPDF}>
            <CIcon icon={cilDescription} className="me-1" />
            PDF
          </CButton>
          <CButton color="secondary" onClick={() => window.print()}>
            <CIcon icon={cilPrint} className="me-1" />
            Print
          </CButton>
        </CCol>
      </CRow>

      {loading ? (
        <div className="d-flex justify-content-center p-4">
          <CSpinner color="primary" />
        </div>
      ) : (
        <DataTable
          columns={columns}
          data={results}
          highlightOnHover
          striped
          responsive
          pagination
        />
      )}
    </CContainer>
  );
};

export default AssessmentResults;
