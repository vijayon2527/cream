import React, { useState, useEffect } from 'react';
import axios from 'axios';

function TpoAssessment() {
  const [assessments, setAssessments] = useState([]);
  
  useEffect(() => {
    // Fetch assessments assigned to a specific college (assuming Placement Officer's college ID is 1)
    axios.get('/api/assessments/asigned/')
      .then(response => {
        // Assuming the 'assigned_to' field contains the college IDs assigned to the assessment
        const collegeId = 1; // Replace with actual college ID dynamically if available
        const filteredAssessments = response.data.filter(assessment => 
          assessment.assigned_to.some(college => college.id === collegeId) // Filter by college ID
        );
        setAssessments(filteredAssessments);
      })
      .catch(error => {
        console.error('Error fetching assessments', error);
      });
  }, []);  // Empty dependency array ensures this runs once when the component mounts

  return (
    <div>
      <h2>Assigned Question Papers</h2>
      <table border="1" style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            <th>Title</th>
            <th>Subject</th>
            <th>Description</th>
            <th>Created At</th>
            <th>Duration</th>
          </tr>
        </thead>
        <tbody>
          {assessments.length > 0 ? (
            assessments.map(assessment => (
              <tr key={assessment.id}>
                <td>{assessment.title}</td>
                <td>{assessment.subject}</td>
                <td>{assessment.description}</td>
                <td>{new Date(assessment.created_at).toLocaleDateString()}</td>
                <td>{assessment.duration}</td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="5">No assessments assigned to your college</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export default TpoAssessment;
