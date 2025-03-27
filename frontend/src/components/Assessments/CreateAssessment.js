// import React, { useState, useEffect } from "react";
// import { CForm, CButton, CContainer, CSpinner, CFormLabel, CRow, CCol, CFormInput, CFormSelect, CCard, CCardBody, CCardHeader, CFormFeedback } from "@coreui/react";
// import { toast } from "react-toastify";
// import axiosInstance from "../../utils/axiosInstance"; // Make sure this points to your API instance

// const notify = (message, type = "error") => toast[type](message);

// const CreateAssessment = ({ onAssessmentCreated }) => {
//   const [formData, setFormData] = useState({
//     title: "",
//     description: "",
//     category: "",
//     assigned_to: "", // Must be a valid college ID
//     is_active: true,
//     is_timed: false,
//     duration: ""
//   });

//   const [formErrors, setFormErrors] = useState({});
//   const [isLoading, setIsLoading] = useState(false);
//   const [categories, setCategories] = useState([]);
//   const [colleges, setColleges] = useState([]);

//   // Fetch categories and colleges
//   useEffect(() => {
//     const fetchData = async () => {
//       try {
//         const categoryRes = await axiosInstance.get("/api/assessments/categories/");
//         const collegeRes = await axiosInstance.get("/api/instutions/colleges/");

//         setCategories(categoryRes.data);
//         setColleges(collegeRes.data);
//       } catch (err) {
//         notify("Error fetching data", "error");
//       }
//     };
//     fetchData();
//   }, []);

//   const handleInputChange = (event) => {
//     const { name, value } = event.target;
//     setFormData((prevState) => ({
//       ...prevState,
//       [name]: value,
//     }));
//   };

//   const handleCheckboxChange = (event) => {
//     const { name, checked } = event.target;
//     setFormData((prevState) => ({
//       ...prevState,
//       [name]: checked,
//     }));
//   };

//   const handleFormSubmit = async (event) => {
//     event.preventDefault();
//     setIsLoading(true);
//     setFormErrors({});

//     try {
//       const response = await axiosInstance.post("/api/assessments/assessments/", formData);

//       notify("Assessment created successfully!", "success");

//       if (onAssessmentCreated) {
//         onAssessmentCreated(response.data);
//       }

