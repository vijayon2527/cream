import React, { Suspense, useContext, useEffect } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { CSpinner, useColorModes } from "@coreui/react";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import AuthContext, { AuthProvider } from "./components/context/AuthContext";
import LayOut from "./routes/LayOut";

// Pages and Components
import Home from "./Pages/Home";
import About from "./Pages/About";
import Subjects from "./Pages/Subjects";
import Courses from "./Pages/Courses";
import Registration from "./Pages/Registration";
import Team from "./Pages/Team";
import Testimonial from "./Pages/Testimonial";
import Blog from "./Pages/Blog";
import Contact from "./Pages/Contact";
import Colleges from "./Pages/Colleges";
import Companies from "./Pages/Companies";
import Internship from "./Pages/Internship";
import ApplyInternship from "./Pages/ApplyInternship";


// Routes
import DashboardRoutes from "./routes/DashboardRoutes";
import AuthRoutes from "./routes/AuthRoutes";
import PageRoutes from "./routes/PageRoutes";
import UserRoutes from "./routes/UserRoutes";

// Styles
import "./components/dashboard/scss/style.scss";
import "./components/dashboard/scss/examples.scss";
import "./style.css";

const App = () => {
  const { isColorModeSet, setColorMode } = useColorModes("coreui-free-react-admin-template-theme");

  const context = useContext(AuthContext);
  const { user, authTokens } = context || {};

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.href.split("?")[1]);
    const theme = urlParams.get("theme") && urlParams.get("theme").match(/^[A-Za-z0-9\s]+/)[0];
    if (theme) {
      setColorMode(theme);
    }

    if (isColorModeSet()) {
      return;
    }
  }, [isColorModeSet, setColorMode]);

  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastContainer />
        <Suspense fallback={<div className="pt-3 text-center"><CSpinner color="primary" variant="grow" /></div>}>
          <Routes>
            <Route path="/" element={<LayOut />}>
              <Route index element={<Home />} />
              <Route path="about" element={<About />} />
              <Route path="subjects" element={<Subjects />} />
              <Route path="courses" element={<Courses />} />
              <Route path="colleges" element={<Colleges />} />
              <Route path="companies" element={<Companies />} />
              <Route path="registration" element={<Registration />} />
              <Route path="team" element={<Team />} />
              <Route path="testimonial" element={<Testimonial />} />
              <Route path="blog" element={<Blog />} />
              <Route path="contact" element={<Contact />} />
              <Route path="internships" element={<Internship />} />
              <Route path="/apply/:internshipId" element={<ApplyInternship />} />
              {PageRoutes}
              {UserRoutes}
            </Route>
            {AuthRoutes}
            {DashboardRoutes}
          </Routes>
        </Suspense>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
