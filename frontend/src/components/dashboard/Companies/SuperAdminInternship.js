// src/components/SuperAdminInternship.js
import React from 'react';

const SuperAdminInternship = () => {
  // Sample internship data
  const internships = [
    {
      id: 1,
      title: 'Frontend Developer Intern',
      company: 'Tech Corp',
      qualification: 'BSc in Computer Science',
      salary: '₹20,000/month',
      location: 'Remote',
      positions: 5,
      date: '2025-06-01',
    },
    {
      id: 2,
      title: 'Backend Developer Intern',
      company: 'Dev Solutions',
      qualification: 'B.Tech in IT',
      salary: '₹25,000/month',
      location: 'Bangalore',
      positions: 3,
      date: '2025-06-15',
    },
    {
      id: 3,
      title: 'Full Stack Intern',
      company: 'Innovate Labs',
      qualification: 'MCA',
      salary: '₹22,000/month',
      location: 'Hyderabad',
      positions: 2,
      date: '2025-07-01',
    },
  ];

  return (
    <div>
      <h2>Internship Listings</h2>
      <table border="1" style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            <th>Job Title</th>
            <th>Company Name</th>
            <th>Qualification</th>
            <th>Salary</th>
            <th>Location</th>
            <th>Positions</th>
            <th>Date</th>
          </tr>
        </thead>
        <tbody>
          {internships.map((intern) => (
            <tr key={intern.id}>
              <td>{intern.title}</td>
              <td>{intern.company}</td>
              <td>{intern.qualification}</td>
              <td>{intern.salary}</td>
              <td>{intern.location}</td>
              <td>{intern.positions}</td>
              <td>{intern.date}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default SuperAdminInternship;
