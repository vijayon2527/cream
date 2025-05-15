import React, { useEffect, useState } from "react";
import {
  CContainer,
  CSpinner,
  CButton,
  CRow,
  CCol,
  CInputGroup,
  CFormInput,
} from "@coreui/react";
import CIcon from "@coreui/icons-react";
import { cilDescription, cilPrint, cilSpreadsheet } from "@coreui/icons";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import Papa from "papaparse";
import DataTable from "react-data-table-component";
import axiosInstance from "../../../utils/axiosInstance";

// Utility to remove HTML tags
const stripHtmlTags = (html) => {
  const tempDiv = document.createElement("div");
  tempDiv.innerHTML = html;
  return tempDiv.textContent || tempDiv.innerText || "";
};

const CollegeCourses = () => {
  const [courses, setCourses] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [loadingCourses, setLoadingCourses] = useState(true);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [courseSearch, setCourseSearch] = useState("");
  const [studentSearch, setStudentSearch] = useState("");

  // Fetch Courses
  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const res = await axiosInstance.get("/api/instutions/college/courses/");
        setCourses(res.data.courses);
      } catch (error) {
        console.error("Failed to fetch courses:", error);
      } finally {
        setLoadingCourses(false);
      }
    };
    fetchCourses();
  }, []);

  // Fetch Students based on selected course
  const fetchStudentsByCourse = async (course) => {
    setSelectedCourse(course);
    setStudents([]);
    setStudentSearch("");
    setLoadingStudents(true);
    try {
      const res = await axiosInstance.get(`/api/students/courses/${course.id}/`);
      setStudents(res.data.students || []);
    } catch (error) {
      console.error("Failed to fetch students:", error);
    } finally {
      setLoadingStudents(false);
    }
  };

  // Go back to course list
  const handleBack = () => {
    setSelectedCourse(null);
    setStudents([]);
  };

  // Export to Excel
  const exportToExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(students);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Students");
    XLSX.writeFile(workbook, `${selectedCourse?.name || "students"}.xlsx`);
  };

  // Export to CSV
  const exportToCSV = () => {
    const csvData = students.map((s, i) => ({
      "#": i + 1,
      "Reg Number": s.regnumber || "-",
      "Name": `${s.first_name || ""} ${s.last_name || ""}`,
      "Email": s.email || "-",
      "Mobile": s.mobile || "-",
    }));
    const blob = new Blob(
      [new Uint8Array([0xef, 0xbb, 0xbf]), Papa.unparse(csvData)],
      { type: "text/csv;charset=utf-8;" }
    );
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.setAttribute("download", `${selectedCourse?.name || "students"}.csv`);
    link.click();
  };

  // Export to PDF
  const exportToPDF = () => {
    const doc = new jsPDF();
    doc.text(`Students - ${selectedCourse?.name || ""}`, 14, 10);
    autoTable(doc, {
      head: [["#", "Reg Number", "Name", "Email", "Mobile"]],
      body: students.map((s, i) => [
        i + 1,
        s.regnumber || "-",
        `${s.first_name} ${s.last_name}`,
        s.email || "-",
        s.mobile || "-",
      ]),
      startY: 20,
    });
    doc.save(`${selectedCourse?.name || "students"}.pdf`);
  };

  // Print Students
  const printStudents = () => {
    const win = window.open("", "_blank");
    win.document.write(`
      <html>
        <head><title>Print - ${selectedCourse?.name}</title></head>
        <body>
          <h2>Students - ${selectedCourse?.name}</h2>
          <table border="1" cellpadding="5" cellspacing="0">
            <thead>
              <tr>
                <th>#</th>
                <th>Reg Number</th>
                <th>Name</th>
                <th>Email</th>
                <th>Mobile</th>
              </tr>
            </thead>
            <tbody>
              ${students.map((s, i) => `
                <tr>
                  <td>${i + 1}</td>
                  <td>${s.regnumber}</td>
                  <td>${s.first_name} ${s.last_name}</td>
                  <td>${s.email}</td>
                  <td>${s.mobile}</td>
                </tr>`).join("")}
            </tbody>
          </table>
        </body>
      </html>
    `);
    win.document.close();
    win.print();
  };

  // Table Columns
  const courseColumns = [
    { name: "#", selector: (_, i) => i + 1, width: "60px" },
    {
      name: "Course Name",
      cell: (row) => (
        <a
          href="#!"
          onClick={() => fetchStudentsByCourse(row)}
          style={{ color: "#0d6efd", cursor: "pointer" }}
        >
          {row.name}
        </a>
      ),
      sortable: true,
    },
    { name: "Code", selector: (row) => row.code },
    { name: "Highlights", selector: (row) => stripHtmlTags(row.highlights), wrap: true },
  ];

  return (
    <CContainer fluid className="py-4 px-3 bg-light">
      {!selectedCourse ? (
        <DataTable
          columns={courseColumns}
          data={courses}
          striped
          highlightOnHover
          pagination
        />
      ) : (
        <>
          <CButton color="dark" size="sm" onClick={handleBack}>
            ⬅ Back to Courses
          </CButton>
          <div className="my-3 d-flex gap-2">
            <CButton size="sm" color="info" onClick={exportToExcel}>
              <CIcon icon={cilSpreadsheet} className="me-1" /> Excel
            </CButton>
            <CButton size="sm" color="success" onClick={exportToCSV}>
              <CIcon icon={cilDescription} className="me-1" /> CSV
            </CButton>
            <CButton size="sm" color="danger" onClick={exportToPDF}>
              <CIcon icon={cilPrint} className="me-1" /> PDF
            </CButton>
            <CButton size="sm" color="secondary" onClick={printStudents}>
              <CIcon icon={cilPrint} className="me-1" /> Print
            </CButton>
          </div>
          <DataTable
            columns={[
              { name: "#", selector: (_, i) => i + 1 },
              { name: "Reg Number", selector: (row) => row.regnumber },
              { name: "Name", selector: (row) => `${row.first_name} ${row.last_name}` },
              { name: "Email", selector: (row) => row.email },
              { name: "Mobile", selector: (row) => row.mobile },
            ]}
            data={students}
            striped
            highlightOnHover
            pagination
          />
        </>
      )}
    </CContainer>
  );
};

export default CollegeCourses;
