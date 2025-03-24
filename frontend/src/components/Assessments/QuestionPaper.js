// import React, { useEffect, useState } from 'react';
// import axiosInstance from '../../utils/axiosInstance';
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
// } from '@coreui/react';
// import CIcon from '@coreui/icons-react';
// import { cilPlus } from '@coreui/icons';
// import Modal from '../common/AGPModal';
// import CreateQuestion from './CreateQuestion ';

// const QuestionPaper = () => {
//   const [questions, setQuestions] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [answers, setAnswers] = useState({});
//   const [modalAction, setModalAction] = useState(null);

//   useEffect(() => {
//     axiosInstance
//       .get('/api/assessments/questions/')
//       .then((response) => {
//         setQuestions(response.data);
//         setLoading(false);
//       })
//       .catch((error) => {
//         console.error('Error fetching questions:', error);
//         setLoading(false);
//       });
//   }, []);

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

//   const openModal = () => setModalAction("create");
//   const closeModal = () => setModalAction(null);

//   const handleSubmit = () => {
//     // Handle form submission logic here
//     console.log('Submitted Answers:', answers);
//     // Example: Send the answers to the backend
//     axiosInstance
//       .post('/api/assessments/submit/', { answers })
//       .then((response) => {
//         console.log('Submission Success:', response);
//         alert('Your answers have been submitted!');
//       })
//       .catch((error) => {
//         console.error('Error submitting answers:', error);
//         alert('Failed to submit your answers. Please try again.');
//       });
//   };

//   if (loading) return <div>Loading...</div>;

//   return (
//     <CContainer fluid className="p-3 bg-light">
//       {/* Add Question Button - Top Right */}
//       <CRow className="mb-3">
//         <CCol className="text-end">
//           <CTooltip content="Add a Question" placement="top">
//             <CButton color="primary" onClick={openModal}>
//               <CIcon icon={cilPlus} /> Add Question
//             </CButton>
//           </CTooltip>
//         </CCol>
//       </CRow>

//       {/* Question Paper Section */}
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
//                   <h5 className="mb-3">
//                     {index + 1}. {question.content}
//                   </h5>
//                   <p className="text-muted">Points: {question.points}</p>

//                   {question.question_type === 'mcq' ? (
//                     <div>
//                       {question.options.map((option) => (
//                         <CFormCheck
//                           key={option.id}
//                           type="radio"
//                           name={`question_${question.id}`}
//                           label={option.text}
//                           value={option.id}
//                           checked={answers[question.id] === option.id}
//                           onChange={() => handleAnswerChange(question.id, option.id)}
//                         />
//                       ))}
//                     </div>
//                   ) : (
//                     <CFormTextarea
//                       placeholder="Your answer here..."
//                       value={answers[question.id] || ''}
//                       onChange={(e) => handleTextAnswerChange(question.id, e.target.value)}
//                     />
//                   )}
//                 </CCardBody>
//               </CCard>
//             ))
//           )}
//         </CCardBody>
//       </CCard>

//       {/* Submit Button */}
//       <CRow className="mt-4">
//         <CCol className="text-end">
//           <CButton color="success" onClick={handleSubmit}>
//             Submit
//           </CButton>
//         </CCol>
//       </CRow>

//       {/* Modal for Creating Questions */}
//       <Modal
//         isOpen={modalAction === "create"}
//         onClose={closeModal}
//         title="Create Question"
//         size="lg"
//       >
//         {modalAction === "create" && <CreateQuestion onClose={closeModal} />}
//       </Modal>
//     </CContainer>
//   );
// };

// export default QuestionPaper;


import React, { useEffect, useState } from "react";
import axiosInstance from "../../utils/axiosInstance";
import {
  CTable,
  CTableHead,
  CTableRow,
  CTableHeaderCell,
  CTableBody,
  CTableDataCell,
  CSpinner,
  CAlert
} from "@coreui/react";

const QuestionPaper = ({ assessmentId }) => {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchQuestions = async () => {
      if (!assessmentId) return;

      setLoading(true);
      setError(null);

      try {
        const response = await axiosInstance.get(`/api/assessments/questions/${assessmentId}`); // Ensure this matches your backend route
        if (Array.isArray(response.data)) {
          setQuestions(response.data);
        } else {
          setQuestions([]); // Ensure questions is always an array
          console.error("Unexpected API response:", response.data);
        }
      } catch (error) {
        setError("Error fetching questions. Please try again.");
        console.error("Error fetching questions:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchQuestions();
  }, [assessmentId]);

  return (
    <>
      {loading && <CSpinner color="primary" />}
      {error && <CAlert color="danger">{error}</CAlert>}
      <CTable bordered hover>
        <CTableHead>
          <CTableRow>
            <CTableHeaderCell>#</CTableHeaderCell>
            <CTableHeaderCell>Question</CTableHeaderCell>
            <CTableHeaderCell>Type</CTableHeaderCell>
          </CTableRow>
        </CTableHead>
        <CTableBody>
          {questions.length > 0 ? (
            questions.map((question, index) => (
              <CTableRow key={question.id}>
                <CTableDataCell>{index + 1}</CTableDataCell>
                <CTableDataCell>{question.content}</CTableDataCell>
                <CTableDataCell>{question.question_type}</CTableDataCell>
              </CTableRow>
            ))
          ) : (
            <CTableRow>
              <CTableDataCell colSpan="3" className="text-center">
                No questions available.
              </CTableDataCell>
            </CTableRow>
          )}
        </CTableBody>
      </CTable>
    </>
  );
};

export default QuestionPaper;
