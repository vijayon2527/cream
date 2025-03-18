// import React, { useState, useEffect } from "react";
// import Select from 'react-select';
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
//   CCol
// } from "@coreui/react";
// import {
//   cilEducation,
//   cilPhone,
//   cilEnvelopeOpen,
//   cilImage,
//   cilLocationPin
// } from "@coreui/icons";
// import CIcon from "@coreui/icons-react";
// import { toast } from "react-toastify";
// import axiosInstance from "../../../utils/axiosInstance";

// const notify = (message) => toast(message);

// const CreateCollege = ({ onCollegeCreated, onClose }) => {
//   const [college, setCollege] = useState({
//     college: "",
//     collegeid: "",
//     collegetype: "",
//     affiliation: "",
//     university: "",
//     startedin: "",
//     logo: null,
//     brief: "",
//     head: "",
//     address: "",
//     city: "",
//     district: "",
//     state: "",
//     phone: "",
//     spocemail: "",
//     date: "",
//     courses: [] // Store selected course IDs
//   });
//   const [selectedCourses, setSelectedCourses] = useState([]);
//   const [message, setMessage] = useState("");
//   const [error, setError] = useState("");
//   const [validated, setValidated] = useState(false);
//   const [courseList, setCourseList] = useState([]); // Store available courses

//   // Fetch courses from API
//   useEffect(() => {
//     const fetchCourses = async () => {
//       try {
//         const response = await axiosInstance.get("/api/courses/courses/");
//         if (Array.isArray(response.data)) {
//           setCourseList(response.data); // ✅ Only set if response is an array
//         } else {
//           console.error("API response is not an array:", response.data);
//           setCourseList([]); // ✅ Prevent errors
//         }
//       } catch (err) {
//         console.error("Error fetching courses:", err);
//         setCourseList([]); // ✅ Handle fetch failure
//       }
//     };
  
//     fetchCourses();
//   }, []);
  

//   // Handle input changes
//   const handleChange = (e) => {
//     const { name, value } = e.target;
//     setCollege({ ...college, [name]: value });
//   };
//   const handleCourseChange = (selectedOptions) => {
//     // selectedOptions is an array of selected course objects
//     const courseIds = selectedOptions.map(option => option.value);
//     setSelectedCourses(courseIds);
//   };
  
//   // Handle file upload
//   const handleFileChange = (e) => {
//     setCollege({ ...college, logo: e.target.files[0] });
//   };

//   // Handle course selection
//   // const handleCourseChange = (e) => {
//   //   const selectedOptions = Array.from(e.target.selectedOptions, (option) => option.value);
//   //   setCollege({ ...college, courses: selectedOptions });
//   // };

//   // Handle form submission
//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     const form = e.currentTarget;
//     if (form.checkValidity() === false) {
//       e.stopPropagation();
//       setValidated(true);
//       return;
//     }

//     try {
//       const formData = new FormData();
//       Object.keys(college).forEach((key) => {
//         if (key === "courses") {
//           college[key].forEach((course) => formData.append("courses", course));
//         } else {
//           formData.append(key, college[key]);
//         }
//       });

//       const response = await axiosInstance.post(
//         "/api/instutions/colleges/",
//         formData,
//         {
//           headers: { "Content-Type": "multipart/form-data" },
//         }
//       );

//       notify("College created successfully!");
//       onCollegeCreated(response.data);
//       onClose();
//       setMessage(response.data.message);
//       setError("");

//       // Reset form
//       setCollege({
//         college: "",
//         collegeid: "",
//         collegetype: "",
//         affiliation: "",
//         university: "",
//         startedin: "",
//         logo: null,
//         brief: "",
//         head: "",
//         address: "",
//         city: "",
//         district: "",
//         state: "",
//         phone: "",
//         spocemail: "",
//         date: "",
//         courses: []
//       });
//     } catch (err) {
//       const errorData = err.response?.data;
//       const errorMsg =
//         typeof errorData === "object"
//           ? Object.values(errorData).flat().join(", ")
//           : "Failed to create college.";
//       setError(errorMsg);
//     }
//   };

