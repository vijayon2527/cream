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

const notify = (message) => toast.success(message);

const CreateQuestion = ({ onClose, assessmentId, onQuestionCreated, fetchQuestionPaper }) => {
  const [questions, setQuestions] = useState([
    {
      assessment: assessmentId,
      question_type: "mcq",
      content: "",
      points: 1,
      options: [],
    },
  ]);
  const [assessmentTitle, setAssessmentTitle] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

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
      { assessment: assessmentId, question_type: "mcq", content: "", points: 1, options: [] },
    ]);
  };

  const removeQuestion = (index) => {
    setQuestions(questions.filter((_, i) => i !== index));
  };

  const handleQuestionCreated = (createdQuestions) => {
    notify("Questions created successfully!");
    if (onQuestionCreated) onQuestionCreated(createdQuestions);
    if (onClose) onClose();
  };

  const isFormValid = questions.every(
    (q) =>
      q.content.trim() &&
      q.options.length >= 2 &&
      q.options.some((opt) => opt.is_correct)
  );

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isFormValid) {
      setError("Please ensure all questions have content, at least 2 options, and 1 correct answer.");
      return;
    }

    try {
      const createdQuestions = await Promise.all(
        questions.map((question) => axiosInstance.post("api/assessments/questions/", question))
      );
      notify("Questions created successfully!");
      // Immediately update question paper
      if (fetchQuestionPaper) {
        await fetchQuestionPaper(assessmentId);
      }
  
      if (onQuestionCreated) {
        createdQuestions.forEach((res) => {
          onQuestionCreated(res.data);
        });
      }
  
      // Close modal
      console.log('Closing modal...');
  
      if (onClose) {
        onClose();  // This should trigger modal close
      }
  
      // Reset questions
      setQuestions([{
        assessment: assessmentId,
        question_type: "mcq",
        content: "",
        points: 1,
        options: [],
      }]);
  
    } catch (err) {
      console.error(err);
      setError("Failed to create questions.");
    }
  };

  useEffect(() => {
    const fetchAssessmentTitle = async () => {
      try {
        const response = await axiosInstance.get(`/api/assessments/assessments/${assessmentId}/`);
        setAssessmentTitle(response.data.title);
      } catch (error) {
        console.error("Failed to fetch assessment title:", error);
      }
    };

    if (assessmentId) {
      fetchAssessmentTitle();
    }
  }, [assessmentId]);

  return (
    <CCardBody>
      {message && <CAlert color="success">{message}</CAlert>}
      {error && <CAlert color="danger">{error}</CAlert>}
      <CForm onSubmit={handleSubmit}>
        {questions.map((question, qIndex) => (
          <div key={qIndex} className="mb-4 p-3 border rounded position-relative">
            {/* Assessment title */}
            <CInputGroup className="mb-3">
              <CInputGroupText>
                <CIcon icon={cilEducation} />
              </CInputGroupText>
              <span className="form-control">
                Assessment: {assessmentTitle || assessmentId}
              </span>
            </CInputGroup>

            {/* Question content */}
            <CInputGroup className="mb-3">
              <CInputGroupText>
                <CIcon icon={cilDescription} />
              </CInputGroupText>
              <CFormTextarea
                name="content"
                placeholder="Question Content"
                value={question.content}
                onChange={(e) => handleInputChange(qIndex, e)}
              />
            </CInputGroup>

            {/* Points */}
            <CInputGroup className="mb-3">
              <CInputGroupText>Points</CInputGroupText>
              <CFormInput
                type="number"
                name="points"
                value={question.points}
                onChange={(e) => handleInputChange(qIndex, e)}
              />
            </CInputGroup>

            {question.question_type === "mcq" && (
              <div className="mt-3">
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
                    <CButton color="danger" onClick={() => removeOption(qIndex, oIndex)}>
                      Remove
                    </CButton>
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
                <CButton color="primary" className="mt-2" onClick={() => addOption(qIndex)}>
                  Add Option
                </CButton>
              </div>
            )}

            {/* Remove Question */}
            {questions.length > 1 && (
              <div className="d-flex justify-content-end mt-3">
                <CButton color="danger" onClick={() => removeQuestion(qIndex)}>
                  <CIcon icon={cilTrash} />
                </CButton>
              </div>
            )}
          </div>
        ))}

        {/* Buttons */}
        <CButton color="success" className="mt-3" onClick={addQuestion}>
          Add Question
        </CButton>
        <CButton type="submit" color="info" className="w-100 mt-3">
          Create Questions
        </CButton>
      </CForm>
    </CCardBody>
  );
};

export default CreateQuestion;
