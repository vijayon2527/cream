import React, { useEffect, useState } from 'react';
import axiosInstance from '../../utils/axiosInstance';
import { CSVLink } from 'react-csv';
import { CButton, CFormInput } from '@coreui/react';
import { cilDescription, cilPrint } from '@coreui/icons';
import CIcon from "@coreui/icons-react";
import { jsPDF } from 'jspdf';
import * as XLSX from 'xlsx';

const RecruiterAssessmentResults = () => {
  const [assessments, setAssessments] = useState([]);
  const [selectedAssessment, setSelectedAssessment] = useState(null);
  const [selectedAssessmentTitle, setSelectedAssessmentTitle] = useState('');
  const [results, setResults] = useState([]);
  const [loadingResults, setLoadingResults] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    axiosInstance
      .get('/api/students/recruiter-assessment-results/')
      .then(response => setAssessments(response.data))
      .catch(error => console.error('Error fetching assessments:', error));
  }, []);

  const handleAssessmentClick = (assessmentId, title) => {
    setSelectedAssessment(assessmentId);
    setSelectedAssessmentTitle(title);
    setLoadingResults(true);
    setResults([]);
    setSearchTerm('');

    axiosInstance
      .get(`/api/students/recruiter-assessment-results/assessment/${assessmentId}/`)
      .then(response => {
        setResults(response.data);
        setLoadingResults(false);
      })
      .catch(error => {
        console.error('Error fetching results:', error);
        setLoadingResults(false);
      });
  };

  const handleBack = () => {
    setSelectedAssessment(null);
    setSelectedAssessmentTitle('');
    setResults([]);
  };

  const filteredResults = results.filter((result) => {
    const combined = `${result.student_name} ${result.student_email} ${result.college} ${result.course} ${result.score}`.toLowerCase();
    return combined.includes(searchTerm.toLowerCase());
  });

  const exportToExcel = () => {
    const ws = XLSX.utils.json_to_sheet(filteredResults);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Results");
    XLSX.writeFile(wb, "results.xlsx");
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.autoTable({ html: '#assessment-results-table' });
    doc.save('results.pdf');
  };

  const printTable = () => {
    const printWindow = window.open('', '', 'height=600,width=800');
    printWindow.document.write('<html><head><title>Print Results</title></head><body>');
    printWindow.document.write(document.getElementById('assessment-results-table').outerHTML);
    printWindow.document.write('</body></html>');
    printWindow.document.close();
    printWindow.print();
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="d-flex justify-content-between mb-4 align-items-center">
        <div className="d-flex gap-3">
          <CSVLink
            data={filteredResults}
            filename={"results.csv"}
            className="btn btn-success"
          >
            CSV
          </CSVLink>
          <CButton color="info" onClick={exportToExcel}>
            Excel
          </CButton>
          <CButton color="danger" onClick={exportPDF}>
            <CIcon icon={cilDescription} className="me-2" />
            PDF
          </CButton>
          <CButton color="secondary" onClick={printTable}>
            <CIcon icon={cilPrint} className="me-2" />
            Print
          </CButton>
        </div>
        <CFormInput
          type="text"
          placeholder="Search by student, email, college, course, or score"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-50"
        />
      </div>

      {!selectedAssessment ? (
        <>
          <table className="w-full border border-gray-300 shadow-sm rounded-lg overflow-hidden">
            <thead className="bg-gray-100">
              <tr>
                <th className="border px-4 py-2 text-left">Assessment</th>
                <th className="border px-4 py-2 text-left">Colleges</th>
                <th className="border px-4 py-2 text-left">Courses</th>
              </tr>
            </thead>
            <tbody>
              {assessments.map((assessment) => (
                <tr key={assessment.id} className="hover:bg-gray-50 transition-all">
                  <td className="border px-4 py-2">
                    <a
                      href="#"
                      className="text-blue-600 hover:underline"
                      onClick={(e) => {
                        e.preventDefault();
                        handleAssessmentClick(assessment.id, assessment.title);
                      }}
                    >
                      {assessment.title}
                    </a>
                  </td>
                  <td className="border px-4 py-2">{assessment.colleges.join(', ')}</td>
                  <td className="border px-4 py-2">{assessment.courses.join(', ')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      ) : (
        <>
          <div className="mb-2">
            <button className="btn btn-secondary mb-4" onClick={handleBack}>
              ⬅ Back to Assessments
            </button>
          </div>
          {loadingResults ? (
            <p>Loading results...</p>
          ) : results.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full border border-gray-300 shadow-sm rounded" id="assessment-results-table">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="border px-4 py-2 text-left">Reg. No</th>
                    <th className="border px-4 py-2 text-left">Student</th>
                    <th className="border px-4 py-2 text-left">Email</th>
                    <th className="border px-4 py-2 text-left">College</th>
                    <th className="border px-4 py-2 text-left">Course</th>
                    <th className="border px-4 py-2 text-left">Score</th>
                    <th className="border px-4 py-2 text-left">Percentage</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredResults.map((result, index) => (
                    <tr key={index} className="hover:bg-gray-50">
                      <td className="border px-4 py-2">{result.regnumber}</td>
                      <td className="border px-4 py-2">{result.student_name}</td>
                      <td className="border px-4 py-2">{result.student_email}</td>
                      <td className="border px-4 py-2">{result.college}</td>
                      <td className="border px-4 py-2">{result.course}</td>
                      <td className="border px-4 py-2">{result.score}</td>
                      <td className="border px-4 py-2">{result.percentage}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p>No students have attempted this assessment.</p>
          )}
        </>
      )}
    </div>
  );
};

export default RecruiterAssessmentResults;