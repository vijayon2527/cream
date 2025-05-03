// import React, { useEffect, useState } from 'react';
// import { Link } from 'react-router-dom';
// import axiosInstance from '../utils/axiosInstance';

// const InternshipList = () => {
//   const [internships, setInternships] = useState([]);
//   const [selectedInternship, setSelectedInternship] = useState(null);
//   const [filters, setFilters] = useState({
//     job_title: '',
//     skills: '',
//     job_location: '',
//   });

//   const fetchInternships = () => {
//     const params = new URLSearchParams();

//     if (filters.job_title) params.append('job_title', filters.job_title);
//     if (filters.skills) params.append('skills', filters.skills);
//     if (filters.job_location) params.append('job_location', filters.job_location);

//     axiosInstance
//       .get(`/api/companies/companies/internships/?${params.toString()}`)
//       .then(res => setInternships(res.data))
//       .catch(err => console.error('Error fetching internships:', err));
//   };

//   useEffect(() => {
//     fetchInternships();
//   }, []);

//   const handleInputChange = (e) => {
//     setFilters({ ...filters, [e.target.name]: e.target.value });
//   };

//   const handleSearch = (e) => {
//     e.preventDefault();
//     fetchInternships();
//   };

//   return (
//     <div className="container py-5">
//       <h2 className="text-center mb-4">Internships</h2>

//       {/* Search Form */}
//       <form onSubmit={handleSearch} className="mb-4 row g-2">
//         <div className="col-md-3">
//           <input
//             type="text"
//             name="job_title"
//             className="form-control"
//             placeholder="Job Title"
//             value={filters.job_title}
//             onChange={handleInputChange}
//           />
//         </div>
//         <div className="col-md-3">
//           <input
//             type="text"
//             name="skills"
//             className="form-control"
//             placeholder="Skills (e.g., React)"
//             value={filters.skills}
//             onChange={handleInputChange}
//           />
//         </div>
//         <div className="col-md-3">
//           <input
//             type="text"
//             name="job_location"
//             className="form-control"
//             placeholder="Location"
//             value={filters.job_location}
//             onChange={handleInputChange}
//           />
//         </div>
//         <div className="col-md-3 d-grid">
//           <button type="submit" className="btn btn-primary">Search</button>
//         </div>
//       </form>

//       <div className="row">
//         <div className="col-md-7">
//           {internships.length === 0 ? (
//             <p className="text-muted">No internships available.</p>
//           ) : (
//             <div className="row">
//               {internships.map((internship) => (
//                 <div key={internship.id} className="col-md-6 mb-4">
//                   <div className="card h-100 shadow-sm border-0">
//                     <div className="card-body d-flex flex-column">
//                       <h5 className="card-title text-primary fw-bold">{internship.job_title}</h5>
//                       <h6 className="text-muted mb-2">{internship.company_detail?.company}</h6>
//                       <p><strong>Salary:</strong> ₹{internship.salary}</p>

//                       <button
//                         onClick={() => setSelectedInternship(internship)}
//                         className="btn btn-outline-secondary btn-sm mt-auto"
//                       >
//                         Details
//                       </button>
//                     </div>
//                   </div>
//                 </div>
//               ))}
//             </div>
//           )}
//         </div>

//         {/* Enlarged Details Card */}
//         <div className="col-md-5">
//           {selectedInternship && (
//             <div className="card shadow border-info p-4">
//               <h4 className="text-info mb-3">{selectedInternship.job_title}</h4>
//               <p><strong>Company:</strong> {selectedInternship.company_detail?.company}</p>
//               <p><strong>Job Code:</strong> {selectedInternship.job_code}</p>
//               <p><strong>Qualification:</strong> {selectedInternship.qualification}</p>
//               <p><strong>Skills:</strong> {selectedInternship.skills}</p>
//               <p><strong>Experience:</strong> {selectedInternship.experience} years</p>
//               <p><strong>Positions:</strong> {selectedInternship.positions}</p>
//               <p><strong>Selection Mode:</strong> {selectedInternship.selection_mode}</p>
//               <p><strong>Location:</strong> {selectedInternship.job_location}</p>
//               <p><strong>Last Date:</strong> {selectedInternship.last_date}</p>
//               <div
//                 className="mb-3"
//                 dangerouslySetInnerHTML={{ __html: selectedInternship.job_description }}
//               />

