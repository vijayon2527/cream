import React, { useEffect, useState } from "react";
import axiosInstance from "../../../utils/axiosInstance";
import "datatables.net-dt/css/dataTables.dataTables.css";
import "datatables.net";
import "bootstrap/dist/css/bootstrap.min.css"; // Import Bootstrap styles

const CompanyCollegeList = () => {
  const [colleges, setColleges] = useState([]);
  const [courses, setCourses] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [view, setView] = useState("colleges"); // "colleges", "courses", "students"
  const [selectedCollege, setSelectedCollege] = useState(null);
  const [selectedCourse, setSelectedCourse] = useState(null);

  // Fetch colleges on initial load
  useEffect(() => {
    const fetchColleges = async () => {
      try {
        const response = await axiosInstance.get("/api/instutions/colleges/");
        setColleges(response.data);
      } catch (error) {
        setError("Failed to fetch colleges.");
      } finally {
        setLoading(false);
      }
    };
    fetchColleges();
  }, []);

  // Fetch courses for the selected college
  const fetchCourses = async (college) => {
    setSelectedCollege(college);
    setLoading(true);
    try {
      // Include the college ID in the URL
      const response = await axiosInstance.get(`/api/instutions/company_courses/${college.id}/`);
      setCourses(response.data.courses);
      setView("courses");
    } catch (error) {
      setError("Failed to fetch courses.");
    } finally {
      setLoading(false);
    }
  };

  const fetchStudents = async (course) => {
    setSelectedCourse(course);
    setLoading(true);
    try {
        const response = await axiosInstance.get(`/api/students/company/courses/${course.id}/`);
        
        // Ensure you access the 'students' key from the response
        if (response.data && Array.isArray(response.data.students)) {
            setStudents(response.data.students);  // Set the students array
        } else {
            setError("No students found for this course.");
        }
        setView("students"); // Switch to students view
    } catch (error) {
        setError("Failed to fetch students.");
    } finally {
        setLoading(false);
    }
};


  // Handle the "back" navigation
  const goBack = () => {
    if (view === "students") {
      setView("courses");
    } else if (view === "courses") {
      setView("colleges");
    }
  };

  return (
    <div className="container mt-3">
      {loading && <p>Loading...</p>}
      {error && <p className="text-danger">{error}</p>}

      {view !== "colleges" && (
        <button className="btn btn-secondary mb-3" onClick={goBack}>
          Back
        </button>
      )}

      {/* Colleges Table */}
      {view === "colleges" && (
        <table className="display table table-hover table-bordered">
          <thead className="thead-dark">
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Location</th>
              <th>Email</th>
              <th>Phone</th>
            </tr>
          </thead>
          <tbody>
            {colleges.map((college) => (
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
                <td>{college.address}</td>
                <td>{college.spocemail}</td>
                <td>{college.phone}</td>
              </tr>
            ))}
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
              {courses.map((course) => (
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
              ))}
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
              {Array.isArray(students) && students.length > 0 ? (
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
                  <td colSpan="4">No students found</td>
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
