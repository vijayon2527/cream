import React, { useContext } from "react";
import { Outlet } from "react-router-dom";
import Navbar from "../Pages/__Nav";
import Footer from "../Pages/Footer";
import AuthContext from "../components/context/AuthContext";

const LayOut = () => {
  const { authTokens } = useContext(AuthContext) || {}; // Safely access context

  return (
    <>
      {!authTokens && <Navbar />} {/* Show Navbar only if user is not logged in */}
      <main>
        <Outlet />
      </main>
      {!authTokens && <Footer />} {/* Show Footer only if user is not logged in */}
    </>
  );
};

export default LayOut;
