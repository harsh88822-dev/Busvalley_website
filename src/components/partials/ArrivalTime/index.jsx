import React from "react";
import { useSelector } from "react-redux";
import languageData from "../../../lib/lang.config.json";
import {
  Card,
  CheckBoxUl,
  CommonLabel,
  CommonNavItem,
  Header,
  Input,
} from "./arrivalTime.styles";

const ArrivalTime = ({ arrivalData, handleArrival }) => {
  const { webSettingData } = useSelector((state) => state.busLists);
  const lang = webSettingData?.language || "en";
  return (
    <Card>
      <Header>{languageData?.partial_arrival_time_title?.[lang] || "arrival time"}</Header>
      <CheckBoxUl>
        {arrivalData.length > 0 ? (
          arrivalData.map((item) => (
            <CommonNavItem key={item.id}>
              <Input
                type="checkbox"
                id={item.detail}
                name="arrival"
                value={item.detail}
                onChange={(e) => handleArrival(e)}
              />
              <CommonLabel htmlFor={item.detail}>{item.detail}</CommonLabel>
            </CommonNavItem>
          ))
        ) : (
          <p>{languageData?.partial_arrival_time_empty?.[lang] || "Sorry, no arrival schedule found!"}</p>
        )}
      </CheckBoxUl>
    </Card>
  );
};

export default ArrivalTime;
