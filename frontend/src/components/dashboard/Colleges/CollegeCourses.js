// // CollegeCoursesWithStudents.jsx
// import React, { useEffect, useState } from "react";
// import { CContainer, CSpinner, CCard, CCardBody, CRow, CCol } from "@coreui/react";
// import DataTable from "react-data-table-component";
// import axiosInstance from "../../../utils/axiosInstance";

// const CollegeCoursesWithStudents = () => {
//   const [courses, setCourses] = useState([]);
//   const [students, setStudents] = useState([]);
//   const [loadingCourses, setLoadingCourses] = useState(true);
//   const [loadingStudents, setLoadingStudents] = useState(false);
//   const [selectedCourse, setSelectedCourse] = useState(null);
//   const [studentSearch, setStudentSearch] = useState("");

//   useEffect(() => {
//     const fetchCourses = async () => {
//       try {
//         const response = await axiosInstance.get("/api/instutions/college/courses/");
//         setCourses(response.data.courses);
//       } catch (error) {
//         console.error("Error fetching courses:", error);
//       } finally {
//         setLoadingCourses(false);
//       }
//     };
//     fetchCourses();
//   }, []);

//   const fetchStudentsForCourse = async (courseId) => {
//     setLoadingStudents(true);
//     try {
//       const response = await axiosInstance.get(`/api/students/courses/${courseId}/`);
//       setStudents(response.data.students || []);
//     } catch (error) {
//       console.error("Error fetching students:", error);
//     } finally {
//       setLoadingStudents(false);
//     }
//   };

//   const handleCourseClick = (course) => {
//     setSelectedCourse(course);
//     fetchStudentsForCourse(course.id);
//   };

//   const studentColumns = [
//     {
//       name: "#",
//       selector: (_, index) => index + 1,
//       width: "60px",
//     },
//     {
//       name: "Reg Number",
//       selector: (row) => row.regnumber,
//     },
//     {
//       name: "Name",
//       selector: (row) => `${row.first_name} ${row.last_name}`,
//     },
//     {
//       name: "Email",
//       selector: (row) => row.email,
//     },
//     {
//       name: "Mobile",
//       selector: (row) => row.mobile,
//     },
//   ];

//   const filteredStudents = students.filter((student) =>
//     `${student.first_name} ${student.last_name}`.toLowerCase().includes(studentSearch.toLowerCase())
//   );

//   return (
//     <CContainer fluid className="p-4 bg-white">
//       <h4 className="mb-4">College Courses</h4>

//       {loadingCourses ? (
//         <CSpinner color="primary" />
//       ) : (
//         <CRow>
//           {courses.map((course) => (
//             <CCol key={course.id} sm={6} md={4} lg={3} className="mb-3">
//               <CCard
//                 onClick={() => handleCourseClick(course)}
//                 style={{ cursor: "pointer", borderColor: selectedCourse?.id === course.id ? "#007bff" : "#e0e0e0" }}
//               >
//                 <CCardBody>
//                   <div style={{ color: "blue", fontWeight: "bold" }}>{course.name}</div>
//                   <div className="text-muted">{course.code}</div>
//                 </CCardBody>
//               </CCard>
//             </CCol>
//           ))}
//         </CRow>
//       )}

//       {selectedCourse && (
//         <>
//           <h5 className="mt-4 mb-3">Students in <span style={{ color: "blue" }}>{selectedCourse.name}</span></h5>

//           <input
//             type="text"
//             placeholder="Search Students..."
//             className="form-control form-control-sm mb-3 w-50"
//             value={studentSearch}
//             onChange={(e) => setStudentSearch(e.target.value)}
//           />

//           {loadingStudents ? (
//             <CSpinner color="primary" />
//           ) : (
//             <DataTable
//               columns={studentColumns}
//               data={filteredStudents}
//               pagination
//               highlightOnHover
//               striped
//               noDataComponent="No students found."
//             />
//           )}
//         </>
//       )}
//     </CContainer>
//   );
// };

// export default CollegeCoursesWithStudents;


