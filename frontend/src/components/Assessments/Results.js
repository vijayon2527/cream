// import React, { useEffect, useState, useRef } from 'react';
// import {
//   CCard,
//   CCardBody,
//   CCardHeader,
//   CSpinner,
//   CFormSelect,
//   CRow,
//   CCol,
//   CButton,
//   CFormInput,
// } from '@coreui/react';
// import DataTable from 'react-data-table-component';
// import { CSVLink } from 'react-csv';
// import jsPDF from 'jspdf';
// import 'jspdf-autotable';
// import * as XLSX from 'xlsx';
// import axiosInstance from '../../utils/axiosInstance';

// const TpoStudentResult = () => {
//   const [allAssessments, setAllAssessments] = useState([]);
//   const [courses, setCourses] = useState([]);
//   const [selectedCourse, setSelectedCourse] = useState('');
//   const [students, setStudents] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [searchQuery, setSearchQuery] = useState('');
//   const [collegeName, setCollegeName] = useState('');
//   const csvRef = useRef();

//   useEffect(() => {
//     // Fetch assessment results
//     setLoading(true);
//     axiosInstance
//       .get('/api/students/college-assessment-results/')
//       .then((response) => {
//         const data = response.data || [];
//         setAllAssessments(data);

//         // Collect unique courses
//         const courseSet = new Set();
//         data.forEach((assessment) => {
//           assessment.assigned_courses.forEach((course) => {
//             courseSet.add(course);
//           });
//         });
//         setCourses(Array.from(courseSet));

//         // Set the default course if available
//         if (courseSet.size > 0) {
//           const defaultCourse = Array.from(courseSet)[0]; // Set the first course as default
//           setSelectedCourse(defaultCourse);
//         }
        
//         setLoading(false);
//       })
//       .catch((error) => {
//         console.error('Error fetching assessment results:', error);
//         setLoading(false);
//       });

//     // Fetch college name
//     axiosInstance
//       .get('/api/instutions/profile/')
//       .then((response) => {
//         if (response.data && response.data.college) {
//           setCollegeName(response.data.college);
//         }
//       })
//       .catch((error) => {
//         console.error('Error fetching college profile:', error);
//       });
//   }, []);

//   useEffect(() => {
//     if (selectedCourse) {
//       const filtered = [];

//       allAssessments.forEach((assessment) => {
//         if (assessment.assigned_courses.includes(selectedCourse)) {
//           assessment.results.forEach((result) => {
//             filtered.push({
//               student_name: result.student_name,
//               student_email: result.student_email,
//               register_number: result.register_number,
//               score: result.score,
//               percentage: result.percentage,
//               assessment_title: assessment.assessment_title,
//               subject: assessment.subject,
//               company: assessment.company,
//             });
//           });
//         }
//       });

//       setStudents(filtered);
//     }
//   }, [selectedCourse, allAssessments]);

//   const exportExcel = () => {
//     const worksheet = XLSX.utils.json_to_sheet(students);
//     const workbook = XLSX.utils.book_new();
//     XLSX.utils.book_append_sheet(workbook, worksheet, 'Results');
//     XLSX.writeFile(workbook, 'tpo_student_results.xlsx');
//   };

//   const exportPDF = () => {
//     const doc = new jsPDF();
//     doc.autoTable({
//       head: [['Assessment', 'Company', 'Subject', 'Student', 'Email', 'Reg. No.', 'Score', 'Percentage']],
//       body: students.map((s) => [
//         s.assessment_title,
//         s.company,
//         s.subject,
//         s.student_name,
//         s.student_email,
//         s.register_number,
//         s.score,
//         `${s.percentage}%`,
//       ]),
//     });
//     doc.save('tpo_student_results.pdf');
//   };

//   const filteredStudents = students.filter((s) =>
//     `${s.assessment_title} ${s.student_name} ${s.company} ${s.subject} ${s.register_number} ${s.student_email}`
//       .toLowerCase()
//       .includes(searchQuery.toLowerCase())
//   );

//   const columns = [
//     { name: 'Assessment', selector: (row) => row.assessment_title, sortable: true },
//     { name: 'Company', selector: (row) => row.company, sortable: true },
//     { name: 'Subject', selector: (row) => row.subject, sortable: true },
//     { name: 'Student Name', selector: (row) => row.student_name, sortable: true },
//     { name: 'Email', selector: (row) => row.student_email, sortable: true },
//     { name: 'Reg. No.', selector: (row) => row.register_number, sortable: true },
//     { name: 'Score', selector: (row) => row.score, sortable: true },
//     { name: 'Percentage', selector: (row) => `${row.percentage}%`, sortable: true },
//   ];

