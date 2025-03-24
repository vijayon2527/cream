// import React, { useEffect, useState } from "react";
// import axiosInstance from "../../../utils/axiosInstance";
// import "datatables.net-dt/css/dataTables.dataTables.css";
// import "datatables.net";
// import "bootstrap/dist/css/bootstrap.min.css"; // Import Bootstrap styles

// const CompanyCollegeList = () => {
//   const [districts, setDistricts] = useState([]);
//   const [colleges, setColleges] = useState([]);
//   const [courses, setCourses] = useState([]);
//   const [students, setStudents] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");
//   const [view, setView] = useState("colleges"); // "colleges", "courses", "students"
//   const [selectedCollege, setSelectedCollege] = useState(null);
//   const [selectedCourse, setSelectedCourse] = useState(null);
//   const [selectedDistrict, setSelectedDistrict] = useState("");

//  // Fetch districts on initial load
// useEffect(() => {
//   const fetchDistricts = async () => {
//     try {
//       const response = await axiosInstance.get("/api/instutions/districts/");
//       setDistricts(response.data);  // This will be an array of distinct districts
//     } catch (error) {
//       setError("Failed to fetch districts.");
//     }
//   };
//   fetchDistricts();
// }, []);


//   // Fetch colleges filtered by district
//   useEffect(() => {
//     const fetchColleges = async () => {
//       if (selectedDistrict) {
//         setLoading(true);
//         try {
//           const response = await axiosInstance.get(`/api/instutions/colleges/?district=${selectedDistrict}`);
//           setColleges(response.data);
//         } catch (error) {
//           setError("Failed to fetch colleges.");
//         } finally {
//           setLoading(false);
//         }
//       }
//     };

//     fetchColleges();
//   }, [selectedDistrict]);

//   // Fetch courses for the selected college
//   const fetchCourses = async (college) => {
//     setSelectedCollege(college);
//     setLoading(true);
//     try {
//       const response = await axiosInstance.get(`/api/instutions/company_courses/${college.id}/`);
//       setCourses(response.data.courses);
//       setView("courses");
//     } catch (error) {
//       setError("Failed to fetch courses.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const fetchStudents = async (course) => {
//     setSelectedCourse(course);
//     setLoading(true);
//     try {
//       const response = await axiosInstance.get(`/api/students/company/courses/${course.id}/`);
//       setStudents(response.data.students);
//       setView("students");
//     } catch (error) {
//       setError("Failed to fetch students.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Handle back navigation
//   const goBack = () => {
//     if (view === "students") {
//       setView("courses");
//     } else if (view === "courses") {
//       setView("colleges");
//     }
//   };

//   return (
//     <div className="container mt-3">
//       {error && <p className="text-danger">{error}</p>}

//       {/* Back Button */}
//       {view !== "colleges" && (
//         <button className="btn btn-secondary mb-3" onClick={goBack}>
//           Back
//         </button>
//       )}

//       {/* District Dropdown */}
//       <div className="mb-3">
//         <label htmlFor="district">Select District</label>
//         <select
//           id="district"
//           className="form-control"
//           value={selectedDistrict}
//           onChange={(e) => setSelectedDistrict(e.target.value)}
//         >
//           <option value="">-- Select District --</option>
//           {districts.map((district) => (
//             <option key={district.id} value={district}>
//               {district}
//             </option>
//           ))}
//         </select>
//       </div>

//       {/* Colleges Table */}
//       {view === "colleges" && (
//         <table className="display table table-hover table-bordered">
//           <thead className="thead-dark">
//             <tr>
//               <th>ID</th>
//               <th>Name</th>
//               <th>Location</th>
//               <th>Email</th>
//               <th>Phone</th>
//             </tr>
//           </thead>
//           <tbody>
//             {colleges.map((college) => (
//               <tr key={college.id}>
//                 <td>{college.id}</td>
//                 <td>
//                   <span
//                     style={{ cursor: "pointer", color: "blue" }}
//                     onClick={() => fetchCourses(college)}
//                   >
//                     {college.college}
//                   </span>
//                 </td>
//                 <td>{college.address}</td>
//                 <td>{college.spocemail}</td>
//                 <td>{college.phone}</td>
//               </tr>
//             ))}
//           </tbody>
//         </table>
//       )}

