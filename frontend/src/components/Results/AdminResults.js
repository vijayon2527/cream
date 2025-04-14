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
  CFormInput
} from '@coreui/react';
import DataTable from 'react-data-table-component';
import { CSVLink } from 'react-csv';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';
import axiosInstance from '../../utils/axiosInstance';

const CollegeCourseStudentResults = () => {
  const [colleges, setColleges] = useState([]);
  const [selectedCollege, setSelectedCollege] = useState('');
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState('');
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [allAssessments, setAllAssessments] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const csvRef = useRef();

  useEffect(() => {
    setLoading(true);
    axiosInstance
      .get('/api/students/college-assessment-results/')
      .then(response => {
        const data = response.data || [];

        setAllAssessments(data);

        const collegeSet = new Set();
        data.forEach(assessment => {
          assessment.assigned_colleges.forEach(college => {
            collegeSet.add(college);
          });
        });
        setColleges(Array.from(collegeSet));
        setLoading(false);
      })
      .catch(error => {
        console.error('Error fetching results:', error);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    if (selectedCollege) {
      const courseSet = new Set();
      allAssessments.forEach(assessment => {
        if (assessment.assigned_colleges.includes(selectedCollege)) {
          assessment.assigned_courses.forEach(course => {
            courseSet.add(course);
          });
        }
      });
      setCourses(Array.from(courseSet));
      setSelectedCourse('');
      setStudents([]);
    }
  }, [selectedCollege, allAssessments]);

  useEffect(() => {
    if (selectedCollege && selectedCourse) {
      const filteredStudents = [];

      allAssessments.forEach(assessment => {
        if (
          assessment.assigned_colleges.includes(selectedCollege) &&
          assessment.assigned_courses.includes(selectedCourse)
        ) {
          assessment.results.forEach(result => {
            filteredStudents.push({
              student_name: result.student_name,
              score: result.score,
              percentage: result.percentage,
              assessment_title: assessment.assessment_title,
              subject: assessment.subject,
              company: assessment.company,
            });
          });
        }
      });

      setStudents(filteredStudents);
    }
  }, [selectedCollege, selectedCourse, allAssessments]);

  const exportExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(students);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Results');
    XLSX.writeFile(workbook, 'student_results.xlsx');
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.autoTable({
      head: [['Assessment', 'Company', 'Subject', 'Student', 'Score', 'Percentage']],
      body: students.map(s => [
        s.assessment_title,
        s.company,
        s.subject,
        s.student_name,
        s.score,
        `${s.percentage}%`
      ])
    });
    doc.save('student_results.pdf');
  };

  const filteredStudents = students.filter(
    s =>
      s.assessment_title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.student_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      selectedCollege.toLowerCase().includes(searchQuery.toLowerCase()) ||
      selectedCourse.toLowerCase().includes(searchQuery.toLowerCase())
  );
  

  const columns = [
    { name: 'Assessment', selector: row => row.assessment_title, sortable: true },
    { name: 'Company', selector: row => row.company, sortable: true },
    { name: 'Subject', selector: row => row.subject, sortable: true },
    { name: 'Student Name', selector: row => row.student_name, sortable: true },
    { name: 'Score', selector: row => row.score, sortable: true },
    { name: 'Percentage', selector: row => `${row.percentage}%`, sortable: true },
  ];

  return (
    <CCard>
      <CCardHeader>
        <h5>College Course Student Results</h5>
      </CCardHeader>
      <CCardBody>

        {/* Export Buttons at Top */}
        <CRow className="mb-3">
          <CCol xs="12" md="6" className="d-flex gap-2 flex-wrap">
            <CButton color="primary" onClick={exportExcel}>Excel</CButton>
            <CButton color="success" onClick={() => csvRef.current.link.click()}>CSV</CButton>
            <CButton color="danger" onClick={exportPDF}>PDF</CButton>
            <CButton color="secondary" onClick={() => window.print()}>Print</CButton>
            <CSVLink
              data={students}
              filename={'student_results.csv'}
              className="d-none"
              ref={csvRef}
              target="_blank"
            />
          </CCol>
          <CCol xs="12" md="6">
            <CFormInput
              placeholder="Search by College, Course, Assessment..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
          </CCol>
        </CRow>

        {/* Selectors */}
        <CRow>
          <CCol xs="12" md="4">
            <label>Select College</label>
            <CFormSelect
              value={selectedCollege}
              onChange={e => setSelectedCollege(e.target.value)}
            >
              <option value="">Select College</option>
              {colleges.map((college, index) => (
                <option key={index} value={college}>
                  {college}
                </option>
              ))}
            </CFormSelect>
          </CCol>

          {selectedCollege && (
            <CCol xs="12" md="4">
              <label>Select Course</label>
              <CFormSelect
                value={selectedCourse}
                onChange={e => setSelectedCourse(e.target.value)}
              >
                <option value="">Select Course</option>
                {courses.map((course, index) => (
                  <option key={index} value={course}>
                    {course}
                  </option>
                ))}
              </CFormSelect>
            </CCol>
          )}
        </CRow>

        {/* Table */}
        <CRow className="mt-3">
          <CCol xs="12">
            {loading ? (
              <div className="text-center"><CSpinner /></div>
            ) : (
              selectedCourse && (
                <DataTable
                  columns={columns}
                  data={students}
                  pagination
                  highlightOnHover
                  responsive
                  striped
                  persistTableHead
                />
              )
            )}
          </CCol>
        </CRow>
      </CCardBody>
    </CCard>
  );
};

export default CollegeCourseStudentResults;
