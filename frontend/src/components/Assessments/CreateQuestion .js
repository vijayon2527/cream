  // import React, { useState, useEffect } from "react";
  // import {
  //   CCardBody,
  //   CForm,
  //   CFormInput,
  //   CButton,
  //   CAlert,
  //   CInputGroup,
  //   CInputGroupText,
  //   CFormTextarea,
  // } from "@coreui/react";
  // import { cilEducation, cilDescription } from "@coreui/icons";
  // import CIcon from "@coreui/icons-react";
  // import axiosInstance from "../../utils/axiosInstance";
  // import { toast } from "react-toastify";

  // const notify = (message) => toast(message);

  // const CreateQuestion = ({ onQuestionCreated, onClose }) => {
  //   const [questions, setQuestions] = useState([
  //     {
  //       assessment: "",
  //       question_type: "mcq",
  //       content: "",
  //       points: 1,
  //       options: [],
  //     },
  //   ]);

  //   const [assessments, setAssessments] = useState([]);
  //   const [errors, setErrors] = useState({});
  //   const [message, setMessage] = useState("");
  //   const [error, setError] = useState("");

  //   useEffect(() => {
  //     const fetchAssessments = async () => {
  //       try {
  //         const response = await axiosInstance.get("/api/assessments/assessments/");
  //         setAssessments(response.data);
  //       } catch (err) {
  //         console.error("Error fetching assessments:", err);
  //       }
  //     };
  //     fetchAssessments();
  //   }, []);

  //   const handleInputChange = (index, e) => {
  //     const { name, value } = e.target;
  //     const newQuestions = [...questions];
  //     newQuestions[index][name] = value;
  //     setQuestions(newQuestions);
  //   };

  //   const handleOptionChange = (qIndex, oIndex, e) => {
  //     const { name, value, type, checked } = e.target;
  //     const newQuestions = [...questions];
  //     const newOptions = [...newQuestions[qIndex].options];

  //     if (type === "checkbox") {
  //       newOptions[oIndex][name] = checked;
  //       if (checked) {
  //         newOptions.forEach((option, i) => {
  //           if (i !== oIndex) option.is_correct = false;
  //         });
  //       }
  //     } else {
  //       newOptions[oIndex][name] = value;
  //     }

  //     newQuestions[qIndex].options = newOptions;
  //     setQuestions(newQuestions);
  //   };

  //   const addOption = (index) => {
  //     const newQuestions = [...questions];
  //     if (newQuestions[index].options.length < 4) {
  //       newQuestions[index].options.push({ text: "", is_correct: false });
  //       setQuestions(newQuestions);
  //     }
  //   };

  //   const removeOption = (qIndex, oIndex) => {
  //     const newQuestions = [...questions];
  //     newQuestions[qIndex].options = newQuestions[qIndex].options.filter((_, i) => i !== oIndex);
  //     setQuestions(newQuestions);
  //   };

  //   const addQuestion = () => {
  //     setQuestions([
  //       ...questions,
  //       { assessment: "", question_type: "mcq", content: "", points: 1, options: [] },
  //     ]);
  //   };

  //   const removeQuestion = (index) => {
  //     setQuestions(questions.filter((_, i) => i !== index));
  //   };

  //   const handleSubmit = async (e) => {
  //     e.preventDefault();
  //     try {
  //       await Promise.all(questions.map((question) => axiosInstance.post("api/assessments/questions/", question)));
  //       notify("Questions created successfully!");
  //       setMessage("Questions created successfully!");
  //       setError("");
  //       setQuestions([{ assessment: "", question_type: "mcq", content: "", points: 1, options: [] }]);
  //     } catch (err) {
  //       setError("Failed to create questions.");
  //     }
  //   };

  //   return (
  //     <CCardBody>
  //       {message && <CAlert color="success">{message}</CAlert>}
  //       {error && <CAlert color="danger">{error}</CAlert>}
  //       <h2>Create Question</h2>
  //       <CForm onSubmit={handleSubmit}>
  //         {questions.map((question, qIndex) => (
  //           <div key={qIndex} className="mb-4 p-3 border rounded">
  //             <CInputGroup className="mb-3">
  //               <CInputGroupText><CIcon icon={cilEducation} /></CInputGroupText>
  //               <select
  //                 name="assessment"
  //                 value={question.assessment}
  //                 onChange={(e) => handleInputChange(qIndex, e)}
  //                 className="form-control"
  //               >
  //                 <option value="">Select Assessment</option>
  //                 {assessments.map((assessment) => (
  //                   <option key={assessment.id} value={assessment.id}>{assessment.title}</option>
  //                 ))}
  //               </select>
  //             </CInputGroup>
              
  //             <CInputGroup className="mb-3">
  //               <CInputGroupText><CIcon icon={cilDescription} /></CInputGroupText>
  //               <CFormTextarea
  //                 name="content"
  //                 placeholder="Question Content"
  //                 value={question.content}
  //                 onChange={(e) => handleInputChange(qIndex, e)}
  //               />
  //             </CInputGroup>
  //             {/* Points */}
  //         <div className="mb-3">
  //           <CInputGroup>
  //             <CInputGroupText>Points</CInputGroupText>
  //             <CFormInput
  //               type="number"
  //               name="points"
  //               value={question.points}
  //               onChange={handleInputChange}
  //             />
  //           </CInputGroup>
  //         </div>

  //             {question.question_type === "mcq" && (
  //               <div>
  //                 <h6>Options</h6>
  //                 {question.options.map((option, oIndex) => (
  //                   <CInputGroup className="mb-2" key={oIndex}>
  //                     <CFormInput
  //                       type="text"
  //                       name="text"
  //                       placeholder={`Option ${oIndex + 1}`}
  //                       value={option.text}
  //                       onChange={(e) => handleOptionChange(qIndex, oIndex, e)}
  //                     />
  //                     <CButton color="danger" onClick={() => removeOption(qIndex, oIndex)}>Remove</CButton>
  //                     <CInputGroupText>
  //                       <input
  //                         type="checkbox"
  //                         name="is_correct"
  //                         checked={option.is_correct}
  //                         onChange={(e) => handleOptionChange(qIndex, oIndex, e)}
  //                       />
  //                       Correct
  //                     </CInputGroupText>
  //                   </CInputGroup>
  //                 ))}
  //                 <CButton color="primary" onClick={() => addOption(qIndex)}>Add Option</CButton>
  //               </div>
  //             )}

  //             {qIndex !== 0 && (
  //               <CButton color="danger" className="mt-2" onClick={() => removeQuestion(qIndex)}>
  //                 Remove Question
  //               </CButton>
  //             )}
  //           </div>
  //         ))}

  //         <CButton color="success" className="mt-3" onClick={addQuestion}>Add Question</CButton>
  //         <CButton type="submit" color="info" className="w-100 mt-3">Create Questions</CButton>
  //       </CForm>
  //     </CCardBody>
  //   );
  // };

  // export default CreateQuestion;










  import React, { useState, useEffect } from "react";
