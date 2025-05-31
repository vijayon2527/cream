import React, { useState, useEffect } from 'react';
import axiosInstance from '../utils/axiosInstance';

const CollegeList = () => {
  const [colleges, setColleges] = useState([]); // Default to empty array
  const [selectedCollege, setSelectedCollege] = useState(null); // Track selected college

  useEffect(() => {
    // Fetching college data (replace with actual API endpoint)
    axiosInstance.get('/api/instutions/colleges/')
      .then((response) => {
        if (Array.isArray(response.data)) {
          setColleges(response.data);  // Only set if it's an array
        } else {
          console.error('Invalid data format', response.data);
        }
      })
      .catch((error) => {
        console.error('Error fetching college data:', error);
      });
  }, []);

  const handleLogoClick = (college) => {
    // Toggle between showing and hiding the college details
    setSelectedCollege(selectedCollege?.collegeid === college.collegeid ? null : college);
  };

  return (
    <div className="container py-5">
      <h2 className="text-center mb-4">Colleges</h2>
      <div className="row">
        {Array.isArray(colleges) && colleges.length > 0 ? (
          colleges.map((college) => (
            <div key={college.collegeid} className="col-md-4 mb-4">
              <div className="card shadow-sm">
                {/* College Logo with Name */}
                <div
                  className="card-header text-center"
                  style={{ cursor: 'pointer' }}
                  onClick={() => handleLogoClick(college)}
                >
                  <img
                    src={college.logo}
                    className="img-fluid zoom-logo"
                    alt={`${college.college} logo`}
                    style={{ height: '150px', objectFit: 'contain' }}
                  />
                  <h5 className="mt-2">{college.college}</h5>
                </div>

                {/* If this college is selected, show the details */}
                {selectedCollege?.collegeid === college.collegeid && (
                  <div className="card-body">
                    <p><strong>Affiliation:</strong> {college.affiliation}</p>
                    <p><strong>University:</strong> {college.university}</p>
                    <p><strong>Head:</strong> {college.head}</p>
                    <p><strong>Location:</strong> {college.city}, {college.state}</p>
                    <p><strong>Phone:</strong> {college.phone} |{' '}
                      <a href={`mailto:${college.spocemail}`} className="text-decoration-none">
                        {college.spocemail}
                      </a>
                    </p>
                    <p><strong>Address:</strong> {college.address}</p>
                    <p><strong>Started In:</strong> {college.startedin}</p>
                  </div>
                )}
              </div>
            </div>
          ))
        ) : (
          <p>No colleges available at the moment.</p>
        )}
      </div>
    </div>
  );
};

export default CollegeList;