import React, { useEffect, useState } from "react";
import {
  CContainer,
  CSpinner,
  CButton,
  CRow,
  CCol,
  CInputGroup,
  CInputGroupText,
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

const CollegeCourses = () => {
  const [courses, setCourses] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [loadingCourses, setLoadingCourses] = useState(true);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [courseSearch, setCourseSearch] = useState("");
  const [studentSearch, setStudentSearch] = useState("");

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

  const handleBack = () => {
    setSelectedCourse(null);
    setStudents([]);
  };

  const exportToExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(students);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Students");
    XLSX.writeFile(workbook, `${selectedCourse?.name || "students"}.xlsx`);
  };

  const exportToCSV = () => {
    const csvData = students.map((s, i) => ({
      "#": i + 1,
      "Reg Number": s.regnumber || "-",
      "Name": `${s.first_name || ""} ${s.last_name || ""}`,
      "Email": s.email || "-",
      "Mobile": s.mobile || "-",
    }));
    const blob = new Blob([new Uint8Array([0xef, 0xbb, 0xbf]), Papa.unparse(csvData)], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.setAttribute("download", `${selectedCourse?.name || "students"}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportToPDF = () => {
    const doc = new jsPDF();
    doc.text(`Students - ${selectedCourse?.name || ""}`, 14, 10);
    autoTable(doc, {
      head: [["#", "Reg Number", "Name", "Email", "Mobile"]],
      body: students.map((s, i) => [
        i + 1,
        s.regnumber || "-",
        `${s.first_name || ""} ${s.last_name || ""}`,
        s.email || "-",
        s.mobile || "-",
      ]),
      startY: 20,
    });
    doc.save(`${selectedCourse?.name || "students"}.pdf`);
  };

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

  const courseColumns = [
    { name: "#", selector: (_, i) => i + 1, width: "60px" },
    { name: "Course Name", selector: (row) => row.name, sortable: true },
    { name: "Code", selector: (row) => row.code },
    { name: "Highlights", selector: (row) => row.highlights, wrap: true },
  ];

  const studentColumns = [
    { name: "#", selector: (_, i) => i + 1, width: "60px" },
    { name: "Reg Number", selector: (row) => row.regnumber, sortable: true },
    { name: "Name", selector: (row) => `${row.first_name} ${row.last_name}`, sortable: true },
    { name: "Email", selector: (row) => row.email },
    { name: "Mobile", selector: (row) => row.mobile },
  ];

  const filteredCourses = courses.filter((c) =>
    c.name.toLowerCase().includes(courseSearch.toLowerCase())
  );
  const filteredStudents = students.filter((s) =>
    `${s.first_name} ${s.last_name}`.toLowerCase().includes(studentSearch.toLowerCase())
  );

  return (
    <CContainer fluid className="py-4 px-3 bg-light">
  {!selectedCourse ? (
    <>
      {/* Header and Search in One Row */}
      <CRow className="mb-3 align-items-center">
        <CCol>
          <h4 className="fw-bold mb-0">College Courses</h4>
        </CCol>
        <CCol className="d-flex justify-content-end">
          <CInputGroup className="w-50">
            <CFormInput
              placeholder="Search Courses..."
              value={courseSearch}
              onChange={(e) => setCourseSearch(e.target.value)}
            />
          </CInputGroup>
        </CCol>
      </CRow>

      {!loadingCourses ? (
        <DataTable
          columns={courseColumns}
          data={filteredCourses}
          striped
          highlightOnHover
          pagination
          pointerOnHover
          onRowClicked={fetchStudentsByCourse}
        />
      ) : (
        <CSpinner color="primary" />
      )}
    </>
      ) : (
        <>
         <CRow className="mb-3 align-items-center">
              <CCol xs="auto">
                <CButton color="dark" size="sm" onClick={handleBack}>
                  ⬅ Back to Courses
                </CButton>
              </CCol>
              
            </CRow>

            <CRow className="mb-3 align-items-center">
              <CCol className="d-flex gap-2">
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
              </CCol>
              <CCol className="d-flex justify-content-end">
                <CInputGroup className="w-50">
                  {/* <CInputGroupText>
                    <CIcon icon={cilSpreadsheet} />
                  </CInputGroupText> */}
                  <CFormInput
                    placeholder="Search Students..."
                    value={studentSearch}
                    onChange={(e) => setStudentSearch(e.target.value)}
                  />
                </CInputGroup>
              </CCol>
            </CRow>
            <CCol>
                <h5 className="ms-3 mb-0 text-center">Students Enrolled in {selectedCourse.name}</h5>
              </CCol>

          {loadingStudents ? (
            <CSpinner color="secondary" />
          ) : (
            <DataTable
              columns={studentColumns}
              data={filteredStudents}
              striped
              highlightOnHover
              pagination
              noDataComponent="No students enrolled."
            />
          )}
        </>
      )}
    </CContainer>
  );
};

export default CollegeCourses;