import {
  CCardBody,
  CForm,
  CFormInput,
  CButton,
  CAlert,
  CInputGroup,
  CInputGroupText,
  CFormTextarea,
} from "@coreui/react";
import { cilEducation, cilDescription, cilTrash } from "@coreui/icons";
import CIcon from "@coreui/icons-react";
import axiosInstance from "../../utils/axiosInstance";
import { toast } from "react-toastify";

const notify = (message) => toast(message);

const CreateQuestion = ({ onQuestionCreated, onClose }) => {
  const [questions, setQuestions] = useState([
    {
      assessment: "",
      question_type: "mcq",
      content: "",
      points: 1,
      options: [],
    },
  ]);

  const [assessments, setAssessments] = useState([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchAssessments = async () => {
      try {
        const response = await axiosInstance.get("/api/assessments/assessments/");
        setAssessments(response.data);
      } catch (err) {
        console.error("Error fetching assessments:", err);
      }
    };
    fetchAssessments();
  }, []);

  const handleInputChange = (index, e) => {
    const { name, value } = e.target;
    const newQuestions = [...questions];
    newQuestions[index][name] = value;
    setQuestions(newQuestions);
  };

  const handleOptionChange = (qIndex, oIndex, e) => {
    const { name, value, type, checked } = e.target;
    const newQuestions = [...questions];
    const newOptions = [...newQuestions[qIndex].options];

    if (type === "checkbox") {
      newOptions[oIndex][name] = checked;
      if (checked) {
        newOptions.forEach((option, i) => {
          if (i !== oIndex) option.is_correct = false;
        });
      }
    } else {
      newOptions[oIndex][name] = value;
    }

    newQuestions[qIndex].options = newOptions;
    setQuestions(newQuestions);
  };

  const addOption = (index) => {
    const newQuestions = [...questions];
    if (newQuestions[index].options.length < 4) {
      newQuestions[index].options.push({ text: "", is_correct: false });
      setQuestions(newQuestions);
    }
  };

  const removeOption = (qIndex, oIndex) => {
    const newQuestions = [...questions];
    newQuestions[qIndex].options = newQuestions[qIndex].options.filter((_, i) => i !== oIndex);
    setQuestions(newQuestions);
  };

  const addQuestion = () => {
    setQuestions([
      ...questions,
      { assessment: "", question_type: "mcq", content: "", points: 1, options: [] },
    ]);
  };

  const removeQuestion = (index) => {
    setQuestions(questions.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await Promise.all(questions.map((question) => axiosInstance.post("api/assessments/questions/", question)));
      notify("Questions created successfully!");
      setMessage("Questions created successfully!");
      setError("");
      setQuestions([{ assessment: "", question_type: "mcq", content: "", points: 1, options: [] }]);
    } catch (err) {
      setError("Failed to create questions.");
    }
  };

  return (
    <CCardBody>
      {message && <CAlert color="success">{message}</CAlert>}
      {error && <CAlert color="danger">{error}</CAlert>}
      <CForm onSubmit={handleSubmit}>
        {questions.map((question, qIndex) => (
          <div key={qIndex} className="mb-4 p-3 border rounded position-relative">
            <CInputGroup className="mb-3">
              <CInputGroupText><CIcon icon={cilEducation} /></CInputGroupText>
              <select
                name="assessment"
                value={question.assessment}
                onChange={(e) => handleInputChange(qIndex, e)}
                className="form-control"
              >
                <option value="">Select Assessment</option>
                {assessments.map((assessment) => (
                  <option key={assessment.id} value={assessment.id}>{assessment.title}</option>
                ))}
              </select>
            </CInputGroup>
            
            <CInputGroup className="mb-3">
              <CInputGroupText><CIcon icon={cilDescription} /></CInputGroupText>
              <CFormTextarea
                name="content"
                placeholder="Question Content"
                value={question.content}
                onChange={(e) => handleInputChange(qIndex, e)}
              />
            </CInputGroup>
            <CInputGroup>
              <CInputGroupText>Points</CInputGroupText>
              <CFormInput
                type="number"
                name="points"
                value={question.points}
                onChange={(e) => handleInputChange(qIndex, e)}
              />
            </CInputGroup>
            
            {question.question_type === "mcq" && (
              <div>
                <h6>Options</h6>
                {question.options.map((option, oIndex) => (
                  <CInputGroup className="mb-2" key={oIndex}>
                    <CFormInput
                      type="text"
                      name="text"
                      placeholder={`Option ${oIndex + 1}`}
                      value={option.text}
                      onChange={(e) => handleOptionChange(qIndex, oIndex, e)}
                    />
                    <CButton color="danger" onClick={() => removeOption(qIndex, oIndex)}>Remove</CButton>
                    <CInputGroupText>
                      <input
                        type="checkbox"
                        name="is_correct"
                        checked={option.is_correct}
                        onChange={(e) => handleOptionChange(qIndex, oIndex, e)}
                      />
                      Correct
                    </CInputGroupText>
                  </CInputGroup>
                ))}
                <CButton color="primary" onClick={() => addOption(qIndex)}>Add Option</CButton>
              </div>
            )}

            {/* Remove Button at Bottom-Right */}
            {questions.length > 1 && (
              <div className="d-flex justify-content-end mt-3">
                <CButton color="danger" onClick={() => removeQuestion(qIndex)}>
                  <CIcon icon={cilTrash} />
                </CButton>
              </div>
            )}
          </div>
        ))}

        <CButton color="success" className="mt-3" onClick={addQuestion}>Add Question</CButton>
        <CButton type="submit" color="info" className="w-100 mt-3">Create Questions</CButton>
      </CForm>
    </CCardBody>
  );
};

export default CreateQuestion;