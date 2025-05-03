// src/pages/ApplicantList.js
import React, { useEffect, useState } from 'react';
import axiosInstance from '../../utils/axiosInstance';
const ApplicantList = () => {
  const [applicants, setApplicants] = useState([]);

  useEffect(() => {
    axiosInstance
      .get('/api/companies/companies/applicants/')
      .then(res => setApplicants(res.data))
      .catch(err => console.error('Error fetching applicants:', err));
  }, []);
  console.log(applicants);
  

  return (
    <div className="container py-5">
      <h2 className="mb-4"> Internship Applicants</h2>

      {applicants.length === 0 ? (
        <p className="text-center text-muted">No applicants yet.</p>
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
              {applicants.map((applicant, index) => (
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