//               <Link
//                 to={`/apply/${selectedInternship.id}`}
//                 className="btn btn-success w-100"
//               >
//                 Apply Job
//               </Link>
//             </div>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// };

// export default InternshipList;



import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axiosInstance from '../utils/axiosInstance';

const InternshipList = () => {
  const [internships, setInternships] = useState([]);
  const [selectedInternship, setSelectedInternship] = useState(null);
  const [filters, setFilters] = useState({
    job_title: '',
    skills: '',
    job_location: '',
  });

  const fetchInternships = () => {
    const params = new URLSearchParams();
    if (filters.job_title) params.append('job_title', filters.job_title);
    if (filters.skills) params.append('skills', filters.skills);
    if (filters.job_location) params.append('job_location', filters.job_location);

    axiosInstance
      .get(`/api/companies/companies/internships/?${params.toString()}`)
      .then(res => {
        setInternships(res.data);
        if (res.data.length > 0) {
          setSelectedInternship(res.data[0]); // Show first internship by default
        } else {
          setSelectedInternship(null); // Clear if no internships
        }
      })
      .catch(err => console.error('Error fetching internships:', err));
  };

  useEffect(() => {
    fetchInternships();
  }, []);

  const handleInputChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchInternships();
  };

  return (
    <div className="container-fluid py-4">
      {/* Search Form */}
      <form onSubmit={handleSearch} className="row mb-4 g-2">
        <div className="col-md-3">
          <input
            type="text"
            name="job_title"
            className="form-control"
            placeholder="Job Title"
            value={filters.job_title}
            onChange={handleInputChange}
          />
        </div>
        <div className="col-md-3">
          <input
            type="text"
            name="skills"
            className="form-control"
            placeholder="Skills"
            value={filters.skills}
            onChange={handleInputChange}
          />
        </div>
        <div className="col-md-3">
          <input
            type="text"
            name="job_location"
            className="form-control"
            placeholder="Location"
            value={filters.job_location}
            onChange={handleInputChange}
          />
        </div>
        <div className="col-md-3 d-grid">
          <button type="submit" className="btn btn-primary">Search</button>
        </div>
      </form>

      {/* Main Layout */}
      <div className="row" style={{ height: 'calc(100vh - 200px)' }}>
        {/* Left Pane - Internship List */}
        <div className="col-md-5 border-end overflow-auto" style={{ height: '100%' }}>
          {internships.length === 0 ? (
            <p className="text-muted px-3">No internships available.</p>
          ) : (
            internships.map((internship) => (
              <div
                key={internship.id}
                className={`p-3 border-bottom ${selectedInternship?.id === internship.id ? 'bg-light border-start border-primary' : ''}`}
                onClick={() => setSelectedInternship(internship)}
                style={{ cursor: 'pointer', transition: 'background 0.3s ease' }}
              >
                <h6 className="fw-bold text-primary mb-1">{internship.job_title}</h6>
                <small className="text-muted d-block mb-1">{internship.company_detail?.company}</small>
                <small className="d-block"><strong>Location:</strong> {internship.job_location}</small>
                <small className="text-muted"><strong>Skills:</strong> {internship.skills}</small>
              </div>
            ))
          )}
        </div>

        {/* Right Pane - Internship Details */}
        <div className="col-md-7 overflow-auto" style={{ height: '100%' }}>
          {selectedInternship ? (
            <div className="p-4">
              <h4 className="text-dark mb-3">{selectedInternship.job_title}</h4>
              <p><strong>Company:</strong> {selectedInternship.company_detail?.company}</p>
              <p><strong>Qualification:</strong> {selectedInternship.qualification}</p>
              <p><strong>Skills:</strong> {selectedInternship.skills}</p>
              <p><strong>Experience:</strong> {selectedInternship.experience} years</p>
              <p><strong>Positions:</strong> {selectedInternship.positions}</p>
              <p><strong>Selection Mode:</strong> {selectedInternship.selection_mode}</p>
              <p><strong>Location:</strong> {selectedInternship.job_location}</p>
              <p><strong>Last Date:</strong> {selectedInternship.last_date}</p>
              <div
                className="mb-3"
                dangerouslySetInnerHTML={{ __html: selectedInternship.job_description }}
              />
              <Link
                to={`/apply/${selectedInternship.id}`}
                className="btn btn-success w-100"
              >
                Apply Now
              </Link>
            </div>
          ) : (
            <div className="d-flex align-items-center justify-content-center h-100 text-muted">
              <p>Select an internship to view details.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default InternshipList;
