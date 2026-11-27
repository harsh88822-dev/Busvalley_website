import React from "react";
import { useSelector } from "react-redux";
import languageData from "../../../lib/lang.config.json";
import { Wrapper } from "./Laggues.styles.js";

const Laggues = () => {
  const { webSettingData } = useSelector((state) => state.busLists);
  const lang = webSettingData?.language || "en";
  return (
    <Wrapper>
      <h4>{languageData?.common_coming_soon?.[lang] || "Coming soon"}</h4>
    </Wrapper>
  );
};

export default Laggues;
