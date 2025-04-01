import React from "react";
import { Outlet } from "react-router-dom";
import Navbar from "../Pages/__Nav";
import Footer from "../Pages/Footer";

const LayOut = () => {

  return (
    <>
      <Navbar />
        <main>
          <Outlet />
        </main>
      <Footer />
    </>
  );
};

export default LayOut;