//   return (
//     <CCard>
//       <CCardHeader>
//         <div className="d-flex flex-column">
//           {collegeName && (
//             <small
//               className="text-muted"
//               style={{
//                 fontWeight: 'bold',
//                 fontSize: '1.2rem',
//                 color: '#4A90E2', // A thicker color for the college name
//               }}
//             >
//               {collegeName}
//             </small>
//           )}
//         </div>
//       </CCardHeader>

//       <CCardBody>
//         <CRow className="mb-3">
//           {/* Buttons for Excel, CSV, PDF, and Print */}
//           <CCol xs="12" md="6" className="d-flex gap-2 flex-wrap">
//             <CButton color="primary" onClick={exportExcel}>Excel</CButton>
//             <CButton color="success" onClick={() => csvRef.current.link.click()}>CSV</CButton>
//             <CButton color="danger" onClick={exportPDF}>PDF</CButton>
//             <CButton color="secondary" onClick={() => window.print()}>Print</CButton>
//             <CSVLink
//               data={students}
//               filename={'tpo_student_results.csv'}
//               className="d-none"
//               ref={csvRef}
//               target="_blank"
//             />
//           </CCol>

//           {/* Search input and course selection side by side */}
//           <CCol xs="12" md="3">
//             <CFormInput
//               placeholder="Search results..."
//               value={searchQuery}
//               onChange={(e) => setSearchQuery(e.target.value)}
//             />
//           </CCol>

//           <CCol xs="12" md="3">
//             <CFormSelect value={selectedCourse} onChange={(e) => setSelectedCourse(e.target.value)}>
//               <option value="">Select Course</option>
//               {courses.map((course, idx) => (
//                 <option key={idx} value={course}>{course}</option>
//               ))}
//             </CFormSelect>
//           </CCol>
//         </CRow>

//         <CRow>
//           <CCol xs="12">
//             {loading ? (
//               <div className="text-center"><CSpinner /></div>
//             ) : (
//               selectedCourse && (
//                 <DataTable
//                   columns={columns}
//                   data={filteredStudents}
//                   pagination
//                   striped
//                   highlightOnHover
//                   responsive
//                   persistTableHead
//                 />
//               )
//             )}
//           </CCol>
//         </CRow>
//       </CCardBody>
//     </CCard>
//   );
// };

// export default TpoStudentResult;




import React, { useEffect, useState, useRef } from 'react';
import {
  CCard,
  CCardBody,
  CCardHeader,
  CSpinner,
  CFormSelect,
  CRow,
  CCol,
  CButton,
  CFormInput,
} from '@coreui/react';
import DataTable from 'react-data-table-component';
import { CSVLink } from 'react-csv';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';
import axiosInstance from '../../utils/axiosInstance';

