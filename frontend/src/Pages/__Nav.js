import React from "react";
import { NavLink } from "react-router-dom";

const Navbar = () => {
  return (
    <div>
      {/* Topbar Start */}
      <div className="container-fluid d-none d-lg-block topbar" style={{ borderBottom: "2px solid #ddd" }}>
        <div className="row align-items-center py-4 px-xl-5">
          <div className="col-lg-3">
            <NavLink to="/" className="text-decoration-none">
              <h1 className="m-0">
                <span className="text-primary">CREAM</span>PORTAL
              </h1>
            </NavLink>
          </div>
          <div className="col-lg-3 text-right">
            <div className="d-inline-flex align-items-center">
              <i className="fa fa-2x fa-map-marker-alt text-primary mr-3"></i>
              <div className="text-left">
                <h6 className="font-weight-semi-bold mb-1">Our Office</h6>
                <small>123 Street, New York, USA</small>
              </div>
            </div>
          </div>
          <div className="col-lg-3 text-right">
            <div className="d-inline-flex align-items-center">
              <i className="fa fa-2x fa-envelope text-primary mr-3"></i>
              <div className="text-left">
                <h6 className="font-weight-semi-bold mb-1">Email Us</h6>
                <small>gajjalavijay@.com</small>
              </div>
            </div>
          </div>
          <div className="col-lg-3 text-right">
            <div className="d-inline-flex align-items-center">
              <i className="fa fa-2x fa-phone text-primary mr-3"></i>
              <div className="text-left">
                <h6 className="font-weight-semi-bold mb-1">Call Us</h6>
                <small>+9550039872</small>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Navbar Start */}
      <nav className="navbar navbar-expand-lg bg-light navbar-light py-3 px-0"  style={{ borderBottom: "2px solid #ddd" }}>
        <NavLink to="/" className="text-decoration-none d-block d-lg-none">
          <h1 className="m-0">
            <span className="text-primary">E</span>COURSES
          </h1>
        </NavLink>
        <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarCollapse">
          <span className="navbar-toggler-icon"></span>
        </button>
        <div className="collapse navbar-collapse justify-content-between" id="navbarCollapse">
          <div className="navbar-nav py-0">
            <NavLink to="/" className="nav-item nav-link" activeClassName="active">Home</NavLink>
            <NavLink to="/about" className="nav-item nav-link" activeClassName="active">About</NavLink>
            <NavLink to="/colleges" className="nav-item nav-link" activeClassName="active">Colleges</NavLink>
            <NavLink to="/team" className="nav-item nav-link" activeClassName="active">Teachers</NavLink>
            <NavLink to="/companies" className="nav-item nav-link" activeClassName="active">Companies</NavLink>
            <NavLink to="" className="nav-item nav-link" activeClassName="active">InterShip</NavLink>
            <div className="nav-item dropdown">
              <NavLink to="/blog" className="nav-link dropdown-toggle" data-bs-toggle="dropdown">Blog</NavLink>
              <div className="dropdown-menu rounded-0 m-0">
                <NavLink to="/blog" className="dropdown-item" activeClassName="active">Blog List</NavLink>
                <NavLink to="/single" className="dropdown-item" activeClassName="active">Blog Detail</NavLink>
              </div>
            </div>
            <NavLink to="/contact" className="nav-item nav-link" activeClassName="active">Contact</NavLink>
          </div>
          <NavLink className="btn btn-primary py-2 px-4 ml-auto d-none d-lg-block" to="/registration">
            Login
          </NavLink>
        </div>
      </nav>
    </div>
  );
};

export default Navbar;
