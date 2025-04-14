import React, { useEffect, useState } from 'react';
import axiosInstance from '../../utils/axiosInstance';
import {
  CCard, CCardBody, CCardHeader, CButton, CAlert, CFormCheck, CSpinner,
  CContainer, CRow, CCol, CBadge
} from '@coreui/react';

const StudentAssessment = () => {
  const [assessments, setAssessments] = useState([]);
  const [selectedAssessment, setSelectedAssessment] = useState(null);
  const [answers, setAnswers] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [timeLeft, setTimeLeft] = useState(null);
  const [timerInterval, setTimerInterval] = useState(null);
  const [notification, setNotification] = useState('');
  const [submittedIds, setSubmittedIds] = useState([]);
  const [expiredTime, setExpiredTime] = useState(null);

  // Fetch assessments
  useEffect(() => {
    axiosInstance
      .get('/api/students/student/assessments/', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      })
      .then(res => {
        const data = Array.isArray(res.data) ? res.data : [];
        const submitted = data.filter(a => a.submitted).map(a => a.id);
        setSubmittedIds(submitted);
        setAssessments(data);
      })
      .catch(err => {
        console.error(err);
        setError('Failed to load assessments');
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSelectAssessment = (assessment) => {
    const now = new Date();
    const deadline = new Date(`${assessment.assigned_date}T${assessment.assigned_time}`);
    deadline.setMinutes(deadline.getMinutes() + assessment.duration);
    const remaining = Math.floor((deadline - now) / 1000); // in seconds

    if (remaining <= 0) {
      setNotification('⛔ Time limit for this assessment has expired.');
      return;
    }

    setSelectedAssessment(assessment);
    setAnswers({});
    setTimeLeft(remaining);
    const expirationDateTime = new Date(now.getTime() + remaining * 1000);
    setExpiredTime(expirationDateTime);

    const interval = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          setExpiredTime(new Date());
          handleSubmitAttempt(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    setTimerInterval(interval);
  };

  const formatTime = (seconds) => {
    const h = String(Math.floor(seconds / 3600)).padStart(2, '0');
    const m = String(Math.floor((seconds % 3600) / 60)).padStart(2, '0');
    const s = String(seconds % 60).padStart(2, '0');
    return `${h}:${m}:${s}`;
  };

  const handleOptionChange = (questionId, optionId) => {
    setAnswers(prev => ({ ...prev, [questionId]: optionId }));
  };

  const handleSubmitAttempt = (auto = false) => {
    if (!selectedAssessment) return;
    if (timerInterval) clearInterval(timerInterval);
    setSubmitting(true);

    const payload = {
      assessment: selectedAssessment.id,
      answers: Object.entries(answers).map(([questionId, selected_option]) => ({
        question: parseInt(questionId),
        selected_option
      }))
    };

    axiosInstance
      .post('/api/students/assessment-attempts/', payload, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      })
      .then(() => {
        setNotification(auto ? "⌛ Time's up! Assessment auto-submitted." : "✅ Assessment submitted successfully.");
        setSubmittedIds(prev => [...prev, selectedAssessment.id]);
        setSelectedAssessment(null);
        setAnswers({});
        setTimeLeft(null);
      })
      .catch(err => {
        console.error(err);
        setNotification('❌ Submission failed due to the time expired.');
      })
      .finally(() => setSubmitting(false));
  };

  if (loading) return <CSpinner color="primary" />;

  return (
    <CContainer className="py-4">
      <CRow>
        <CCol>
          {notification && (
            <CAlert color="info" dismissible onClose={() => setNotification('')}>
              {notification}
            </CAlert>
          )}

          {!selectedAssessment && assessments.length === 0 && (
            <CAlert color="warning">No assessments available for you.</CAlert>
          )}

          {!selectedAssessment && assessments.map((assessment) => (
            <CCard key={assessment.id} className="mb-3">
              <CCardHeader>
                <strong>{assessment.title}</strong>
                {submittedIds.includes(assessment.id) && (
                  <CBadge color="success" className="ms-3">Submitted</CBadge>
                )}
              </CCardHeader>
              <CCardBody>
            <p>Assigned: {assessment.assigned_date} at {assessment.assigned_time}</p>
            <p>Courses: {assessment.courses} courses</p>
            <p>Duration: {assessment.duration} minutes</p>

            {(() => {
              const now = new Date();
              const deadline = new Date(`${assessment.assigned_date}T${assessment.assigned_time}`);
              deadline.setMinutes(deadline.getMinutes() + assessment.duration);
              const isExpired = now > deadline;
              const isSubmitted = submittedIds.includes(assessment.id);

              if (isSubmitted) {
                return <CBadge color="success">✅ Submitted successfully!</CBadge>;
              } else if (isExpired) {
                return <CBadge color="danger">⛔ Assessment Expired</CBadge>;
              } else {
                return (
                  <CButton
                    color="primary"
                    onClick={() => handleSelectAssessment(assessment)}
                  >
                    Attempt Assessment
                  </CButton>
                );
              }
            })()}
          </CCardBody>
            </CCard>
          ))}

          {selectedAssessment && (
            <CCard>
              <CCardHeader className="d-flex justify-content-between">
                <strong>{selectedAssessment.title}</strong>
                <CBadge color="dark">
                  Time left: {formatTime(timeLeft || 0)}
                </CBadge>
              </CCardHeader>
              <CCardBody>
                <p>Subject: {selectedAssessment.subject || 'N/A'}</p>
                {expiredTime && (
                  <p className="text-danger">
                    ⏰ Assessment will expire at: <strong>{expiredTime.toLocaleTimeString()}</strong>
                  </p>
                )}
                {selectedAssessment.questions.map((question) => (
                  <div key={question.id} className="mb-4">
                    <strong>{question.content}</strong>
                    {question.options.map((option) => (
                      <CFormCheck
                        key={option.id}
                        type="radio"
                        name={`question-${question.id}`}
                        label={option.text}
                        checked={answers[question.id] === option.id}
                        onChange={() => handleOptionChange(question.id, option.id)}
                      />
                    ))}
                  </div>
                ))}
                <div className="d-flex gap-2 mt-4">
                  <CButton color="success" onClick={() => handleSubmitAttempt(false)} disabled={submitting}>
                    {submitting ? 'Submitting...' : 'Submit'}
                  </CButton>
                  <CButton
                    color="danger"
                    onClick={() => {
                      if (timerInterval) clearInterval(timerInterval);
                      setSelectedAssessment(null);
                      setTimeLeft(null);
                      setExpiredTime(null);
                    }}
                  >
                    Cancel
                  </CButton>
                </div>
              </CCardBody>
            </CCard>
          )}
        </CCol>
      </CRow>
    </CContainer>
  );
};

export default StudentAssessment;



// import React, { useEffect, useState } from 'react';
// import axiosInstance from '../../utils/axiosInstance';
// import {
//   CCard, CCardBody, CCardHeader, CButton, CAlert, CFormCheck, CSpinner,
//   CContainer, CRow, CCol, CBadge
// } from '@coreui/react';

// const StudentAssessment = () => {
//   const [assessments, setAssessments] = useState([]);
//   const [selectedAssessment, setSelectedAssessment] = useState(null);
//   const [answers, setAnswers] = useState({});
//   const [submitting, setSubmitting] = useState(false);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState('');
//   const [timeLeft, setTimeLeft] = useState(null);
//   const [timerInterval, setTimerInterval] = useState(null);
//   const [notification, setNotification] = useState('');
//   const [submittedIds, setSubmittedIds] = useState([]);
//   const [expiredTime, setExpiredTime] = useState(null);

//   // Fetch assessments
//   useEffect(() => {
//     axiosInstance
//       .get('/api/students/student/assessments/', {
//         headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
//       })
//       .then(res => {
//         const data = Array.isArray(res.data) ? res.data : [];
//         const submitted = data.filter(a => a.submitted).map(a => a.id);
//         setSubmittedIds(submitted);
//         setAssessments(data);
//       })
//       .catch(err => {
//         console.error(err);
//         setError('Failed to load assessments');
//       })
//       .finally(() => setLoading(false));
//   }, []);

//   const handleSelectAssessment = (assessment) => {
//     const now = new Date();
//     const startTime = new Date(`${assessment.assigned_date}T${assessment.assigned_time}`);
//     const deadline = new Date(startTime);
//     deadline.setMinutes(deadline.getMinutes() + assessment.duration);

//     if (now < startTime) {
//       setNotification('🕒 Assessment has not started yet.');
//       return;
//     }

//     const remaining = Math.floor((deadline - now) / 1000); // in seconds
//     if (remaining <= 0) {
//       setNotification('⛔ Time limit for this assessment has expired.');
//       return;
//     }

//     setSelectedAssessment(assessment);
//     setAnswers({});
//     setTimeLeft(remaining);
//     const expirationDateTime = new Date(now.getTime() + remaining * 1000);
//     setExpiredTime(expirationDateTime);

//     const interval = setInterval(() => {
//       setTimeLeft(prev => {
//         if (prev <= 1) {
//           clearInterval(interval);
//           setExpiredTime(new Date());
//           handleSubmitAttempt(true);
//           return 0;
//         }
//         return prev - 1;
//       });
//     }, 1000);

//     setTimerInterval(interval);
//   };

//   const formatTime = (seconds) => {
//     const h = String(Math.floor(seconds / 3600)).padStart(2, '0');
//     const m = String(Math.floor((seconds % 3600) / 60)).padStart(2, '0');
//     const s = String(seconds % 60).padStart(2, '0');
//     return `${h}:${m}:${s}`;
//   };

//   const handleOptionChange = (questionId, optionId) => {
//     setAnswers(prev => ({ ...prev, [questionId]: optionId }));
//   };

//   const handleSubmitAttempt = (auto = false) => {
//     if (!selectedAssessment) return;
//     if (timerInterval) clearInterval(timerInterval);
//     setSubmitting(true);

//     const payload = {
//       assessment: selectedAssessment.id,
//       answers: Object.entries(answers).map(([questionId, selected_option]) => ({
//         question: parseInt(questionId),
//         selected_option
//       }))
//     };

//     axiosInstance
//       .post('/api/students/assessment-attempts/', payload, {
//         headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
//       })
//       .then(() => {
//         setNotification(auto ? "⌛ Time's up! Assessment auto-submitted." : "✅ Assessment submitted successfully.");
//         setSubmittedIds(prev => [...prev, selectedAssessment.id]);
//         setSelectedAssessment(null);
//         setAnswers({});
//         setTimeLeft(null);
//         setExpiredTime(null);
//       })
//       .catch(err => {
//         console.error(err);
//         setNotification('❌ Submission failed due to the time expired.');
//       })
//       .finally(() => setSubmitting(false));
//   };

//   if (loading) return <CSpinner color="primary" />;

//   return (
//     <CContainer className="py-4">
//       <CRow>
//         <CCol>
//           {notification && (
//             <CAlert color="info" dismissible onClose={() => setNotification('')}>
//               {notification}
//             </CAlert>
//           )}

//           {!selectedAssessment && assessments.length === 0 && (
//             <CAlert color="warning">No assessments available for you.</CAlert>
//           )}

//           {!selectedAssessment && assessments.map((assessment) => (
//             <CCard key={assessment.id} className="mb-3">
//               <CCardHeader>
//                 <strong>{assessment.title}</strong>
//                 {submittedIds.includes(assessment.id) && (
//                   <CBadge color="success" className="ms-3">Submitted</CBadge>
//                 )}
//               </CCardHeader>
//               <CCardBody>
//                 <p>Assigned: {assessment.assigned_date} at {assessment.assigned_time}</p>
//                 <p>Courses: {assessment.courses} courses</p>
//                 <p>Duration: {assessment.duration || assessment.assessment?.duration || 'N/A'} minutes</p>

//                 {(() => {
//                   const now = new Date();
//                   const startTime = new Date(`${assessment.assigned_date}T${assessment.assigned_time}`);
//                   const deadline = new Date(startTime);
//                   deadline.setMinutes(deadline.getMinutes() + assessment.duration);

//                   const isSubmitted = submittedIds.includes(assessment.id);
//                   const isExpired = now > deadline;
//                   const isTooEarly = now < startTime;

//                   if (isSubmitted) {
//                     return <CBadge color="success">✅ You have already submitted</CBadge>;
//                   } else if (isExpired) {
//                     return <CBadge color="danger">⛔ Assessment Expired</CBadge>;
//                   } else if (isTooEarly) {
//                     return <CBadge color="warning">🕒 Not Yet Started</CBadge>;
//                   } else {
//                     return (
//                       <CButton
//                         color="primary"
//                         onClick={() => handleSelectAssessment(assessment)}
//                       >
//                         Attempt Assessment
//                       </CButton>
//                     );
//                   }
//                 })()}
//               </CCardBody>
//             </CCard>
//           ))}

//           {selectedAssessment && (
//             <CCard>
//               <CCardHeader className="d-flex justify-content-between">
//                 <strong>{selectedAssessment.title}</strong>
//                 <CBadge color="dark">
//                   Time left: {formatTime(timeLeft || 0)}
//                 </CBadge>
//               </CCardHeader>
//               <CCardBody>
//                 <p>Subject: {selectedAssessment.subject || 'N/A'}</p>
//                 {expiredTime && (
//                   <p className="text-danger">
//                     ⏰ Assessment will expire at: <strong>{expiredTime.toLocaleTimeString()}</strong>
//                   </p>
//                 )}
//                 {selectedAssessment.questions.map((question) => (
//                   <div key={question.id} className="mb-4">
//                     <strong>{question.content}</strong>
//                     {question.options.map((option) => (
//                       <CFormCheck
//                         key={option.id}
//                         type="radio"
//                         name={`question-${question.id}`}
//                         label={option.text}
//                         checked={answers[question.id] === option.id}
//                         onChange={() => handleOptionChange(question.id, option.id)}
//                       />
//                     ))}
//                   </div>
//                 ))}
//                 <div className="d-flex gap-2 mt-4">
//                   <CButton color="success" onClick={() => handleSubmitAttempt(false)} disabled={submitting}>
//                     {submitting ? 'Submitting...' : 'Submit'}
//                   </CButton>
//                   <CButton
//                     color="danger"
//                     onClick={() => {
//                       if (timerInterval) clearInterval(timerInterval);
//                       setSelectedAssessment(null);
//                       setTimeLeft(null);
//                       setExpiredTime(null);
//                     }}
//                   >
//                     Cancel
//                   </CButton>
//                 </div>
//               </CCardBody>
//             </CCard>
//           )}
//         </CCol>
//       </CRow>
//     </CContainer>
//   );
// };

// export default StudentAssessment;
