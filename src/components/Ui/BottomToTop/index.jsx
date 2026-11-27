import React from "react";
import { useSelector } from "react-redux";
import languageData from "../../../lib/lang.config.json";
import ScrollToTop from "react-scroll-up";
import { Text } from "./BottomToTop.styles";

const BottomToTop = () => {
  const { webSettingData } = useSelector((state) => state.busLists);
  const lang = webSettingData?.language || "en";
  return (
    <div>
      <ScrollToTop showUnder={160} duration={5}>
        <Text>{languageData?.scroll_to_top_short?.[lang] || "UP"}</Text>
      </ScrollToTop>
    </div>
  );
};

export default BottomToTop;
