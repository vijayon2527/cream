// import React, { useState, useEffect } from "react";
// import Select from "react-select";
// import {
//   CCardBody,
//   CForm,
//   CFormInput,
//   CButton,
//   CAlert,
//   CInputGroup,
//   CInputGroupText,
//   CFormTextarea,
//   CRow,
//   CCol,
// } from "@coreui/react";
// import { cilUser, cilPhone, cilEnvelopeOpen, cilCalendar, cilEducation } from "@coreui/icons";
// import CIcon from "@coreui/icons-react";
// import { toast } from "react-toastify";
// import axiosInstance from "../../../utils/axiosInstance";

// const notify = (message) => toast(message);

// const CreateStudent = ({ onStudentCreated, onClose }) => {
//   const [student, setStudent] = useState({
//     regnumber: "",
//     firstname: "",
//     lastname: "",
//     birthdate: "",
//     gender: "",
//     qualification: "",
//     specialization: "",
//     adhaar: "",
//     mobile: "",
//     email: "",
//     college: "",
//     course: "",
//   });

//   const [colleges, setColleges] = useState([]);
//   const [courses, setCourses] = useState([]);
//   const [message, setMessage] = useState("");
//   const [error, setError] = useState("");
//   const [validated, setValidated] = useState(false);

//   useEffect(() => {
//     const fetchColleges = async () => {
//       try {
//         const response = await axiosInstance.get("/api/colleges/");
//         setColleges(response.data);
//       } catch (err) {
//         console.error("Error fetching colleges:", err);
//       }
//     };

//     const fetchCourses = async () => {
//       try {
//         const response = await axiosInstance.get("/api/courses/");
//         setCourses(response.data);
//       } catch (err) {
//         console.error("Error fetching courses:", err);
//       }
//     };

//     fetchColleges();
//     fetchCourses();
//   }, []);

//   const handleChange = (e) => {
//     const { name, value } = e.target;
//     setStudent({ ...student, [name]: value });
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     const form = e.currentTarget;

//     if (form.checkValidity() === false) {
//       e.stopPropagation();
//       setValidated(true);
//       return;
//     }

//     try {
//       const response = await axiosInstance.post("/api/students/", student);
//       notify("Student created successfully!");
//       onStudentCreated(response.data);
//       onClose();
//       setMessage("Student created successfully!");
//       setError("");
//       setStudent({
//         regnumber: "",
//         firstname: "",
//         lastname: "",
//         birthdate: "",
//         gender: "",
//         qualification: "",
//         specialization: "",
//         adhaar: "",
//         mobile: "",
//         email: "",
//         college: "",
//         course: "",
//       });
//     } catch (err) {
//       console.error("Error submitting form:", err);
//       setError("Failed to create student.");
//     }
//   };

//   return (
//     <CCardBody>
//       {message && <CAlert color="success">{message}</CAlert>}
//       {error && <CAlert color="danger">{error}</CAlert>}
//       <CForm onSubmit={handleSubmit} noValidate validated={validated}>
//         <CRow>
//           <CCol md={6}>
//             <CInputGroup className="mb-3">
//               <CInputGroupText>
//                 <CIcon icon={cilUser} />
//               </CInputGroupText>
//               <CFormInput type="text" placeholder="First Name" name="firstname" value={student.firstname} onChange={handleChange} required />
//             </CInputGroup>
//             <CInputGroup className="mb-3">
//               <CInputGroupText>
//                 <CIcon icon={cilUser} />
//               </CInputGroupText>
//               <CFormInput type="text" placeholder="Last Name" name="lastname" value={student.lastname} onChange={handleChange} required />
//             </CInputGroup>
//             <CInputGroup className="mb-3">
//               <CInputGroupText>
//                 <CIcon icon={cilCalendar} />
//               </CInputGroupText>
//               <CFormInput type="date" placeholder="Birthdate" name="birthdate" value={student.birthdate} onChange={handleChange} required />
//             </CInputGroup>
//             <Select className="mb-3" options={colleges.map(college => ({ value: college.id, label: college.name }))} onChange={(e) => setStudent({ ...student, college: e.value })} placeholder="Select College" />
//             <Select className="mb-3" options={courses.map(course => ({ value: course.id, label: course.name }))} onChange={(e) => setStudent({ ...student, course: e.value })} placeholder="Select Course" />
//           </CCol>
//           <CCol md={6}>
//             <CInputGroup className="mb-3">
//               <CInputGroupText>
//                 <CIcon icon={cilPhone} />
//               </CInputGroupText>
//               <CFormInput type="tel" placeholder="Mobile" name="mobile" value={student.mobile} onChange={handleChange} required />
//             </CInputGroup>
//             <CInputGroup className="mb-3">
//               <CInputGroupText>
//                 <CIcon icon={cilEnvelopeOpen} />
//               </CInputGroupText>
//               <CFormInput type="email" placeholder="Email" name="email" value={student.email} onChange={handleChange} required />
//             </CInputGroup>
//           </CCol>
//         </CRow>
//         <CButton type="submit" color="info" className="w-100">
//           Create Student
//         </CButton>
//       </CForm>
//     </CCardBody>
//   );
// };

