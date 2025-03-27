// import React, { useEffect, useState } from "react";
// import { useParams } from "react-router-dom";
// import axiosInstance from "../../utils/axiosInstance";
// import {
//   CContainer,
//   CButton,
//   CTooltip,
//   CCard,
//   CCardBody,
//   CCardHeader,
//   CRow,
//   CCol,
//   CFormCheck,
//   CFormTextarea,
// } from "@coreui/react";
// import CIcon from "@coreui/icons-react";
// import { cilPlus, cilPencil, cilTrash } from "@coreui/icons";
// import Modal from "../common/AGPModal";
// import UpdateQuestion from "./UpdateQuestion";
// import CreateQuestion from "./CreateQuestion ";
// import ConfirmDeleteQuestion from "./ConfirmDeleteQuestion";
// import { toast } from "react-toastify";

// const notify = (message) => toast(message);

// const QuestionPaper = () => {
//   const { assessmentId } = useParams();
//   const [questions, setQuestions] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [answers, setAnswers] = useState({});
//   const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
//   const [isEditModalOpen, setIsEditModalOpen] = useState(false);
//   const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false); // State for delete modal
//   const [selectedQuestion, setSelectedQuestion] = useState(null);

//   // Fetch questions when component mounts or assessmentId changes
//   useEffect(() => {
//     if (!assessmentId) return;
//     fetchQuestions();
//   }, [assessmentId]);

//   const fetchQuestions = () => {
//     axiosInstance
//       .get(`/api/assessments/questions/${assessmentId}`)
//       .then((response) => {
//         setQuestions(response.data);
//         setLoading(false);
//       })
//       .catch((error) => {
//         console.error("Error fetching questions:", error);
//         setLoading(false);
//       });
//   };

//   // Handle user selection for multiple-choice questions
//   const handleAnswerChange = (questionId, optionId) => {
//     setAnswers((prevAnswers) => ({
//       ...prevAnswers,
//       [questionId]: optionId,
//     }));
//   };

//   // Handle text input for non-mcq questions
//   const handleTextAnswerChange = (questionId, answerText) => {
//     setAnswers((prevAnswers) => ({
//       ...prevAnswers,
//       [questionId]: answerText,
//     }));
//   };

//   // Open create question modal
//   const openCreateModal = () => setIsCreateModalOpen(true);

//   // Open edit question modal with selected question
//   const openEditModal = (question) => {
//     setSelectedQuestion(question);
//     setIsEditModalOpen(true);
//   };

//   // Open delete question confirmation modal
//   const openDeleteModal = (question) => {
//     setSelectedQuestion(question);
//     setIsDeleteModalOpen(true);
//   };

//   // Close modals
//   const closeModal = () => {
//     setIsCreateModalOpen(false);
//     setIsEditModalOpen(false);
//     setIsDeleteModalOpen(false);
//     setSelectedQuestion(null);
//   };

//   // Handle delete question
//   const handleDelete = (questionId) => {
//     setQuestions((prevQuestions) =>
//       prevQuestions.filter((q) => q.id !== questionId)
//     );
//     notify("Question deleted successfully!");
//   };

//   if (loading) return <div>Loading...</div>;

//   return (
//     <CContainer fluid className="p-3 bg-light">
//       {/* Add Question Button */}
//       <CRow className="mb-3">
//         <CCol className="text-end">
//           <CTooltip content="Add a Question" placement="top">
//             <CButton color="primary" onClick={openCreateModal}>
//               <CIcon icon={cilPlus} /> Add Question
//             </CButton>
//           </CTooltip>
//         </CCol>
//       </CRow>

//       <CCard>
//         <CCardHeader className="bg-primary text-white">
//           <h4 className="mb-0">Question Paper</h4>
//         </CCardHeader>
//         <CCardBody>
//           {questions.length === 0 ? (
//             <div>No questions available</div>
//           ) : (
//             questions.map((question, index) => (
//               <CCard key={question.id} className="mb-4">
//                 <CCardBody>
//                   <CRow>
//                     <CCol xs={9}>
//                       <h5 className="mb-3">
//                         {index + 1}. {question.content}
//                       </h5>
//                       <p className="text-muted">Points: {question.points}</p>

