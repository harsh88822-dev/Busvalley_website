import React from "react";
import arrowIcon from "../../../assets/images/arrowIcon.png";
import { ArrowIcon, ScrollUpButton } from "./ScrollUP.syles.js";

const ScrollUp = () => {
  const handleScrollUp = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <ScrollUpButton onClick={handleScrollUp} aria-label="Scroll to top">
      <ArrowIcon src={arrowIcon} alt="" aria-hidden="true" />
    </ScrollUpButton>
  );
};

export default ScrollUp;