// export default CreateStudent;


// import React, { useState, useEffect } from "react";
// import Select from "react-select";
// import {
//   CCardBody,
//   CForm,
//   CFormInput,
//   CButton,
//   CAlert,
//   CInputGroup,
//   CInputGroupText,
//   CRow,
//   CCol,
// } from "@coreui/react";
// import { cilUser, cilPhone, cilEnvelopeOpen, cilCalendar } from "@coreui/icons";
// import CIcon from "@coreui/icons-react";
// import { toast } from "react-toastify";
// import axiosInstance from "../../../utils/axiosInstance";

// const notify = (message) => toast(message);

// const CreateStudent = ({ onStudentCreated, onClose }) => {
//   const [student, setStudent] = useState({
//     regnumber: "",
//     firstname: "",
//     lastname: "",
//     birthdate: "",
//     gender: "",
//     qualification: "",
//     specialization: "",
//     adhaar: "",
//     mobile: "",
//     email: "",
//     college: null,
//     course: null,
//   });

//   const [colleges, setColleges] = useState([]);
//   const [courses, setCourses] = useState([]);
//   const [loadingColleges, setLoadingColleges] = useState(true);
//   const [loadingCourses, setLoadingCourses] = useState(false);
//   const [message, setMessage] = useState("");
//   const [error, setError] = useState("");
//   const [validated, setValidated] = useState(false);

//   // ✅ Fetch all colleges on component mount
//   useEffect(() => {
//     const fetchColleges = async () => {
//       try {
//         const response = await axiosInstance.get("/api/instutions/colleges/");
//         console.log("Fetched Colleges:", response.data); // Debugging output
  
//         if (Array.isArray(response.data)) {
//           const formattedColleges = response.data.map((college) => ({
//             value: college.id,
//             label: college.name,
//           }));
//           setColleges(formattedColleges);
//         } else {
//           console.warn("Unexpected API response format:", response.data);
//         }
//       } catch (err) {
//         console.error("Error fetching colleges:", err.response?.data || err.message);
//       }
//     };
  
//     fetchColleges();
//   }, []);  

//   // ✅ Fetch only available courses when a college is selected
//   const handleCollegeChange = async (selectedOption) => {
//     if (!selectedOption) return;

//     const collegeId = selectedOption.value;
//     setStudent((prev) => ({ ...prev, college: selectedOption, course: null }));
//     setCourses([]);
//     setLoadingCourses(true);

//     try {
//       const response = await axiosInstance.get(`/api/instutions/colleges/${collegeId}/`);
//       console.log("Selected College Data:", response.data);

//       // ✅ Extract available courses correctly
//       let availableCourses = response.data.available_courses;
      
//       if (!Array.isArray(availableCourses)) {
//         console.warn("Expected available_courses to be an array, received:", availableCourses);
//         availableCourses = [];
//       }

//       // ✅ Map courses correctly for react-select
//       const formattedCourses = availableCourses.map((course) => ({
//         value: course.id,
//         label: course.name,
//       }));

//       setCourses(formattedCourses);
//     } catch (err) {
//       console.error("Error fetching available courses:", err);
//       setCourses([]); // Ensure state resets on error
//     } finally {
//       setLoadingCourses(false);
//     }
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     const form = e.currentTarget;

//     if (form.checkValidity() === false) {
//       e.stopPropagation();
//       setValidated(true);
//       return;
//     }

//     try {
//       const response = await axiosInstance.post("/api/students/students/", {
//         ...student,
//         college: student.college ? student.college.value : null,
//         course: student.course ? student.course.value : null,
//       });
//       notify("Student created successfully!");
//       onStudentCreated(response.data);
//       onClose();
//       setMessage("Student created successfully!");
//       setError("");

