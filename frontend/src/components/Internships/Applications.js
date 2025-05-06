import React, { useEffect, useState } from 'react';
import axiosInstance from '../../utils/axiosInstance';

const ApplicantList = () => {
  const [applicants, setApplicants] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    axiosInstance
      .get('/api/companies/companies/applicants/')
      .then(res => setApplicants(res.data))
      .catch(err => console.error('Error fetching applicants:', err));
  }, []);

  const filteredApplicants = applicants.filter(applicant =>
    `${applicant.first_name} ${applicant.last_name}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
    applicant.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    applicant.phone_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    applicant.internship_name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="container py-5">
    <div className="d-flex justify-content-between align-items-center mb-4">
      <h2 className="mb-0">Internship Applicants</h2>
      <div style={{ width: '300px' }}>
        <input
          type="text"
          className="form-control"
          placeholder="Search by name, email, phone, or internship..."
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
        />
      </div>
    </div>

      {filteredApplicants.length === 0 ? (
        <p className="text-center text-muted">No applicants found.</p>
      ) : (
        <div className="table-responsive">
          <table className="table table-bordered table-striped">
            <thead className="table-primary">
              <tr>
                <th>#</th>
                <th>Applicant Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Internship Title</th>
                <th>Resume</th>
                <th>Applied On</th>
              </tr>
            </thead>
            <tbody>
              {filteredApplicants.map((applicant, index) => (
                <tr key={applicant.id}>
                  <td>{index + 1}</td>
                  <td>{applicant.first_name} {applicant.last_name}</td>
                  <td>{applicant.email}</td>
                  <td>{applicant.phone_number}</td>
                  <td>{applicant.internship_name || 'N/A'}</td>
                  <td>
                    {applicant.resume ? (
                      <a
                        href={`http://localhost:8000${applicant.resume}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-sm btn-outline-primary"
                      >
                        View Resume
                      </a>
                    ) : (
                      'No Resume'
                    )}
                  </td>
                  <td>{new Date(applicant.applied_on).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default ApplicantList;