//                       {question.question_type === "mcq" ? (
//                         <div>
//                           {question.options.map((option) => (
//                             <CFormCheck
//                               key={option.id}
//                               type="radio"
//                               name={`question_${question.id}`}
//                               label={option.text}
//                               value={option.id}
//                               checked={answers[question.id] === option.id}
//                               onChange={() => handleAnswerChange(question.id, option.id)}
//                               className="disabled-checkbox"
//                             />
//                           ))}
//                         </div>
//                       ) : (
//                         <CFormTextarea
//                           placeholder="Your answer here..."
//                           value={answers[question.id] || ""}
//                           onChange={(e) => handleTextAnswerChange(question.id, e.target.value)}
//                         />
//                       )}
//                     </CCol>
//                     <CCol xs={3} className="text-end">
//                       <CTooltip content="Edit Question">
//                         <CButton
//                           color="info"
//                           className="me-2"
//                           onClick={() => openEditModal(question)}
//                         >
//                           <CIcon icon={cilPencil} />
//                         </CButton>
//                       </CTooltip>
//                       <CTooltip content="Delete Question">
//                         <CButton color="danger" onClick={() => openDeleteModal(question)}>
//                           <CIcon icon={cilTrash} />
//                         </CButton>
//                       </CTooltip>
//                     </CCol>
//                   </CRow>
//                 </CCardBody>
//               </CCard>
//             ))
//           )}
//         </CCardBody>
//       </CCard>

//       {/* Modals for Create, Edit, and Delete */}
//       <Modal isOpen={isCreateModalOpen} onClose={closeModal} title="Create Question" size="lg">
//         <CreateQuestion onClose={closeModal} onUpdate={fetchQuestions} />
//       </Modal>
//       <Modal isOpen={isEditModalOpen} onClose={closeModal} title="Edit Question" size="lg">
//         <UpdateQuestion
//           question={selectedQuestion}
//           isOpen={isEditModalOpen}
//           onClose={closeModal}
//           onUpdate={fetchQuestions}
//         />
//       </Modal>
//       <Modal isOpen={isDeleteModalOpen} onClose={closeModal} title="Delete Question" size="sm">
//         <ConfirmDeleteQuestion
//           question={selectedQuestion}
//           onClose={closeModal}
//           removeQuestion={handleDelete}
//         />
//       </Modal>
//     </CContainer>
//   );
// };

// export default QuestionPaper;


// import React, { useEffect, useState } from "react";
// import { useParams } from "react-router-dom";
// import axiosInstance from "../../utils/axiosInstance";
// import {
//   CContainer,
//   CButton,
//   CTooltip,
//   CCard,
//   CCardBody,
//   CCardHeader,
//   CRow,
//   CCol,
//   CFormCheck,
//   CFormTextarea,
//   CFormInput, // Added for input field
// } from "@coreui/react";
// import CIcon from "@coreui/icons-react";
// import { cilPencil, cilTrash, cilPlus } from "@coreui/icons";
// import Modal from "../common/AGPModal";
// import UpdateQuestion from "./UpdateQuestion";
// import ConfirmDeleteQuestion from "./ConfirmDeleteQuestion";
// import { toast } from "react-toastify";
// import CreateQuestion from "./CreateQuestion ";

// const notify = (message) => toast(message);

// const QuestionPaper = () => {
//   const { assessmentId } = useParams();
//   const [questions, setQuestions] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [answers, setAnswers] = useState({});
//   const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
//   const [isEditModalOpen, setIsEditModalOpen] = useState(false);
//   const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
//   const [selectedQuestion, setSelectedQuestion] = useState(null);
//   const [questionPaperId, setQuestionPaperId] = useState("");
//   const [assignedCollege, setAssignedCollege] = useState(""); // State for selected college
//   const [subject, setSubject] = useState(""); // State for selected subject
//   const [colleges, setColleges] = useState([]); // List of colleges
//   const [newSubject, setNewSubject] = useState(""); // State for new subject input