//       {/* Courses Table */}
//       {view === "courses" && (
//         <div>
//           <h4>Courses in {selectedCollege?.college}</h4>
//           <table className="table table-hover table-bordered">
//             <thead className="thead-dark">
//               <tr>
//                 <th>ID</th>
//                 <th>Course Name</th>
//                 <th>Course ID</th>
//               </tr>
//             </thead>
//             <tbody>
//               {courses.map((course) => (
//                 <tr key={course.id}>
//                   <td>{course.id}</td>
//                   <td>
//                     <span
//                       style={{ cursor: "pointer", color: "blue" }}
//                       onClick={() => fetchStudents(course)}
//                     >
//                       {course.name}
//                     </span>
//                   </td>
//                   <td>{course.code}</td>
//                 </tr>
//               ))}
//             </tbody>
//           </table>
//         </div>
//       )}

//       {/* Students Table */}
//       {view === "students" && (
//         <div>
//           <h4>Students in {selectedCourse?.name}</h4>
//           <table className="table table-hover table-bordered">
//             <thead className="thead-dark">
//               <tr>
//                 <th>ID</th>
//                 <th>Registration Number</th>
//                 <th>Name</th>
//                 <th>Email</th>
//                 <th>Gender</th>
//                 <th>Date Of Birth</th>
//               </tr>
//             </thead>
//             <tbody>
//               {Array.isArray(students) && students.length > 0 ? (
//                 students.map((student) => (
//                   <tr key={student.id}>
//                     <td>{student.id}</td>
//                     <td>{student.regnumber}</td>
//                     <td>{student.first_name} {student.last_name}</td>
//                     <td>{student.email}</td>
//                     <td>{student.gender}</td>
//                     <td>{student.date_of_birth}</td>
//                   </tr>
//                 ))
//               ) : (
//                 <tr>
//                   <td colSpan="6">No students found</td>
//                 </tr>
//               )}
//             </tbody>
//           </table>
//         </div>
//       )}
//     </div>
//   );
// };

// export default CompanyCollegeList;



// import React, { useEffect, useState } from "react";
// import axiosInstance from "../../../utils/axiosInstance";
// import "datatables.net-dt/css/dataTables.dataTables.css";
// import "datatables.net";
// import "bootstrap/dist/css/bootstrap.min.css"; // Import Bootstrap styles

// const CompanyCollegeList = () => {
//   const [districts, setDistricts] = useState([]);
//   const [colleges, setColleges] = useState([]);
//   const [courses, setCourses] = useState([]);
//   const [students, setStudents] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");
//   const [view, setView] = useState("colleges"); // "colleges", "courses", "students"
//   const [selectedCollege, setSelectedCollege] = useState(null);
//   const [selectedCourse, setSelectedCourse] = useState(null);
//   const [selectedDistrict, setSelectedDistrict] = useState(""); // Default to empty

//   // Fetch districts
//   useEffect(() => {
//     const fetchDistricts = async () => {
//       try {
//         const response = await axiosInstance.get("/api/instutions/districts/");
//         setDistricts(response.data);
//       } catch (error) {
//         setError("Failed to fetch districts.");
//       }
//     };
//     fetchDistricts();
//   }, []);

//   // Fetch all colleges when the component mounts
//   useEffect(() => {
//     const fetchColleges = async () => {
//       setLoading(true);
//       try {
//         const response = await axiosInstance.get("/api/instutions/colleges/");
//         setColleges(response.data);
//       } catch (error) {
//         setError("Failed to fetch colleges.");
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchColleges();
//   }, []);