//   return (
//     <CCardBody>
//       {message && <CAlert color="success">{message}</CAlert>}
//       {error && <CAlert color="danger">{error}</CAlert>}
//       <CForm onSubmit={handleSubmit} noValidate validated={validated}>
//         <CRow>
//          <CCol md={6}>
//         {/* College Name */}
//         <div className="mb-3">
//           <CInputGroup>
//             <CInputGroupText>
//               <CIcon icon={cilEducation} />
//             </CInputGroupText>
//             <CFormInput
//               type="text"
//               placeholder="College Name"
//               name="college"
//               value={college.college}
//               onChange={handleChange}
//               required
//             />
//           </CInputGroup>
//         </div>

//         {/* College ID */}
//         <div className="mb-3">
//           <CInputGroup>
//             <CInputGroupText>#</CInputGroupText>
//             <CFormInput
//               type="text"
//               placeholder="College ID"
//               name="collegeid"
//               value={college.collegeid}
//               onChange={handleChange}
//               required
//             />
//           </CInputGroup>
//         </div>
//           {/* College Type */}
//           <div className="mb-3">
//               <CInputGroup>
//                 <CInputGroupText>Type</CInputGroupText>
//                 <CFormInput
//                   type="text"
//                   placeholder="College Type"
//                   name="collegetype"
//                   value={college.collegetype}
//                   onChange={handleChange}
//                   required
//                   feedback="please enter a valid college type "
//                 />
//               </CInputGroup>
//             </div>
//             {/* Affiliation */}
//             <div className="mb-3">
//               <CInputGroup>
//                 <CInputGroupText>Affiliation</CInputGroupText>
//                 <CFormInput
//                   type="text"
//                   placeholder="Affiliation"
//                   name="affiliation"
//                   value={college.affiliation}
//                   onChange={handleChange}
//                   required
//                   feedback="please enter the valid Affiliation"
//                 />
//               </CInputGroup>
//             </div>

//         {/* University */}
//         <div className="mb-3">
//           <CInputGroup>
//             <CInputGroupText>University</CInputGroupText>
//             <CFormInput
//               type="text"
//               placeholder="University"
//               name="university"
//               value={college.university}
//               onChange={handleChange}
//               required
//             />
//           </CInputGroup>
//         </div>

//         {/* Started In */}
//         <div className="mb-3">
//           <CInputGroup>
//             <CInputGroupText>Year</CInputGroupText>
//             <CFormInput
//               type="number"
//               placeholder="Started In"
//               name="startedin"
//               value={college.startedin}
//               onChange={handleChange}
//             />
//           </CInputGroup>
//         </div>

//         {/* Logo Upload */}
//         <div className="mb-3">
//           <CInputGroup>
//             <CInputGroupText>
//               <CIcon icon={cilImage} />
//             </CInputGroupText>
//             <CFormInput type="file" name="logo" onChange={handleFileChange} />
//           </CInputGroup>
//         </div>

//         {/* Brief */}
//         <div className="mb-3">
//           <CFormTextarea
//             placeholder="Brief about the college"
//             name="brief"
//             value={college.brief}
//             onChange={handleChange}
//             required
//           />
//         </div>
//         </CCol>
//         <CCol md={6}>
//         <div className="mb-3">
//             <Select
//               id="courses"
//               isMulti
//               options={courseList.map((course) => ({
//                 value: course.id,
//                 label: course.name,
//               }))}
//               onChange={handleCourseChange}
//               placeholder="Select Courses"
//               value={selectedCourses.map((courseId) => ({
//                 value: courseId,
//                 label: courseList.find((course) => course.id === courseId)?.name || "Unknown",
//               }))}
//             />
//           </div>
//         {/* Address Fields */}
//         {["head", "address", "city", "district", "state", "phone", "spocemail"].map(
//           (field, index) => (
//             <div className="mb-3" key={index}>
//               <CInputGroup>
//                 <CInputGroupText>
//                   <CIcon icon={field === "phone" ? cilPhone : field.includes("email") ? cilEnvelopeOpen : cilLocationPin} />
//                 </CInputGroupText>
//                 <CFormInput
//                   type={field === "phone" ? "tel" : field.includes("email") ? "email" : "text"}
//                   placeholder={field.charAt(0).toUpperCase() + field.slice(1)}
//                   name={field}
//                   value={college[field]}
//                   onChange={handleChange}
//                   required
//                 />
//               </CInputGroup>
//             </div>
           