//   useEffect(() => {
//     if (!assessmentId) return;
//     fetchQuestions();
//     fetchAssessmentDetails();
//     fetchColleges(); // Fetch colleges
//   }, [assessmentId]);

//   const fetchQuestions = () => {
//     axiosInstance
//       .get(`/api/assessments/questions/${assessmentId}`)
//       .then((response) => {
//         setQuestions(response.data);
//         setLoading(false);
//       })
//       .catch((error) => {
//         console.error("Error fetching questions:", error);
//         setLoading(false);
//       });
//   };

//   const fetchAssessmentDetails = () => {
//     axiosInstance
//       .get(`/api/assessments/assessments/${assessmentId}/`)
//       .then((response) => {
//         setQuestionPaperId(response.data.question_paper_id);
//       })
//       .catch((error) => {
//         console.error("Error fetching assessment details:", error);
//       });
//   };

//   const fetchColleges = () => {
//     axiosInstance
//       .get("/api/instutions/colleges/")
//       .then((response) => {
//         setColleges(response.data); // Store fetched colleges
//       })
//       .catch((error) => {
//         console.error("Error fetching colleges:", error);
//       });
//   };

//   const handleAnswerChange = (questionId, optionId) => {
//     setAnswers((prevAnswers) => ({
//       ...prevAnswers,
//       [questionId]: optionId,
//     }));
//   };

//   const handleTextAnswerChange = (questionId, answerText) => {
//     setAnswers((prevAnswers) => ({
//       ...prevAnswers,
//       [questionId]: answerText,
//     }));
//   };

//   const openCreateModal = () => setIsCreateModalOpen(true);
//   const openEditModal = (question) => {
//     setSelectedQuestion(question);
//     setIsEditModalOpen(true);
//   };
//   const openDeleteModal = (question) => {
//     setSelectedQuestion(question);
//     setIsDeleteModalOpen(true);
//   };
//   const closeModal = () => {
//     setIsCreateModalOpen(false);
//     setIsEditModalOpen(false);
//     setIsDeleteModalOpen(false);
//     setSelectedQuestion(null);
//   };

//   const handleDelete = (questionId) => {
//     setQuestions((prevQuestions) => prevQuestions.filter((q) => q.id !== questionId));
//     notify("Question deleted successfully!");
//   };

//   const handleUpdateAssessment = () => {
//     if (!newSubject || !assignedCollege) {
//       notify("Please enter a subject and select a college");
//       return;
//     }
  
//     const data = {
//       subject: newSubject, 
//       assigned_to: [assignedCollege] // Convert to an array
//     };
    
  
//     axiosInstance
//       .patch(`/api/assessments/assessments/${assessmentId}/`, data)
//       .then((response) => {
//         notify("Assessment updated successfully!");
//         fetchAssessmentDetails(); // Refresh assessment data
//         setSubject(newSubject); // Update local state
//         setAssignedCollege(""); // Reset selection
//       })
//       .catch((error) => {
//         console.error("Error updating assessment:", error);
//         notify("Failed to update assessment");
//       });
//   };
  
  

//   if (loading) return <div>Loading...</div>;

//   return (
//     <CContainer fluid className="p-3 bg-light">
//       <h4 className="mb-0">{questionPaperId || "Not Available..."}</h4>

//       {/* Add Question Button */}
//       <CRow className="mb-3">
//         <CCol className="text-end">
//           <CTooltip content="Add a Question" placement="top">
//             <CButton color="primary" onClick={openCreateModal}>
//               <CIcon icon={cilPlus} /> Add Question
//             </CButton>
//           </CTooltip>
//         </CCol>
//       </CRow>