//   // Fetch colleges based on selected district
//   useEffect(() => {
//     if (selectedDistrict) {
//       setLoading(true);
//       axiosInstance
//         .get(`/api/instutions/colleges/?district=${selectedDistrict}`)
//         .then((response) => {
//           setColleges(response.data);
//         })
//         .catch((error) => {
//           setError("Failed to fetch colleges for the selected district.");
//         })
//         .finally(() => {
//           setLoading(false);
//         });
//     } else {
//       // If no district is selected, show all colleges
//       setLoading(true);
//       axiosInstance
//         .get("/api/instutions/colleges/")
//         .then((response) => {
//           setColleges(response.data);
//         })
//         .catch((error) => {
//           setError("Failed to fetch colleges.");
//         })
//         .finally(() => {
//           setLoading(false);
//         });
//     }
//   }, [selectedDistrict]);

//   // Fetch courses for the selected college
//   const fetchCourses = async (college) => {
//     setSelectedCollege(college);
//     setLoading(true);
//     try {
//       const response = await axiosInstance.get(`/api/instutions/company_courses/${college.id}/`);
//       setCourses(response.data.courses);
//       setView("courses");
//     } catch (error) {
//       setError("Failed to fetch courses.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Fetch students for the selected course
//   const fetchStudents = async (course) => {
//     setSelectedCourse(course);
//     setLoading(true);
//     try {
//       const response = await axiosInstance.get(`/api/students/company/courses/${course.id}/`);
//       if (response.data && Array.isArray(response.data.students)) {
//         setStudents(response.data.students);
//       } else {
//         setError("No students found for this course.");
//       }
//       setView("students");
//     } catch (error) {
//       setError("Failed to fetch students.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Handle back navigation
//   const goBack = () => {
//     if (view === "students") {
//       setView("courses");
//     } else if (view === "courses") {
//       setView("colleges");
//     }
//   };

//   return (
//     <div className="container mt-3">
//       {loading && <p>Loading...</p>}
//       {error && <p className="text-danger">{error}</p>}

//       {view !== "colleges" && (
//         <button className="btn btn-secondary mb-3" onClick={goBack}>
//           Back
//         </button>
//       )}

//       {/* District Dropdown */}
//       <div className="mb-3">
//         <label htmlFor="district">Select District</label>
//         <select
//           id="district"
//           className="form-control"
//           value={selectedDistrict}
//           onChange={(e) => setSelectedDistrict(e.target.value)}
//         >
//           <option value="">-- Select District --</option>
//           {districts.map((district) => (
//             <option key={district} value={district}>
//               {district}
//             </option>
//           ))}
//         </select>
//       </div>

//       {/* Colleges Table - Show all colleges if no district is selected */}
//       <table className="display table table-hover table-bordered">
//         <thead className="thead-dark">
//           <tr>
//             <th>ID</th>
//             <th>Name</th>
//             <th>Location</th>
//             <th>Email</th>
//             <th>Phone</th>
//           </tr>
//         </thead>
//         <tbody>
//           {colleges.map((college) => (
//             <tr key={college.id}>
//               <td>{college.id}</td>
//               <td>
//                 <span
//                   style={{ cursor: "pointer", color: "blue" }}
//                   onClick={() => fetchCourses(college)}
//                 >
//                   {college.college}
//                 </span>
//               </td>
//               <td>{college.address}</td>
//               <td>{college.spocemail}</td>
//               <td>{college.phone}</td>
//             </tr>
//           ))}
//         </tbody>
//       </table>

