// import React, { useEffect, useState } from "react";
// import axiosInstance from "../../../utils/axiosInstance";
// import "bootstrap/dist/css/bootstrap.min.css";
// import $ from "jquery";
// import "datatables.net-dt/css/dataTables.dataTables.css";
// import "datatables.net";

// const CompanyCollegeList = () => {
//   const [districts, setDistricts] = useState([]);
//   const [colleges, setColleges] = useState([]);
//   const [filteredColleges, setFilteredColleges] = useState([]);
//   const [courses, setCourses] = useState([]);
//   const [students, setStudents] = useState([]);
//   const [view, setView] = useState("colleges");
//   const [selectedCollege, setSelectedCollege] = useState(null);
//   const [selectedCourse, setSelectedCourse] = useState(null);
//   const [selectedDistrict, setSelectedDistrict] = useState("");

//   useEffect(() => {
//     const fetchDistricts = async () => {
//       try {
//         const response = await axiosInstance.get("/api/instutions/districts/");
//         setDistricts(response.data);
//       } catch (error) {
//         console.error("Failed to fetch districts.");
//       }
//     };
//     fetchDistricts();
//   }, []);

//   useEffect(() => {
//     const fetchColleges = async () => {
//       try {
//         const response = await axiosInstance.get("/api/instutions/colleges/");
//         setColleges(response.data);
//         setFilteredColleges(response.data);
//       } catch (error) {
//         console.error("Failed to fetch colleges.");
//       }
//     };
//     fetchColleges();
//   }, []);

//   useEffect(() => {
//     if (selectedDistrict) {
//       setFilteredColleges(colleges.filter(college => college.district === selectedDistrict));
//     } else {
//       setFilteredColleges(colleges);
//     }
//   }, [selectedDistrict, colleges]);

//   const fetchCourses = async (college) => {
//     setSelectedCollege(college);
//     try {
//       const response = await axiosInstance.get(`/api/instutions/company_courses/${college.id}/`);
//       setCourses(response.data.courses);
//       setView("courses");
//       setTimeout(() => $("#coursesTable").DataTable(), 0);
//     } catch (error) {
//       console.error("Failed to fetch courses.");
//     }
//   };

//   const fetchStudents = async (course) => {
//     setSelectedCourse(course);
//     try {
//       const response = await axiosInstance.get(`/api/students/company/courses/${course.id}/`);
//       setStudents(response.data.students);
//       setView("students");
//       setTimeout(() => $("#studentsTable").DataTable(), 0);
//     } catch (error) {
//       console.error("Failed to fetch students.");
//     }
//   };

//   const goBack = () => {
//     if (view === "students") {
//       setView("courses");
//     } else if (view === "courses") {
//       setView("colleges");
//     }
//   };

//   return (
//     <div className="container mt-3">
//       {view !== "colleges" && (
//         <button className="btn btn-secondary mb-3" onClick={goBack}>
//           Back
//         </button>
//       )}

//       {view === "colleges" && (
//         <div className="mb-3">
//           <label className="form-label">Select District</label>
//           <select className="form-select" value={selectedDistrict} onChange={(e) => setSelectedDistrict(e.target.value)}>
//             <option value="">-- Select District --</option>
//             {districts.map((district) => (
//               <option key={district} value={district}>{district}</option>
//             ))}
//           </select>
//         </div>
//       )}

//       {view === "colleges" && (
//         <div className="row row-cols-1 row-cols-md-3 g-4">
//           {filteredColleges.map((college) => (
//             <div key={college.id} className="col">
//               <div className="card shadow-lg border-0 text-center p-3" onClick={() => fetchCourses(college)} style={{ cursor: "pointer", borderRadius: "15px", height: "250px" }}>
//                 <img
//                   src={college.logo || "placeholder.jpg"}
//                   alt={college.college}
//                   className="card-img-top rounded-circle mx-auto"
//                   style={{ width: "120px", height: "120px", objectFit: "cover" }}
//                 />
//                 <div className="card-body d-flex align-items-center justify-content-center">
//                   <h6 className="card-title text-primary fw-bold">{college.college}</h6>
//                 </div>
//               </div>
//             </div>
//           ))}
//         </div>
//       )}

//       {view === "courses" && (
//         <div>
//           <h4 className="mb-3 text-center">Courses in {selectedCollege?.college}</h4>
//           <table id="coursesTable" className="display table table-striped table-bordered">
//             <thead className="text-start">
//               <tr>
//                 <th>ID</th>
//                 <th>Course Name</th>
//                 <th>Course Code</th>
//               </tr>
//             </thead>
//             <tbody>
//               {courses.map((course) => (
//                 <tr key={course.id} >
//                   <td>{course.id}</td>
//                   <td onClick={() => fetchStudents(course)} style={{ cursor: "pointer", color: "blue" }}>{course.name}</td>
//                   <td>{course.code}</td>
//                 </tr>
//               ))}
//             </tbody>
//           </table>
//         </div>
//       )}

//       {view === "students" && (
//               <div>
//                 <h4 className="mb-3 text-center">Students in {selectedCourse?.name}</h4>
//                 <table id="studentsTable" className="display table table-striped table-bordered">
//                   <thead className="text-start">
//                     <tr>
//                       <th>ID</th>
//                       <th>Register Number</th>
//                       <th>Name</th>
//                     </tr>
//                   </thead>
//                   <tbody>
//                     {students.map((student, index) => (
//                       <tr key={student.id}>
//                         <td>{index + 1}</td>
//                         <td>{student.regnumber}</td>
//                         <td>{student.first_name} {student.last_name}</td>
//                       </tr>
//                     ))}
//                   </tbody>
//                 </table>
//               </div>
//             )}
//           </div>
//         );
//       };