//       <CRow className="mb-3">
//         <CCol>
//           <select
//             value={assignedCollege}
//             onChange={(e) => setAssignedCollege(e.target.value)}
//           >
//             <option value="">Select College</option>
//             {colleges.map((college) => (
//               <option key={college.id} value={college.id}>
//                 {college.college}
//               </option>
//             ))}
//           </select>
//         </CCol>
//         <CCol>
//           {/* Subject Text Field */}
//           <CFormInput
//             type="text"
//             value={newSubject}
//             onChange={(e) => setNewSubject(e.target.value)}
//             placeholder="Enter New Subject"
//           />
//         </CCol>
//         <CCol>
//           {/* Submit Button */}
//           <CButton color="success" onClick={handleUpdateAssessment}>
//             Submit Subject
//           </CButton>
//         </CCol>
//       </CRow>

//       <CCard>
//         <CCardHeader className="bg-primary text-white">
//           <h4 className="mb-0">Questions</h4>
//         </CCardHeader>
//         <CCardBody>
//           {questions.length === 0 ? (
//             <div>No questions available</div>
//           ) : (
//             questions.map((question, index) => (
//               <CCard key={question.id} className="mb-4">
//                 <CCardBody>
//                   <CRow>
//                     <CCol xs={9}>
//                       <h5 className="mb-3">
//                         {index + 1}. {question.content}
//                       </h5>
//                       <p className="text-muted">Points: {question.points}</p>
//                       {question.question_type === "mcq" ? (
//                         <div>
//                           {question.options.map((option) => (
//                             <CFormCheck
//                               key={option.id}
//                               type="radio"
//                               name={`question_${question.id}`}
//                               label={option.text}
//                               value={option.id}
//                               checked={answers[question.id] === option.id}
//                               onChange={() => handleAnswerChange(question.id, option.id)}
//                               className="disabled-checkbox"
//                             />
//                           ))}
//                         </div>
//                       ) : (
//                         <CFormTextarea
//                           placeholder="Your answer here..."
//                           value={answers[question.id] || ""}
//                           onChange={(e) => handleTextAnswerChange(question.id, e.target.value)}
//                         />
//                       )}
//                     </CCol>
//                     <CCol xs={3} className="text-end">
//                       <CTooltip content="Edit Question">
//                         <CButton
//                           color="info"
//                           className="me-2"
//                           onClick={() => openEditModal(question)}
//                         >
//                           <CIcon icon={cilPencil} />
//                         </CButton>
//                       </CTooltip>
//                       <CTooltip content="Delete Question">
//                         <CButton color="danger" onClick={() => openDeleteModal(question)}>
//                           <CIcon icon={cilTrash} />
//                         </CButton>
//                       </CTooltip>
//                     </CCol>
//                   </CRow>
//                 </CCardBody>
//               </CCard>
//             ))
//           )}
//         </CCardBody>
//       </CCard>

//       <Modal isOpen={isCreateModalOpen} onClose={closeModal} title="Create Question" size="lg">
//         <CreateQuestion onClose={closeModal} onUpdate={fetchQuestions} />
//       </Modal>
//       <Modal isOpen={isEditModalOpen} onClose={closeModal} title="Edit Question" size="lg">
//         <UpdateQuestion
//           question={selectedQuestion}
//           isOpen={isEditModalOpen}
//           onClose={closeModal}
//           onUpdate={fetchQuestions}
//         />
//       </Modal>
//       <Modal isOpen={isDeleteModalOpen} onClose={closeModal} title="Delete Question" size="sm">
//         <ConfirmDeleteQuestion
//           question={selectedQuestion}
//           onClose={closeModal}
//           removeQuestion={handleDelete}
//         />
//       </Modal>
//     </CContainer>
//   );
// };

// export default QuestionPaper;




import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axiosInstance from "../../utils/axiosInstance";
import {
  CContainer,
  CButton,
  CTooltip,
  CCard,
  CCardBody,
  CCardHeader,
  CRow,
  CCol,
  CFormCheck,
  CFormTextarea,
  CFormInput,
} from "@coreui/react";
import CIcon from "@coreui/icons-react";
import { cilPencil, cilTrash, cilPlus } from "@coreui/icons";
import Modal from "../common/AGPModal";
import UpdateQuestion from "./UpdateQuestion";
import ConfirmDeleteQuestion from "./ConfirmDeleteQuestion";
import { toast } from "react-toastify";
import CreateQuestion from "./CreateQuestion ";
import Select from "react-select"; // Import React Select

