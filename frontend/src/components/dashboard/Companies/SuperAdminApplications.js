// src/components/Applications.js
import React from 'react';

const Applications = () => {
  // Sample application data
  const applications = [
    {
      id: 1,
      applicantName: 'John Doe',
      jobTitle: 'Frontend Developer Intern',
      companyName: 'Tech Corp',
      email: 'johndoe@gmail.com',
      phone: '+91 9876543210',
      applicationDate: '2025-05-01',
    },
    {
      id: 2,
      applicantName: 'Jane Smith',
      jobTitle: 'Backend Developer Intern',
      companyName: 'Dev Solutions',
      email: 'janesmith@gmail.com',
      phone: '+91 9123456789',
      applicationDate: '2025-04-15',
    },
    {
      id: 3,
      applicantName: 'Alex Johnson',
      jobTitle: 'Full Stack Intern',
      companyName: 'Innovate Labs',
      email: 'alexjohnson@gmail.com',
      phone: '+91 9988776655',
      applicationDate: '2025-04-20',
    },
  ];

  return (
    <div>
      <h2>Internship Applications</h2>
      <table border="1" style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            <th>Applicant Name</th>
            <th>Job Title</th>
            <th>Company Name</th>
            <th>Email</th>
            <th>Phone</th>
            <th>Application Date</th>
          </tr>
        </thead>
        <tbody>
          {applications.map((application) => (
            <tr key={application.id}>
              <td>{application.applicantName}</td>
              <td>{application.jobTitle}</td>
              <td>{application.companyName}</td>
              <td>{application.email}</td>
              <td>{application.phone}</td>
              <td>{application.applicationDate}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default Applications;