//       {/* Courses Table */}
//       {view === "courses" && (
//         <div>
//           <h4>Courses in {selectedCollege?.college}</h4>
//           <table className="table table-hover table-bordered">
//             <thead className="thead-dark">
//               <tr>
//                 <th>ID</th>
//                 <th>Course Name</th>
//                 <th>Course ID</th>
//               </tr>
//             </thead>
//             <tbody>
//               {courses.map((course) => (
//                 <tr key={course.id}>
//                   <td>{course.id}</td>
//                   <td>
//                     <span
//                       style={{ cursor: "pointer", color: "blue" }}
//                       onClick={() => fetchStudents(course)}
//                     >
//                       {course.name}
//                     </span>
//                   </td>
//                   <td>{course.code}</td>
//                 </tr>
//               ))}
//             </tbody>
//           </table>
//         </div>
//       )}

//       {/* Students Table */}
//       {view === "students" && (
//         <div>
//           <h4>Students in {selectedCourse?.name}</h4>
//           <table className="table table-hover table-bordered">
//             <thead className="thead-dark">
//               <tr>
//                 <th>ID</th>
//                 <th>Registration Number</th>
//                 <th>Name</th>
//                 <th>Email</th>
//                 <th>Gender</th>
//                 <th>Date Of Birth</th>
//               </tr>
//             </thead>
//             <tbody>
//               {Array.isArray(students) && students.length > 0 ? (
//                 students.map((student) => (
//                   <tr key={student.id}>
//                     <td>{student.id}</td>
//                     <td>{student.regnumber}</td>
//                     <td>{student.first_name} {student.last_name}</td>
//                     <td>{student.email}</td>
//                     <td>{student.gender}</td>
//                     <td>{student.date_of_birth}</td>
//                   </tr>
//                 ))
//               ) : (
//                 <tr>
//                   <td colSpan="4">No students found</td>
//                 </tr>
//               )}
//             </tbody>
//           </table>
//         </div>
//       )}
//     </div>
//   );
// };

// export default CompanyCollegeList;



import React, { useEffect, useState } from "react";
import axiosInstance from "../../../utils/axiosInstance";
import "datatables.net-dt/css/dataTables.dataTables.css";
import "datatables.net";
import "bootstrap/dist/css/bootstrap.min.css"; // Import Bootstrap styles