//           )
//         )}
//          </CCol>
//          </CRow>

//         {/* Submit Button */}
//         <CButton type="submit" color="info" className="w-100">
//           Create College
//         </CButton>
//       </CForm>
//     </CCardBody>
//   );
// };

// export default CreateCollege;


import React, { useState, useEffect } from "react";
import Select from "react-select";
import {
  CCardBody,
  CForm,
  CFormInput,
  CButton,
  CAlert,
  CInputGroup,
  CInputGroupText,
  CFormTextarea,
  CRow,
  CCol,
} from "@coreui/react";
import { cilEducation, cilPhone, cilEnvelopeOpen, cilImage, cilLocationPin } from "@coreui/icons";
import CIcon from "@coreui/icons-react";
import { toast } from "react-toastify";
import axiosInstance from "../../../utils/axiosInstance";

const notify = (message) => toast(message);

const CreateCollege = ({ onCollegeCreated, onClose }) => {
  const [college, setCollege] = useState({
    college: "",
    collegeid: "",
    collegetype: "",
    affiliation: "",
    university: "",
    startedin: "",
    logo: null,
    brief: "",
    head: "",
    address: "",
    city: "",
    district: "",
    state: "",
    phone: "",
    spocemail: "",
    date: "",
    courses: [], // Store selected course IDs
  });

  const [selectedCourses, setSelectedCourses] = useState([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [validated, setValidated] = useState(false);
  const [courseList, setCourseList] = useState([]); // Store available courses

  // ✅ Fetch courses from API
  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const response = await axiosInstance.get("/api/courses/courses/");
        console.log("Fetched Courses:", response.data); // ✅ Debug API response
  
        if (Array.isArray(response.data)) {
          setCourseList(response.data); // ✅ Ensure course list is set correctly
        } else {
          console.error("API response is not an array:", response.data);
          setCourseList([]); // ✅ Prevent errors
        }
      } catch (err) {
        console.error("Error fetching courses:", err);
        setCourseList([]); // ✅ Handle fetch failure
      }
    };
  
    fetchCourses();
  }, []);
  

  // ✅ Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setCollege({ ...college, [name]: value });
  };

  // ✅ Handle course selection
  const handleCourseChange = (selectedOptions) => {
    const courseIds = selectedOptions.map((option) => option.value);
    setSelectedCourses(courseIds);
    setCollege({ ...college, courses: courseIds }); // ✅ Update state properly
  };

  // ✅ Handle file upload
  const handleFileChange = (e) => {
    setCollege({ ...college, logo: e.target.files[0] });
  };

  // ✅ Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;

    if (form.checkValidity() === false) {
      e.stopPropagation();
      setValidated(true);
      return;
    }

    try {
      const formData = new FormData();
      Object.keys(college).forEach((key) => {
        if (key === "courses") {
          selectedCourses.forEach((courseId) => formData.append("courses", courseId));
        } else {
          formData.append(key, college[key]);
        }
      });

      console.log("Form Data being sent:", Object.fromEntries(formData)); // ✅ Debug form data

      const response = await axiosInstance.post("/api/instutions/colleges/", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      notify("College created successfully!");
      onCollegeCreated(response.data);
      onClose();
      setMessage(response.data.message);
      setError("");

      // ✅ Reset form
      setCollege({
        college: "",
        collegeid: "",
        collegetype: "",
        affiliation: "",
        university: "",
        startedin: "",
        logo: null,
        brief: "",
        head: "",
        address: "",
        city: "",
        district: "",
        state: "",
        phone: "",
        spocemail: "",
        date: "",
        courses: [],
      });
      setSelectedCourses([]);
    } catch (err) {
      console.error("Error submitting form:", err);
      const errorData = err.response?.data;
      const errorMsg =
        typeof errorData === "object" ? Object.values(errorData).flat().join(", ") : "Failed to create college.";
      setError(errorMsg);
    }
  };

    return (
    <CCardBody>
      {message && <CAlert color="success">{message}</CAlert>}
      {error && <CAlert color="danger">{error}</CAlert>}
      <CForm onSubmit={handleSubmit} noValidate validated={validated}>
        <CRow>
         <CCol md={6}>
        {/* College Name */}
        <div className="mb-3">
          <CInputGroup>
            <CInputGroupText>
              <CIcon icon={cilEducation} />
            </CInputGroupText>
            <CFormInput
              type="text"
              placeholder="College Name"
              name="college"
              value={college.college}
              onChange={handleChange}
              required
              feedbackInvalid="Please enter a valid college name."
            />
          </CInputGroup>
        </div>

        {/* College ID */}
        <div className="mb-3">
          <CInputGroup>
            <CInputGroupText>#</CInputGroupText>
            <CFormInput
              type="text"
              placeholder="College ID"
              name="collegeid"
              value={college.collegeid}
              onChange={handleChange}
              required
              feedbackInvalid="Please enter a valid college ID."
            />
          </CInputGroup>
        </div>
          {/* College Type */}
          <div className="mb-3">
              <CInputGroup>
                <CInputGroupText>Type</CInputGroupText>
                <CFormInput
                  type="text"
                  placeholder="College Type"
                  name="collegetype"
                  value={college.collegetype}
                  onChange={handleChange}
                  required
                  feedback="please enter a valid college type "
                />
              </CInputGroup>
            </div>
            {/* Affiliation */}
            <div className="mb-3">
              <CInputGroup>
                <CInputGroupText>Affiliation</CInputGroupText>
                <CFormInput
                  type="text"
                  placeholder="Affiliation"
                  name="affiliation"
                  value={college.affiliation}
                  onChange={handleChange}
                  required
                  feedback="please enter the valid Affiliation"
                />
              </CInputGroup>
            </div>

        {/* University */}
        <div className="mb-3">
          <CInputGroup>
            <CInputGroupText>University</CInputGroupText>
            <CFormInput
              type="text"
              placeholder="University"
              name="university"
              value={college.university}
              onChange={handleChange}
              required
              feedbackInvalid="Please enter a valid university name."
            />
          </CInputGroup>
        </div>

        {/* Started In */}
        <div className="mb-3">
          <CInputGroup>
            <CInputGroupText>Year</CInputGroupText>
            <CFormInput
              type="number"
              placeholder="Started In"
              name="startedin"
              value={college.startedin}
              onChange={handleChange}
              required
              feedbackInvalid="Please enter a valid starting year."
            />
          </CInputGroup>
        </div>

        {/* Logo Upload */}
        <div className="mb-3">
          <CInputGroup>
            <CInputGroupText>
              <CIcon icon={cilImage} />
            </CInputGroupText>
            <CFormInput type="file" name="logo" onChange={handleFileChange} />
          </CInputGroup>
        </div>

        {/* Brief */}
        <div className="mb-3">
          <CFormTextarea
            placeholder="Brief about the college"
            name="brief"
            value={college.brief}
            onChange={handleChange}
            required
          />
        </div>
        </CCol>
        <CCol md={6}>
            <div className="mb-3">
            <Select
                id="courses"
                isMulti
                options={courseList.map((course) => ({
                  value: course.id,
                  label: course.name,
                }))} // ✅ Make sure options are set correctly
                onChange={handleCourseChange}
                placeholder="Select Courses"
                value={selectedCourses.map((courseId) => ({
                  value: courseId,
                  label: courseList.find((course) => course.id === courseId)?.name || "Unknown",
                }))}
              />
            </div>
        {/* Address Fields */}
        {["head", "address", "city", "district", "state", "phone", "spocemail"].map(
          (field, index) => (
            <div className="mb-3" key={index}>
              <CInputGroup>
                <CInputGroupText>
                  <CIcon icon={field === "phone" ? cilPhone : field.includes("email") ? cilEnvelopeOpen : cilLocationPin} />
                </CInputGroupText>
                <CFormInput
                  type={field === "phone" ? "tel" : field.includes("email") ? "email" : "text"}
                  placeholder={field.charAt(0).toUpperCase() + field.slice(1)}
                  name={field}
                  value={college[field]}
                  onChange={handleChange}
                  required
                  feedbackInvalid={`Please enter a valid ${field}.`}
                />
              </CInputGroup>
            </div>
           
          )
        )}
         </CCol>
         </CRow>

        <CButton type="submit" color="info" className="w-100">
          Create College
        </CButton>
      </CForm>
    </CCardBody>
  );
};

export default CreateCollege;