const TpoStudentResult = () => {
  const [allAssessments, setAllAssessments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState('');
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [collegeName, setCollegeName] = useState('');
  const csvRef = useRef();

  useEffect(() => {
    // Fetch assessment results
    setLoading(true);
    axiosInstance
      .get('/api/students/college-assessment-results/')
      .then((response) => {
        const data = response.data || [];
        setAllAssessments(data);

        // Collect unique courses
        const courseSet = new Set();
        data.forEach((assessment) => {
          assessment.assigned_courses.forEach((course) => {
            courseSet.add(course);
          });
        });
        setCourses(Array.from(courseSet));
        setLoading(false);
      })
      .catch((error) => {
        console.error('Error fetching assessment results:', error);
        setLoading(false);
      });

    // Fetch college name
    axiosInstance
      .get('/api/instutions/profile/')
      .then((response) => {
        if (response.data && response.data.college) {
          setCollegeName(response.data.college);
        }
      })
      .catch((error) => {
        console.error('Error fetching college profile:', error);
      });
  }, []);

  useEffect(() => {
    if (selectedCourse) {
      const filtered = [];

      allAssessments.forEach((assessment) => {
        if (assessment.assigned_courses.includes(selectedCourse)) {
          assessment.results.forEach((result) => {
            filtered.push({
              student_name: result.student_name,
              student_email: result.student_email,
              register_number: result.register_number,
              score: result.score,
              percentage: result.percentage,
              assessment_title: assessment.assessment_title,
              subject: assessment.subject,
              company: assessment.company,
              course: selectedCourse,
            });
          });
        }
      });

      setStudents(filtered);
    } else {
      const allStudents = [];
      allAssessments.forEach((assessment) => {
        assessment.assigned_courses.forEach((course) => {
          assessment.results.forEach((result) => {
            allStudents.push({
              student_name: result.student_name,
              student_email: result.student_email,
              register_number: result.register_number,
              score: result.score,
              percentage: result.percentage,
              assessment_title: assessment.assessment_title,
              subject: assessment.subject,
              company: assessment.company,
              course,
            });
          });
        });
      });

      setStudents(allStudents);
    }
  }, [selectedCourse, allAssessments]);

  const exportExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(students);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Results');
    XLSX.writeFile(workbook, 'tpo_student_results.xlsx');
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.autoTable({
      head: [['Assessment', 'Company', 'Subject', 'Student', 'Email', 'Reg. No.', 'Score', 'Percentage']],
      body: students.map((s) => [
        s.assessment_title,
        s.company,
        s.subject,
        s.student_name,
        s.student_email,
        s.register_number,
        s.score,
        `${s.percentage}%`,
      ]),
    });
    doc.save('tpo_student_results.pdf');
  };

  const filteredStudents = students.filter((s) =>
    `${s.assessment_title} ${s.student_name} ${s.company} ${s.subject} ${s.register_number} ${s.student_email}`
      .toLowerCase()
      .includes(searchQuery.toLowerCase())
  );

  const columns = [
    { name: 'Assessment', selector: (row) => row.assessment_title, sortable: true },
    { name: 'Company', selector: (row) => row.company, sortable: true },
    { name: 'Subject', selector: (row) => row.subject, sortable: true },
    { name: 'Student Name', selector: (row) => row.student_name, sortable: true },
    { name: 'Email', selector: (row) => row.student_email, sortable: true },
    { name: 'Reg. No.', selector: (row) => row.register_number, sortable: true },
    { name: 'Score', selector: (row) => row.score, sortable: true },
    { name: 'Percentage', selector: (row) => `${row.percentage}%`, sortable: true },
  ];

  const groupedByCourse = students.reduce((acc, student) => {
    if (!acc[student.course]) {
      acc[student.course] = [];
    }
    acc[student.course].push(student);
    return acc;
  }, {});

  return (
    <CCard>
      <CCardHeader>
        <div className="d-flex flex-column">
          {collegeName && (
            <small
              className="text-muted"
              style={{
                fontWeight: 'bold',
                fontSize: '1.2rem',
                color: '#4A90E2', // A thicker color for the college name
              }}
            >
              {collegeName}
            </small>
          )}
        </div>
      </CCardHeader>

      <CCardBody>
        <CRow className="mb-3">
          {/* Buttons for Excel, CSV, PDF, and Print */}
          <CCol xs="12" md="6" className="d-flex gap-2 flex-wrap">
            <CButton color="primary" onClick={exportExcel}>Excel</CButton>
            <CButton color="success" onClick={() => csvRef.current.link.click()}>CSV</CButton>
            <CButton color="danger" onClick={exportPDF}>PDF</CButton>
            <CButton color="secondary" onClick={() => window.print()}>Print</CButton>
            <CSVLink
              data={students}
              filename={'tpo_student_results.csv'}
              className="d-none"
              ref={csvRef}
              target="_blank"
            />
          </CCol>

          {/* Search input and course selection side by side */}
          <CCol xs="12" md="3">
            <CFormInput
              placeholder="Search results..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </CCol>

          <CCol xs="12" md="3">
            <CFormSelect value={selectedCourse} onChange={(e) => setSelectedCourse(e.target.value)}>
              <option value="">Select Course</option>
              {courses.map((course, idx) => (
                <option key={idx} value={course}>{course}</option>
              ))}
            </CFormSelect>
          </CCol>
        </CRow>

        <CRow>
          <CCol xs="12">
            {loading ? (
              <div className="text-center"><CSpinner /></div>
            ) : (
              Object.keys(groupedByCourse).map((course) => (
                <div key={course}>
                  <h4>{course}</h4>
                  <DataTable
                    columns={columns}
                    data={groupedByCourse[course].filter((s) =>
                      `${s.assessment_title} ${s.student_name} ${s.company} ${s.subject} ${s.register_number} ${s.student_email}`
                        .toLowerCase()
                        .includes(searchQuery.toLowerCase())
                    )}
                    pagination
                    striped
                    highlightOnHover
                    responsive
                    persistTableHead
                  />
                </div>
              ))
            )}
          </CCol>
        </CRow>
      </CCardBody>
    </CCard>
  );
};

export default TpoStudentResult;
