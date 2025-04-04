import React from "react";
const STATIC_URL = process.env.REACT_APP_STATIC_URL;

const blogs = [
  { title: "Latest Tech Trends", date: "Jan 01, 2025", img: "img/blog-1.jpg" },
  { title: "Education in Digital Era", date: "Feb 10, 2025", img: "img/blog-2.jpg" },
  { title: "How to Learn Online Effectively", date: "Mar 15, 2025", img: "img/blog-3.jpg" },
];

const Blog = () => (
    <div className="container-fluid py-5">
      <div className="container text-center">
        <h5 className="text-primary text-uppercase mb-3" style={{ letterSpacing: "5px" }}>Our Blog</h5>
        <h1>Latest From Our Blog</h1>
        <div className="row">
          {blogs.map(blog => (
            <div key={blog.id} className="col-lg-4 mb-4">
              <div className="blog-item position-relative overflow-hidden rounded mb-2">
                <img className="img-fluid" src={`${STATIC_URL}/${blog.img}`} alt={blog.title} />
                <a className="blog-overlay text-decoration-none" href="#">
                  <h5 className="text-white mb-3">{blog.title}</h5>
                  <p className="text-primary m-0">{blog.date}</p>
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
  
export default Blog;