const notify = (message) => toast(message);

const QuestionPaper = () => {
  const { assessmentId } = useParams();
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [answers, setAnswers] = useState({});
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedQuestion, setSelectedQuestion] = useState(null);
  const [questionPaperId, setQuestionPaperId] = useState("");
  const [assignedColleges, setAssignedColleges] = useState([]); // State for selected colleges
  const [subject, setSubject] = useState(""); // State for selected subject
  const [colleges, setColleges] = useState([]); // List of colleges
  const [newSubject, setNewSubject] = useState(""); // State for new subject input
  const [recruiter, setRecruiter] = useState(""); // State for selected recruiter
  const [date, setDate] = useState("");

  useEffect(() => {
    if (!assessmentId) return;
    fetchQuestions();
    fetchAssessmentDetails();
    fetchColleges(); // Fetch colleges
  }, [assessmentId]);

  const fetchQuestions = () => {
    axiosInstance
      .get(`/api/assessments/questions/${assessmentId}`)
      .then((response) => {
        setQuestions(response.data);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Error fetching questions:", error);
        setLoading(false);
      });
  };

  const fetchAssessmentDetails = () => {
    axiosInstance
      .get(`/api/assessments/assessments/${assessmentId}/`)
      .then((response) => {
        setQuestionPaperId(response.data.question_paper_id);
      })
      .catch((error) => {
        console.error("Error fetching assessment details:", error);
      });
  };

  const fetchColleges = () => {
    axiosInstance
      .get("/api/instutions/colleges/")
      .then((response) => {
        setColleges(response.data); // Store fetched colleges
      })
      .catch((error) => {
        console.error("Error fetching colleges:", error);
      });
  };

  const handleAnswerChange = (questionId, optionId) => {
    setAnswers((prevAnswers) => ({
      ...prevAnswers,
      [questionId]: optionId,
    }));
  };

  const handleTextAnswerChange = (questionId, answerText) => {
    setAnswers((prevAnswers) => ({
      ...prevAnswers,
      [questionId]: answerText,
    }));
  };

  const openCreateModal = () => setIsCreateModalOpen(true);
  const openEditModal = (question) => {
    setSelectedQuestion(question);
    setIsEditModalOpen(true);
  };
  const openDeleteModal = (question) => {
    setSelectedQuestion(question);
    setIsDeleteModalOpen(true);
  };
  const closeModal = () => {
    setIsCreateModalOpen(false);
    setIsEditModalOpen(false);
    setIsDeleteModalOpen(false);
    setSelectedQuestion(null);
  };

  const handleDelete = (questionId) => {
    setQuestions((prevQuestions) => prevQuestions.filter((q) => q.id !== questionId));
    notify("Question deleted successfully!");
  };

  const handleUpdateAssessment = () => {
    if (!newSubject || assignedColleges.length === 0) {
      notify("Please enter a subject and select at least one college");
      return;
    }

    const data = {
      subject: newSubject,
      assigned_to: assignedColleges.map(college => college.value), // Map to send college IDs
    };

    axiosInstance
      .patch(`/api/assessments/assessments/${assessmentId}/`, data)
      .then((response) => {
        notify("Assessment updated successfully!");
        fetchAssessmentDetails(); // Refresh assessment data
        setSubject(newSubject); // Update local state
        setAssignedColleges([]); // Reset selection
      })
      .catch((error) => {
        console.error("Error updating assessment:", error);
        notify("Failed to update assessment");
      });
  };

  if (loading) return <div>Loading...</div>;

  return (
    <CContainer fluid className="p-3 bg-light">
      <h4 className="mb-0">{questionPaperId || "Not Available..."}</h4>

      {/* Add Question Button */}
      <CRow className="mb-3">
        <CCol className="text-end">
          <CTooltip content="Add a Question" placement="top">
            <CButton color="primary" onClick={openCreateModal}>
              <CIcon icon={cilPlus} /> Add Question
            </CButton>
          </CTooltip>
        </CCol>
      </CRow>

      <CRow className="mb-3">
        <CCol>
          {/* Multi-select Dropdown for Colleges */}
          <Select
            isMulti
            options={colleges.map((college) => ({
              value: college.id,
              label: college.college,
            }))}
            value={assignedColleges}
            onChange={setAssignedColleges}
            placeholder="Select Colleges"
          />
        </CCol>
        <CCol>
          {/* Recruiter Text Field */}
          <CFormInput
            type="text"
            value={recruiter}
            onChange={(e) => setRecruiter(e.target.value)}
            placeholder="Enter Recruiter Name"
          />
        </CCol>
        <CCol>
          {/* Date Field */}
          <CFormInput
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            placeholder="Select Date"
          />
        </CCol>
        <CCol>
          {/* Subject Text Field */}
          <CFormInput
            type="text"
            value={newSubject}
            onChange={(e) => setNewSubject(e.target.value)}
            placeholder="Enter New Subject"
          />
        </CCol>
        <CCol>
          {/* Submit Button */}
          <CButton color="success" onClick={handleUpdateAssessment}>
            Submit
          </CButton>
        </CCol>
      </CRow>

      <CCard>
        <CCardHeader className="bg-primary text-white">
          <h4 className="mb-0">Questions</h4>
        </CCardHeader>
        <CCardBody>
          {questions.length === 0 ? (
            <div>No questions available</div>
          ) : (
            questions.map((question, index) => (
              <CCard key={question.id} className="mb-4">
                <CCardBody>
                  <CRow>
                    <CCol xs={9}>
                      <h5 className="mb-3">
                        {index + 1}. {question.content}
                      </h5>
                      <p className="text-muted">Points: {question.points}</p>
                      {question.question_type === "mcq" ? (
                        <div>
                          {question.options.map((option) => (
                            <CFormCheck
                              key={option.id}
                              type="radio"
                              name={`question_${question.id}`}
                              label={option.text}
                              value={option.id}
                              checked={answers[question.id] === option.id}
                              onChange={() => handleAnswerChange(question.id, option.id)}
                              className="disabled-checkbox"
                            />
                          ))}
                        </div>
                      ) : (
                        <CFormTextarea
                          placeholder="Your answer here..."
                          value={answers[question.id] || ""}
                          onChange={(e) => handleTextAnswerChange(question.id, e.target.value)}
                        />
                      )}
                    </CCol>
                    <CCol xs={3} className="text-end">
                      <CTooltip content="Edit Question">
                        <CButton
                          color="info"
                          className="me-2"
                          onClick={() => openEditModal(question)}
                        >
                          <CIcon icon={cilPencil} />
                        </CButton>
                      </CTooltip>
                      <CTooltip content="Delete Question">
                        <CButton color="danger" onClick={() => openDeleteModal(question)}>
                          <CIcon icon={cilTrash} />
                        </CButton>
                      </CTooltip>
                    </CCol>
                  </CRow>
                </CCardBody>
              </CCard>
            ))
          )}
        </CCardBody>
      </CCard>

      <Modal isOpen={isCreateModalOpen} onClose={closeModal} title="Create Question" size="lg">
        <CreateQuestion onClose={closeModal} onUpdate={fetchQuestions} />
      </Modal>
      <Modal isOpen={isEditModalOpen} onClose={closeModal} title="Edit Question" size="lg">
        <UpdateQuestion
          question={selectedQuestion}
          isOpen={isEditModalOpen}
          onClose={closeModal}
          onUpdate={fetchQuestions}
        />
      </Modal>
      <Modal isOpen={isDeleteModalOpen} onClose={closeModal} title="Delete Question" size="sm">
        <ConfirmDeleteQuestion
          question={selectedQuestion}
          onClose={closeModal}
          removeQuestion={handleDelete}
        />
      </Modal>
    </CContainer>
  );
};

export default QuestionPaper;
