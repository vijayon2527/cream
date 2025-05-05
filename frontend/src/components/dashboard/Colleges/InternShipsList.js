import React, { useEffect, useState } from 'react'
import { CTable, CTableHead, CTableRow, CTableHeaderCell, CTableBody, CTableDataCell, CSpinner } from '@coreui/react'

const staticInternships = [
  {
    job_code: 'STR001',
    job_title: 'Frontend Developer Intern',
    qualification: 'B.Tech / B.E in Computer Science',
    skills: 'React, JavaScript, HTML, CSS',
    experience: '0-1 Years',
    positions: 2,
    salary: 15000.0,
    selection_mode: 'Online Test + Interview',
    job_location: 'Bangalore',
    last_date: '2025-05-15',
    job_description: 'Work on developing user interfaces using React.',
    company: {
      name: 'TechNova Pvt Ltd',
    },
    applicant_count: 45,
  },
  {
    job_code: 'STR002',
    job_title: 'Backend Developer Intern',
    qualification: 'BCA / MCA',
    skills: 'Python, Django, REST APIs',
    experience: '1-2 Years',
    positions: 1,
    salary: 20000.0,
    selection_mode: 'Technical Interview',
    job_location: 'Hyderabad',
    last_date: '2025-05-10',
    job_description: 'Build and maintain backend services.',
    company: {
      name: 'CodeCraft Solutions',
    },
    applicant_count: 30,
  },
  {
    job_code: 'STR003',
    job_title: 'Data Analyst Intern',
    qualification: 'Any Graduate with Data Science background',
    skills: 'SQL, Excel, Python, Tableau',
    experience: '0-1 Years',
    positions: 3,
    salary: 18000.0,
    selection_mode: 'Aptitude Test + Interview',
    job_location: 'Remote',
    last_date: '2025-05-20',
    job_description: 'Analyze data and generate reports.',
    company: {
      name: 'DataViz Analytics',
    },
    applicant_count: 50,
  },
]

const InternshipsList = () => {
  const [internships, setInternships] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Simulate API delay
    setTimeout(() => {
      setInternships(staticInternships)
      setLoading(false)
    }, 500)
  }, [])

  if (loading) {
    return (
      <div className="text-center my-5">
        <CSpinner color="primary" />
        <p>Loading internships...</p>
      </div>
    )
  }

  return (
    <div className="container my-4">
      <h2 className="mb-4">Internship Opportunities</h2>
      <CTable bordered hover responsive>
        <CTableHead>
          <CTableRow>
            <CTableHeaderCell>Job Code</CTableHeaderCell>
            <CTableHeaderCell>Job Title</CTableHeaderCell>
            <CTableHeaderCell>Company</CTableHeaderCell>
            <CTableHeaderCell>Location</CTableHeaderCell>
            <CTableHeaderCell>Last Date</CTableHeaderCell>
            <CTableHeaderCell>Positions</CTableHeaderCell>
            <CTableHeaderCell>Salary</CTableHeaderCell>
            <CTableHeaderCell>Applicants</CTableHeaderCell>
            <CTableHeaderCell>Details</CTableHeaderCell>
          </CTableRow>
        </CTableHead>
        <CTableBody>
          {internships.map((internship) => (
            <CTableRow key={internship.job_code}>
              <CTableDataCell>{internship.job_code}</CTableDataCell>
              <CTableDataCell>{internship.job_title}</CTableDataCell>
              <CTableDataCell>{internship.company.name}</CTableDataCell>
              <CTableDataCell>{internship.job_location}</CTableDataCell>
              <CTableDataCell>{internship.last_date}</CTableDataCell>
              <CTableDataCell>{internship.positions}</CTableDataCell>
              <CTableDataCell>₹{internship.salary.toLocaleString()}</CTableDataCell>
              <CTableDataCell>{internship.applicant_count}</CTableDataCell>
              <CTableDataCell>
                <button className="btn btn-info">View</button>
              </CTableDataCell>
            </CTableRow>
          ))}
        </CTableBody>
      </CTable>
    </div>
  )
}

export default InternshipsList
