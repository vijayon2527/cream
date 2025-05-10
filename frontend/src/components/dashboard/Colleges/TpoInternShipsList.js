import React, { useEffect, useState } from 'react';
import {
  CContainer,
  CButton,
  CRow,
  CCol,
  CFormInput,
  CTooltip,
  CSpinner,
} from '@coreui/react';
import CIcon from '@coreui/icons-react';
import {
  cilPrint,
  cilDescription,
  cilCloudDownload,
} from '@coreui/icons';
import { CSVLink } from 'react-csv';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import DataTable from 'react-data-table-component';
import * as XLSX from 'xlsx';
import axiosInstance from '../../../utils/axiosInstance';

const TpoInternShipsList = () => {
  const [internships, setInternships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filteredInternships, setFilteredInternships] = useState([]);

  useEffect(() => {
    axiosInstance
      .get('/api/companies/companies/internships/')
      .then((res) => {
        setInternships(res.data);
        setFilteredInternships(res.data);
      })
      .catch((err) => console.error('Error fetching internships:', err))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const lowerSearch = search.toLowerCase();
    const filtered = internships.filter(
      (internship) =>
        internship.job_title?.toLowerCase().includes(lowerSearch) ||
        internship.company_detail?.company?.toLowerCase().includes(lowerSearch) ||
        internship.job_location?.toLowerCase().includes(lowerSearch)
    );
    setFilteredInternships(filtered);
  }, [search, internships]);

  const columns = [
    { name: '#', selector: (_, index) => index + 1, width: '60px' },
    { name: 'Title', selector: (row) => row.job_title, sortable: true },
    { name: 'Company', selector: (row) => row.company_detail?.company || 'N/A', sortable: true },
    { name: 'Location', selector: (row) => row.job_location, sortable: true },
    { name: 'Salary', selector: (row) => row.salary },
    { name: 'No. of Positions', selector: (row) => row.positions },
    { name: 'Last Date', selector: (row) => row.last_date },
  ];

  const csvHeaders = [
    { label: 'Title', key: 'job_title' },
    { label: 'Company', key: 'company_detail.company' },
    { label: 'Location', key: 'job_location' },
    { label: 'Salary', key: 'salary' },
    { label: 'Positions', key: 'positions' },
    { label: 'Last Date', key: 'last_date' },
  ];

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.text('Internship List', 14, 10);
    autoTable(doc, {
      head: [['#', 'Title', 'Company', 'Location', 'Salary', 'Positions', 'Last Date']],
      body: filteredInternships.map((internship, index) => [
        index + 1,
        internship.job_title,
        internship.company_detail?.company || 'N/A',
        internship.job_location,
        internship.salary,
        internship.positions,
        internship.last_date,
      ]),
      startY: 20,
    });
    doc.save('internships.pdf');
  };

  const exportToExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(filteredInternships);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Internships');
    XLSX.writeFile(workbook, 'internships.xlsx');
  };

  const printTable = () => {
    const printWindow = window.open('', '_blank');
    const htmlContent = `
      <html>
        <head><title>Internship List</title></head>
        <body>
          <h3>Internship List</h3>
          <table border="1" cellpadding="5" cellspacing="0">
            <thead>
              <tr><th>#</th><th>Title</th><th>Company</th><th>Location</th><th>Salary</th><th>Positions</th><th>Last Date</th></tr>
            </thead>
            <tbody>
              ${filteredInternships
                .map((internship, i) =>
                  `<tr><td>${i + 1}</td><td>${internship.job_title}</td><td>${internship.company_detail?.company || 'N/A'}</td><td>${internship.job_location}</td><td>${internship.salary}</td><td>${internship.positions}</td><td>${internship.last_date}</td></tr>`
                )
                .join('')}
            </tbody>
          </table>
        </body>
      </html>`;
    printWindow.document.write(htmlContent);
    printWindow.document.close();
    printWindow.print();
  };

  return (
    <CContainer fluid className="p-3 bg-light">
      <CRow className="mb-3">
        <CCol md={6} className="d-flex gap-2">
          <CSVLink
            data={filteredInternships}
            headers={csvHeaders}
            filename="internships.csv"
            className="btn btn-success"
          >
            CSV
          </CSVLink>
          <CButton color="info" onClick={exportToExcel}>
            Excel
          </CButton>
          <CButton color="danger" onClick={exportPDF}>
            <CIcon icon={cilDescription} className="me-1" />
            PDF
          </CButton>
          <CButton color="secondary" onClick={printTable}>
            <CIcon icon={cilPrint} className="me-1" />
            Print
          </CButton>
        </CCol>
        <CCol md={6}>
          <CFormInput
            placeholder="Search Internships..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </CCol>
      </CRow>
      {loading ? (
        <div className="d-flex justify-content-center p-4">
          <CSpinner color="primary" />
        </div>
      ) : (
        <DataTable
          columns={columns}
          data={filteredInternships}
          highlightOnHover
          striped
          responsive
          pagination
        />
      )}
    </CContainer>
  );
};

export default TpoInternShipsList;

