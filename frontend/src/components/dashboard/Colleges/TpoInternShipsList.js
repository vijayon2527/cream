import React, { useEffect, useState } from 'react';
import axiosInstance from '../../../utils/axiosInstance';
import DataTable from 'react-data-table-component';

const TpoInternShipsList = () => {
  const [internships, setInternships] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axiosInstance
      .get('/api/companies/companies/internships/')
      .then((res) => {
        setInternships(res.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Error fetching internships:', err);
        setLoading(false);
      });
  }, []);

  const columns = [
    {
      name: "#",
      selector: (_, index) => index + 1,
      width: "60px",
    },
    {
      name: "Title",
      selector: (row) => row.job_title,
      sortable: true,
    },
    {
      name: "Company",
      selector: (row) => row.company_detail?.company || "N/A",
      sortable: true,
    },
    {
      name: "Location",
      selector: (row) => row.job_location,
      sortable: true,
    },
    {
      name: "Qualification",
      selector: (row) => row.qualification,
    },
    {
      name: "Salary",
      selector: (row) => row.salary,
    },
    {
      name: "No. of Positions",
      selector: (row) => row.positions,
    },
    {
      name: "Last Date",
      selector: (row) => row.last_date,
    },
  ];

  return (
    <div className="container py-4">
      <h2 className="mb-4">Recruiter-Created Internships</h2>
      <DataTable
        columns={columns}
        data={internships}
        progressPending={loading}
        pagination
        responsive
        striped
        highlightOnHover
        persistTableHead
      />
    </div>
  );
};

export default TpoInternShipsList;
