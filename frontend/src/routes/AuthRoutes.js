import React, {useContext} from 'react';
import { Route, Navigate } from 'react-router-dom';
import AuthContext from '../components/context/AuthContext';
import VerifyEmail from '../components/users/VerifyEmail';

const Login = React.lazy(() => import('../components/authentication/login/Login'))
const Register = React.lazy(() => import('../components/users/Register'));

const AuthRoute = ({ children }) => {
  const { user } = useContext(AuthContext); // Get user from AuthContext
  return !user ? children : <Navigate to="/dashboard" />; // Redirect to dashboard if logged in
};

const AuthRoutes = [
  <Route 
    exact 
    path="/" 
    name="Login Page" 
    element={
      <AuthRoute>
        <Login />
      </AuthRoute>
    }>
  </Route>,
  <Route exact path="/register" name="Register Page" element={
    <AuthRoute>
      <Register />
    </AuthRoute>
  } />,
  <Route exact path="/api/users/verify-email/:token/" name="Page 404" element={<VerifyEmail/>} />,

];

export default AuthRoutes;