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
import { cilEducation, cilDescription } from "@coreui/icons";
import CIcon from "@coreui/icons-react";
import axiosInstance from "../../utils/axiosInstance";
import { toast } from "react-toastify";

const notify = (message) => toast(message);

const UpdateQuestion = ({ question, onClose, onUpdate }) => {
  const [updatedQuestion, setUpdatedQuestion] = useState(question);
  const [assessments, setAssessments] = useState([]);
  const [errors, setErrors] = useState({});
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

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setUpdatedQuestion((prevQuestion) => ({
      ...prevQuestion,
      [name]: value,
    }));
  };

  const handleOptionChange = (oIndex, e) => {
    const { name, value, type, checked } = e.target;
    const newOptions = [...updatedQuestion.options];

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

    setUpdatedQuestion((prevQuestion) => ({
      ...prevQuestion,
      options: newOptions,
    }));
  };

  const addOption = () => {
    const newOptions = [...updatedQuestion.options];
    if (newOptions.length < 4) {
      newOptions.push({ text: "", is_correct: false });
      setUpdatedQuestion((prevQuestion) => ({
        ...prevQuestion,
        options: newOptions,
      }));
    }
  };

  const removeOption = (oIndex) => {
    const newOptions = updatedQuestion.options.filter((_, i) => i !== oIndex);
    setUpdatedQuestion((prevQuestion) => ({
      ...prevQuestion,
      options: newOptions,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axiosInstance.put(`/api/assessments/questions/${updatedQuestion.id}/`, updatedQuestion);
      notify("Question updated successfully!");
      setMessage("Question updated successfully!");
      setError("");
      onUpdate();
      onClose();
    } catch (err) {
      setError("Failed to update question.");
    }
  };

  return (
    <CCardBody>
      {message && <CAlert color="success">{message}</CAlert>}
      {error && <CAlert color="danger">{error}</CAlert>}
      <h2>Update Question</h2>
      <CForm onSubmit={handleSubmit}>
        <div className="mb-4 p-3 border rounded">
          <CInputGroup className="mb-3">
            <CInputGroupText><CIcon icon={cilEducation} /></CInputGroupText>
            <select
              name="assessment"
              value={updatedQuestion.assessment}
              onChange={handleInputChange}
              className="form-control"
            >
              <option value="">Select Assessment</option>
              {assessments.map((assessment) => (
                <option key={assessment.id} value={assessment.id}>
                  {assessment.title}
                </option>
              ))}
            </select>
          </CInputGroup>

          <CInputGroup className="mb-3">
            <CInputGroupText><CIcon icon={cilDescription} /></CInputGroupText>
            <CFormTextarea
              name="content"
              placeholder="Question Content"
              value={updatedQuestion.content}
              onChange={handleInputChange}
            />
          </CInputGroup>

          {/* Points */}
          <div className="mb-3">
            <CInputGroup>
              <CInputGroupText>Points</CInputGroupText>
              <CFormInput
                type="number"
                name="points"
                value={updatedQuestion.points}
                onChange={handleInputChange}
              />
            </CInputGroup>
          </div>

          {updatedQuestion.question_type === "mcq" && (
            <div>
              <h6>Options</h6>
              {updatedQuestion.options.map((option, oIndex) => (
                <CInputGroup className="mb-2" key={oIndex}>
                  <CFormInput
                    type="text"
                    name="text"
                    placeholder={`Option ${oIndex + 1}`}
                    value={option.text}
                    onChange={(e) => handleOptionChange(oIndex, e)}
                  />
                  <CButton color="danger" onClick={() => removeOption(oIndex)}>
                    Remove
                  </CButton>
                  <CInputGroupText>
                    <input
                      type="checkbox"
                      name="is_correct"
                      checked={option.is_correct}
                      onChange={(e) => handleOptionChange(oIndex, e)}
                    />
                    Correct
                  </CInputGroupText>
                </CInputGroup>
              ))}
              <CButton color="primary" onClick={addOption}>Add Option</CButton>
            </div>
          )}
        </div>

        <CButton type="submit" color="info" className="w-100 mt-3">
          Update Question
        </CButton>
      </CForm>
    </CCardBody>
  );
};

export default UpdateQuestion;