//       // Reset form
//       setFormData({
//         title: "",
//         description: "",
//         category: "",
//         assigned_to: "",
//         is_active: true,
//         is_timed: false,
//         duration: ""
//       });
//     } catch (err) {
//       console.error("Request failed:", err.response.data);
//       if (err.response && err.response.data) {
//         setFormErrors(err.response.data);
//       }
//       notify("Failed to create assessment", "error");
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   return (
//     <CContainer>
//       <CCard className="shadow-lg">
//         <CCardHeader className="text-center">
//           <h2>Create Assessment</h2>
//         </CCardHeader>
//         <CCardBody>
//           <CForm onSubmit={handleFormSubmit} noValidate>
//             <CRow>
//               <CCol md="6" className="mb-3">
//                 <CFormLabel>Title</CFormLabel>
//                 <CFormInput
//                   type="text"
//                   name="title"
//                   value={formData.title}
//                   onChange={handleInputChange}
//                   invalid={!!formErrors.title}
//                 />
//                 <CFormFeedback invalid>{formErrors.title}</CFormFeedback>
//               </CCol>
//               <CCol md="6" className="mb-3">
//                 <CFormLabel>Description</CFormLabel>
//                 <CFormInput
//                   type="text"
//                   name="description"
//                   value={formData.description}
//                   onChange={handleInputChange}
//                   invalid={!!formErrors.description}
//                 />
//                 <CFormFeedback invalid>{formErrors.description}</CFormFeedback>
//               </CCol>
//             </CRow>

//             <CRow>
//               <CCol md="6" className="mb-3">
//                 <CFormLabel>Category</CFormLabel>
//                 <CFormSelect name="category" value={formData.category} onChange={handleInputChange}>
//                   <option value="">Select Category</option>
//                   {categories.map((cat) => (
//                     <option key={cat.id} value={cat.id}>
//                       {cat.name}
//                     </option>
//                   ))}
//                 </CFormSelect>
//               </CCol>
//               <CCol md="6" className="mb-3">
//                 <CFormLabel>Assigned To (College)</CFormLabel>
//                 <CFormSelect
//                   name="assigned_to"
//                   value={formData.assigned_to}
//                   onChange={handleInputChange}
//                   invalid={!!formErrors.assigned_to}
//                 >
//                   <option value="">Select College</option>
//                   {colleges.map((college) => (
//                     <option key={college.id} value={college.id}>
//                       {college.college} {/* Assuming 'college_name' is the name field */}
//                     </option>
//                   ))}
//                 </CFormSelect>
//                 <CFormFeedback invalid>{formErrors.assigned_to}</CFormFeedback>
//               </CCol>
//             </CRow>

//             <CRow>
//               <CCol md="6" className="mb-3">
//                 <CFormLabel>Is Timed</CFormLabel>
//                 <input
//                   type="checkbox"
//                   name="is_timed"
//                   checked={formData.is_timed}
//                   onChange={handleCheckboxChange}
//                   className="ms-2"
//                 />
//               </CCol>
//               {formData.is_timed && (
//                 <CCol md="6" className="mb-3">
//                   <CFormLabel>Duration (HH:MM:SS)</CFormLabel>
//                   <CFormInput
//                     type="text"
//                     name="duration"
//                     value={formData.duration}
//                     onChange={handleInputChange}
//                     placeholder="00:30:00"
//                     invalid={!!formErrors.duration}
//                   />
//                   <CFormFeedback invalid>{formErrors.duration}</CFormFeedback>
//                 </CCol>
//               )}
//             </CRow>

//             <CButton type="submit" color="primary" className="w-100 mt-3" disabled={isLoading}>
//               {isLoading ? <CSpinner size="sm" /> : "Create Assessment"}
//             </CButton>
//           </CForm>
//         </CCardBody>
//       </CCard>
//     </CContainer>
//   );
// };

// export default CreateAssessment;






import React, { useState, useEffect } from "react";
import { CForm, CButton, CContainer, CSpinner, CFormLabel, CRow, CCol, CFormInput, CFormSelect, CCard, CCardBody, CCardHeader, CFormFeedback } from "@coreui/react";
import { toast } from "react-toastify";
import axiosInstance from "../../utils/axiosInstance"; // Make sure this points to your API instance

const notify = (message, type = "error") => toast[type](message);

const CreateAssessment = ({ onAssessmentCreated }) => {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
    is_active: true,
    is_timed: false,
    duration: ""
  });

  const [formErrors, setFormErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [categories, setCategories] = useState([]);

  // Fetch categories
  useEffect(() => {
    const fetchData = async () => {
      try {
        const categoryRes = await axiosInstance.get("/api/assessments/categories/");
        setCategories(categoryRes.data);
      } catch (err) {
        notify("Error fetching data", "error");
      }
    };
    fetchData();
  }, []);

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setFormData((prevState) => ({
      ...prevState,
      [name]: value,
    }));
  };

  const handleCheckboxChange = (event) => {
    const { name, checked } = event.target;
    setFormData((prevState) => ({
      ...prevState,
      [name]: checked,
    }));
  };

  const handleFormSubmit = async (event) => {
    event.preventDefault();
    setIsLoading(true);
    setFormErrors({});

    try {
      const response = await axiosInstance.post("/api/assessments/assessments/", formData);

      notify("Assessment created successfully!", "success");

      if (onAssessmentCreated) {
        onAssessmentCreated(response.data);
      }

      // Reset form
      setFormData({
        title: "",
        description: "",
        category: "",
        is_active: true,
        is_timed: false,
        duration: ""
      });
    } catch (err) {
      console.error("Request failed:", err.response.data);
      if (err.response && err.response.data) {
        setFormErrors(err.response.data);
      }
      notify("Failed to create assessment", "error");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <CContainer>
      <CCard className="shadow-lg">
        <CCardHeader className="text-center">
          <h2>Create Assessment</h2>
        </CCardHeader>
        <CCardBody>
          <CForm onSubmit={handleFormSubmit} noValidate>
            <CRow>
              <CCol md="6" className="mb-3">
                <CFormLabel>Title</CFormLabel>
                <CFormInput
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  invalid={!!formErrors.title}
                />
                <CFormFeedback invalid>{formErrors.title}</CFormFeedback>
              </CCol>
              <CCol md="6" className="mb-3">
                <CFormLabel>Description</CFormLabel>
                <CFormInput
                  type="text"
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  invalid={!!formErrors.description}
                />
                <CFormFeedback invalid>{formErrors.description}</CFormFeedback>
              </CCol>
            </CRow>

            <CRow>
              <CCol md="6" className="mb-3">
                <CFormLabel>Category</CFormLabel>
                <CFormSelect name="category" value={formData.category} onChange={handleInputChange}>
                  <option value="">Select Category</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </CFormSelect>
              </CCol>
            </CRow>

            <CRow>
              <CCol md="6" className="mb-3">
                <CFormLabel>Is Timed</CFormLabel>
                <input
                  type="checkbox"
                  name="is_timed"
                  checked={formData.is_timed}
                  onChange={handleCheckboxChange}
                  className="ms-2"
                />
              </CCol>
              {formData.is_timed && (
                <CCol md="6" className="mb-3">
                  <CFormLabel>Duration (HH:MM:SS)</CFormLabel>
                  <CFormInput
                    type="text"
                    name="duration"
                    value={formData.duration}
                    onChange={handleInputChange}
                    placeholder="00:30:00"
                    invalid={!!formErrors.duration}
                  />
                  <CFormFeedback invalid>{formErrors.duration}</CFormFeedback>
                </CCol>
              )}
            </CRow>

            <CButton type="submit" color="primary" className="w-100 mt-3" disabled={isLoading}>
              {isLoading ? <CSpinner size="sm" /> : "Create Assessment"}
            </CButton>
          </CForm>
        </CCardBody>
      </CCard>
    </CContainer>
  );
};

export default CreateAssessment;