//       setStudent({
//         regnumber: "",
//         firstname: "",
//         lastname: "",
//         birthdate: "",
//         gender: "",
//         qualification: "",
//         specialization: "",
//         adhaar: "",
//         mobile: "",
//         email: "",
//         college: null,
//         course: null,
//       });
//       setCourses([]);
//     } catch (err) {
//       console.error("Error submitting form:", err);
//       setError("Failed to create student.");
//     }
//   };

//   return (
//     <CCardBody>
//       {message && <CAlert color="success">{message}</CAlert>}
//       {error && <CAlert color="danger">{error}</CAlert>}
//       <CForm onSubmit={handleSubmit} noValidate validated={validated}>
//         <CRow>
//           <CCol md={6}>
//             <CInputGroup className="mb-3">
//               <CInputGroupText>
//                 <CIcon icon={cilUser} />
//               </CInputGroupText>
//               <CFormInput type="text" placeholder="First Name" name="firstname" value={student.firstname} onChange={(e) => setStudent({ ...student, firstname: e.target.value })} required />
//             </CInputGroup>

//             {/* ✅ Select College */}
//             <Select
//               className="mb-3"
//               options={colleges}
//               onChange={handleCollegeChange}
//               placeholder="Select College"
//               value={student.college}
//               isLoading={loadingColleges}
//             />

//             {/* ✅ Select Available Course */}
//             <Select
//               className="mb-3"
//               options={courses}
//               onChange={(e) => setStudent({ ...student, course: e })}
//               placeholder="Select Available Course"
//               value={student.course}
//               isDisabled={!student.college || courses.length === 0}
//               isLoading={loadingCourses}
//             />
//           </CCol>
//         </CRow>

//         <CButton type="submit" color="info" className="w-100">
//           Create Student
//         </CButton>
//       </CForm>
//     </CCardBody>
//   );
// };

// export default CreateStudent;


import React, { useState, useEffect } from "react";
import Select from "react-select";
import {
  CCardBody,
  CForm,
  CButton,
  CAlert,
  CRow,
  CCol,
  CInputGroup,
  CInputGroupText,
  CFormInput,
} from "@coreui/react";
import { cilCloudUpload } from "@coreui/icons";
import CIcon from "@coreui/icons-react";
import { toast } from "react-toastify";
import axiosInstance from "../../../utils/axiosInstance";
import Papa from "papaparse";

const notify = (message) => toast(message);

const CreateStudent = ({ onStudentCreated, onClose }) => {
  const [courses, setCourses] = useState([]);
  const [loadingCourses, setLoadingCourses] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [csvFile, setCsvFile] = useState(null);

  useEffect(() => {
    const fetchCourses = async () => {
      setLoadingCourses(true);
      try {
        const response = await axiosInstance.get("/api/courses/courses/");
        setCourses(response.data.map(course => ({ value: course.id, label: `${course.id} - ${course.name}` })));
      } catch (err) {
        console.error("Error fetching courses:", err);
      } finally {
        setLoadingCourses(false);
      }
    };
    fetchCourses();
  }, []);

  const handleCsvUpload = async () => {
    if (!csvFile) {
      setError("Please select a CSV file first.");
      return;
    }
    Papa.parse(csvFile, {
      complete: async (results) => {
        try {
          await axiosInstance.post("/api/students/students/bulk-upload/", { students: results.data });
          notify("Bulk upload successful!");
          setMessage("Bulk upload successful!");
          setError("");
        } catch (err) {
          setError("Bulk upload failed. Please try again.");
        }
      },
      header: true,
    });
  };

  return (
    <CCardBody>
      {message && <CAlert color="success">{message}</CAlert>}
      {error && <CAlert color="danger">{error}</CAlert>}
      <CForm>
        <CRow>
          <CCol md={6}>
            <Select options={courses} placeholder="Select Course" isLoading={loadingCourses} className="mb-3" />
          </CCol>
        </CRow>
      </CForm>
      <CRow className="mt-3">
        <CCol md={6}>
          <CInputGroup>
            <CInputGroupText><CIcon icon={cilCloudUpload} /></CInputGroupText>
            <CFormInput type="file" accept=".csv" onChange={(e) => setCsvFile(e.target.files[0])} />
          </CInputGroup>
          <CButton color="success" className="mt-2" onClick={handleCsvUpload}>Upload CSV</CButton>
        </CCol>
      </CRow>
    </CCardBody>
  );
};

export default CreateStudent;
