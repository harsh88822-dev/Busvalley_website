import React from "react";
import { useSelector } from "react-redux";
import arrowIcon from "../../../assets/images/arrowIcon.png";
import languageData from "../../../lib/lang.config.json";
import { ArrowIcon, ScrollUpButton } from "./ScrollUP.syles.js";

const ScrollUp = () => {
  const { webSettingData } = useSelector((state) => state.busLists);
  const lang = webSettingData?.language || localStorage.getItem("lang") || "en";
  const handleScrollUp = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <ScrollUpButton
      onClick={handleScrollUp}
      aria-label={languageData?.scroll_to_top?.[lang] || "Scroll to top"}
    >
      <ArrowIcon src={arrowIcon} alt="" aria-hidden="true" />
    </ScrollUpButton>
  );
};

export default ScrollUp;
