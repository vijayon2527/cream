import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  CButton, CCard, CCardBody, CCol, CContainer, CForm,
  CFormInput, CInputGroup, CInputGroupText, CRow, CSpinner
} from '@coreui/react';
import CIcon from '@coreui/icons-react';
import { cilLockLocked, cilUser } from '@coreui/icons';
import AuthContext from '../components/context/AuthContext';
const Login = () => {
  const { loginUser } = useContext(AuthContext);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    setErrors({ ...errors, [name]: '' });
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.email) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Invalid email format';
    
    if (!formData.password) newErrors.password = 'Password is required';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setLoading(true);
    try {
      const response = await loginUser(formData);
      const { user, access, refresh, college } = response; // Ensure your API response includes `college`
  
      localStorage.setItem("access_token", access);
      localStorage.setItem("refresh_token", refresh);
      localStorage.setItem("user", JSON.stringify(user));
  
      if (college) {
        localStorage.setItem("college", JSON.stringify(college));
      }
  
      navigate('/dashboard');
    } catch (err) {
      console.error('Login error:', err.response?.data || err.message);
      setErrors({ general: err.response?.data?.message || 'Login failed. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-fluid bg-registration py-5" style={{ margin: "90px 0" }}>
      <div className="container py-5">
        <div className="row align-items-center">
          <div className="col-lg-7 mb-5 mb-lg-0">
            <div className="mb-4">
              <h5 className="text-primary text-uppercase mb-3" style={{ letterSpacing: "5px" }}>
                Welcome Back
              </h5>
              <h1 className="text-white">Login to Your Account</h1>
            </div>
            <p className="text-white">
              Login to access your personalized dashboard and start managing your courses, registrations, and more.
            </p>
            <ul className="list-inline text-white m-0">
              <li className="py-2">
                <i className="fa fa-check text-primary mr-3"></i>Secure Login
              </li>
              <li className="py-2">
                <i className="fa fa-check text-primary mr-3"></i>Access to Courses & Materials
              </li>
              <li className="py-2">
                <i className="fa fa-check text-primary mr-3"></i>Manage Account Settings
              </li>
            </ul>
          </div>
          <div className="col-lg-5">
            <div className="card border-0">
              <div className="card-header bg-light text-center p-4">
                <h1 className="m-0">Sign In Now</h1>
              </div>
              <div className="card-body rounded-bottom bg-primary p-5">
                <form onSubmit={handleSubmit}>
                  <CInputGroup className="mb-3">
                    <CInputGroupText>
                      <CIcon icon={cilUser} />
                    </CInputGroupText>
                    <CFormInput
                      placeholder="Email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      className={errors.email ? 'is-invalid' : ''}
                    />
                  </CInputGroup>
                  {errors.email && <div className="text-danger">{errors.email}</div>}

                  <CInputGroup className="mb-3">
                    <CInputGroupText>
                      <CIcon icon={cilLockLocked} />
                    </CInputGroupText>
                    <CFormInput
                      type="password"
                      placeholder="Password"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      className={errors.password ? 'is-invalid' : ''}
                    />
                  </CInputGroup>
                  {errors.password && <div className="text-danger">{errors.password}</div>}

                  <CButton type="submit" color="dark" className="w-100" disabled={loading}>
                    {loading ? <CSpinner size="sm" /> : 'Login'}
                  </CButton>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