const CompanyCollegeList = () => {
  const [districts, setDistricts] = useState([]);
  const [colleges, setColleges] = useState([]);
  const [courses, setCourses] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [view, setView] = useState("colleges"); // "colleges", "courses", "students"
  const [selectedCollege, setSelectedCollege] = useState(null);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [selectedDistrict, setSelectedDistrict] = useState(""); // Default to empty

  // Fetch districts on initial load
  useEffect(() => {
    const fetchDistricts = async () => {
      try {
        const response = await axiosInstance.get("/api/instutions/districts/");
        setDistricts(response.data);  // This will be an array of distinct districts
      } catch (error) {
        setError("Failed to fetch districts.");
      }
    };
    fetchDistricts();
  }, []);

  // Fetch colleges based on selected district
  useEffect(() => {
    const fetchColleges = async () => {
      setLoading(true);
      try {
        if (selectedDistrict) {
          // Fetch colleges for the selected district
          const response = await axiosInstance.get(`/api/instutions/colleges/?district=${selectedDistrict}`);
          setColleges(response.data);
        } else {
          // Fetch all colleges if no district is selected
          const response = await axiosInstance.get("/api/instutions/colleges/");
          setColleges(response.data);
        }
      } catch (error) {
        setError("Failed to fetch colleges.");
      } finally {
        setLoading(false);
      }
    };

    fetchColleges();
  }, [selectedDistrict]); // Fetch colleges when selectedDistrict changes

  // Fetch courses for the selected college
  const fetchCourses = async (college) => {
    setSelectedCollege(college);
    setLoading(true);
    try {
      const response = await axiosInstance.get(`/api/instutions/company_courses/${college.id}/`);
      setCourses(response.data.courses);
      setView("courses");
    } catch (error) {
      setError("Failed to fetch courses.");
    } finally {
      setLoading(false);
    }
  };

  // Fetch students for the selected course
  const fetchStudents = async (course) => {
    setSelectedCourse(course);
    setLoading(true);
    try {
      const response = await axiosInstance.get(`/api/students/company/courses/${course.id}/`);
      setStudents(response.data.students);
      setView("students");
    } catch (error) {
      setError("Failed to fetch students.");
    } finally {
      setLoading(false);
    }
  };

  // Handle back navigation
  const goBack = () => {
    if (view === "students") {
      setView("courses");
    } else if (view === "courses") {
      setView("colleges");
    }
  };

  return (
    <div className="container mt-3">
      {error && <p className="text-danger">{error}</p>}

      {/* Back Button */}
      {view !== "colleges" && (
        <button className="btn btn-secondary mb-3" onClick={goBack}>
          Back
        </button>
      )}

      {/* District Dropdown */}
      <div className="mb-3">
        <label htmlFor="district">Select District</label>
        <select
          id="district"
          className="form-control"
          value={selectedDistrict}
          onChange={(e) => setSelectedDistrict(e.target.value)}
        >
          <option value="">-- Select District --</option>
          {districts.map((district) => (
            <option key={district} value={district}>
              {district}
            </option>
          ))}
        </select>
      </div>

      {/* Colleges Table */}
      {view === "colleges" && (
        <table className="display table table-hover table-bordered">
          <thead className="thead-dark">
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Logo</th> {/* Add Logo column */}
              <th>Location</th>
              <th>Email</th>
              <th>Phone</th>
            </tr>
          </thead>
          <tbody>
            {colleges.length > 0 ? (
              colleges.map((college) => (
                <tr key={college.id}>
                  <td>{college.id}</td>
                  <td>
                    <span
                      style={{ cursor: "pointer", color: "blue" }}
                      onClick={() => fetchCourses(college)}
                    >
                      {college.college}
                    </span>
                  </td>
                  <td>
                    {/* Display Logo Image in Circle */}
                    {college.logo ? (
                      <img
                        src={college.logo}  // Assuming 'logo' contains the URL
                        alt={college.college}
                        style={{
                          width: '70px',
                          height: '70px',
                          objectFit: 'cover',
                          borderRadius: '70%', // This will make the logo circular
                        }}
                      />
                    ) : (
                      <span>No Logo</span>
                    )}
                  </td>
                  <td>{college.address}</td>
                  <td>{college.spocemail}</td>
                  <td>{college.phone}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6">No colleges available</td>
              </tr>
            )}
          </tbody>
        </table>
      )}

      {/* Courses Table */}
      {view === "courses" && (
        <div>
          <h4>Courses in {selectedCollege?.college}</h4>
          <table className="table table-hover table-bordered">
            <thead className="thead-dark">
              <tr>
                <th>ID</th>
                <th>Course Name</th>
                <th>Course ID</th>
              </tr>
            </thead>
            <tbody>
              {courses.length > 0 ? (
                courses.map((course) => (
                  <tr key={course.id}>
                    <td>{course.id}</td>
                    <td>
                      <span
                        style={{ cursor: "pointer", color: "blue" }}
                        onClick={() => fetchStudents(course)}
                      >
                        {course.name}
                      </span>
                    </td>
                    <td>{course.code}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="3">No courses available</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Students Table */}
      {view === "students" && (
        <div>
          <h4>Students in {selectedCourse?.name}</h4>
          <table className="table table-hover table-bordered">
            <thead className="thead-dark">
              <tr>
                <th>ID</th>
                <th>Registration Number</th>
                <th>Name</th>
                <th>Email</th>
                <th>Gender</th>
                <th>Date Of Birth</th>
              </tr>
            </thead>
            <tbody>
              {students.length > 0 ? (
                students.map((student) => (
                  <tr key={student.id}>
                    <td>{student.id}</td>
                    <td>{student.regnumber}</td>
                    <td>{student.first_name} {student.last_name}</td>
                    <td>{student.email}</td>
                    <td>{student.gender}</td>
                    <td>{student.date_of_birth}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6">No students found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default CompanyCollegeList;
