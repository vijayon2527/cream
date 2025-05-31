import React, { useState, useEffect } from 'react';
import axiosInstance from '../utils/axiosInstance';

const CompanyList = () => {
  const [companies, setCompanies] = useState([]); // Set default to empty array

  useEffect(() => {
    // Fetching company data (replace with actual API endpoint)
    axiosInstance.get('/api/companies/') 
      .then((response) => {
        if (Array.isArray(response.data)) {
          setCompanies(response.data);  // Only set if it's an array
        } else {
          console.error('Invalid data format', response.data);
        }
      })
      .catch((error) => {
        console.error('Error fetching company data:', error);
      });
  }, []);

  return (
    <div className="container py-5">
      <div className="row">
        {/* Check if companies is an array before rendering */}
        {Array.isArray(companies) && companies.length > 0 ? (
          companies.map((company) => (
            <div key={company.id} className="col-md-4 mb-4">
              <div className="card shadow-sm">
                {/* Company Logo */}
                <img
                  src={company.logo}
                  className="card-img-top zoom-logo"
                  alt={`${company.company} logo`}
                  style={{ height: '200px', objectFit: 'cover' }}
                />
                <div className="card-body d-flex flex-column">
                  {/* Company Name */}
                  <h5 className="card-title text-primary">{company.company}</h5>
                  <p className="card-text">
                    <strong>Recruiter:</strong> {company.recruiter}
                  </p>
                  <p className="card-text">
                    <strong>Business:</strong> {company.business}
                  </p>
                  <p className="card-text">
                    <strong>Location:</strong> {company.city}, {company.state}
                  </p>
                  <p className="card-text">
                    <strong>Contact:</strong> {company.mobile} |{' '}
                    <a href={`mailto:${company.recruiter_email}`} className="text-decoration-none">
                      {company.recruiter_email}
                    </a>
                  </p>
                  <p className="card-text">
                    <strong>Address:</strong> {company.address}
                  </p>
                  <p className="card-text">
                    <strong>Date:</strong> {new Date(company.date).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </div>
          ))
        ) : (
          <p>No companies available at the moment.</p>
        )}
      </div>
    </div>
  );
};

export default CompanyList;