// export default CompanyCollegeList;


import React, { useEffect, useState } from "react";
import axiosInstance from "../../../utils/axiosInstance";
import "bootstrap/dist/css/bootstrap.min.css";
import $ from "jquery";
import "datatables.net-dt/css/dataTables.dataTables.css";
import "datatables.net";

const CompanyCollegeList = () => {
  const [districts, setDistricts] = useState([]);
  const [colleges, setColleges] = useState([]);
  const [filteredColleges, setFilteredColleges] = useState([]);
  const [courses, setCourses] = useState([]);
  const [students, setStudents] = useState([]);
  const [view, setView] = useState("colleges");
  const [selectedCollege, setSelectedCollege] = useState(null);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [selectedDistrict, setSelectedDistrict] = useState("");

  useEffect(() => {
    const fetchDistricts = async () => {
      try {
        const response = await axiosInstance.get("/api/instutions/districts/");
        setDistricts(response.data);
      } catch (error) {
        console.error("Failed to fetch districts.");
      }
    };
    fetchDistricts();
  }, []);

  useEffect(() => {
    const fetchColleges = async () => {
      try {
        const response = await axiosInstance.get("/api/instutions/colleges/");
        setColleges(response.data);
        setFilteredColleges(response.data);
      } catch (error) {
        console.error("Failed to fetch colleges.");
      }
    };
    fetchColleges();
  }, []);

  useEffect(() => {
    if (selectedDistrict) {
      setFilteredColleges(colleges.filter(college => college.district === selectedDistrict));
    } else {
      setFilteredColleges(colleges);
    }
  }, [selectedDistrict, colleges]);

  const fetchCourses = async (college) => {
    setSelectedCollege(college);
    try {
      const response = await axiosInstance.get(`/api/instutions/company_courses/${college.id}/`);
      setCourses(response.data.courses);
      setView("courses");
      setTimeout(() => $("#coursesTable").DataTable(), 0);
    } catch (error) {
      console.error("Failed to fetch courses.");
    }
  };

  const fetchStudents = async (course) => {
    setSelectedCourse(course);
    try {
      const response = await axiosInstance.get(`/api/students/company/courses/${course.id}/`);
      setStudents(response.data.students);
      setView("students");
      setTimeout(() => $("#studentsTable").DataTable(), 0);
    } catch (error) {
      console.error("Failed to fetch students.");
    }
  };

  const goBack = () => {
    if (view === "students") {
      setView("courses");
    } else if (view === "courses") {
      setView("colleges");
    }
  };

  return (
    <div className="container mt-3">
      {view !== "colleges" && (
        <button className="btn btn-secondary mb-3" onClick={goBack}>
          Back
        </button>
      )}

      {view === "colleges" && (
        <div className="mb-3">
          <label className="form-label">Select District</label>
          <select className="form-select" value={selectedDistrict} onChange={(e) => setSelectedDistrict(e.target.value)}>
            <option value="">-- Select District --</option>
            {districts.map((district) => (
              <option key={district} value={district}>{district}</option>
            ))}
          </select>
        </div>
      )}

        {view === "colleges" && (
                <div className="row row-cols-1 row-cols-md-3 g-4">
                  {filteredColleges.map((college) => (
                    <div key={college.id} className="col">
                      <div className="card shadow-lg border-0 p-3 text-center d-flex align-items-center justify-content-center position-relative" 
                          onClick={() => fetchCourses(college)} 
                          style={{ cursor: "pointer", borderRadius: "15px", height: "250px", width: "250px", backgroundImage: `url(${college.logo || "placeholder.jpg"})`, backgroundSize: "cover", backgroundPosition: "center", border: "none" }}>
                        <div className="position-absolute bottom-0 start-50 translate-middle-x p-1 text-white">
                          <strong>{college.college}</strong>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

      {view === "courses" && (
        <div>
          <h4 className="mb-3 text-center">Courses in {selectedCollege?.college}</h4>
          <table id="coursesTable" className="display table table-striped table-bordered">
            <thead className="text-start">
              <tr>
                <th>ID</th>
                <th>Course Name</th>
                <th>Course Code</th>
              </tr>
            </thead>
            <tbody>
              {courses.map((course) => (
                <tr key={course.id}>
                  <td>{course.id}</td>
                  <td onClick={() => fetchStudents(course)} style={{ cursor: "pointer", color: "blue" }}>{course.name}</td>
                  <td>{course.code}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {view === "students" && (
        <div>
          <h4 className="mb-3 text-center">Students in {selectedCourse?.name}</h4>
          <table id="studentsTable" className="display table table-striped table-bordered">
            <thead className="text-start">
              <tr>
                <th>ID</th>
                <th>Register Number</th>
                <th>Name</th>
              </tr>
            </thead>
            <tbody>
              {students.map((student, index) => (
                <tr key={student.id}>
                  <td>{index + 1}</td>
                  <td>{student.regnumber}</td>
                  <td>{student.first_name} {student.last_name}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default CompanyCollegeList;
