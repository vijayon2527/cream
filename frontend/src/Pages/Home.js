import React from "react";
import Carousel from "./Carousel";
import About from "./About";
import Subjects from "./Subjects";
import Courses from "./Courses";
import Registration from "./Registration";
import Team from "./Team";
import Testimonial from "./Testimonial";
import Blog from "./Blog";

const Home = () => {
  return (
    <div>
      <Carousel />
      <About />
      <Subjects />
      <Courses />
      <Registration />
      <Team />
      <Testimonial />
      <Blog />
    </div>
  );
};

export default Home;
