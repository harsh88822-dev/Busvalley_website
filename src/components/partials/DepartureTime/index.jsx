import React from "react";
import { useSelector } from "react-redux";
import languageData from "../../../lib/lang.config.json";
import {
  Card,
  CheckBoxUl,
  CommonLabel,
  CommonNavItem,
  Header,
  InnerCard,
  Input,
} from "./departureTime.styles";

const DepartureTime = ({ departureData, handleDeparture }) => {
  const { webSettingData } = useSelector((state) => state.busLists);
  const lang = webSettingData?.language || "en";
  return (
    <Card>
      <InnerCard>
        <Header>{languageData?.partial_departure_time_title?.[lang] || "Departure Time"}</Header>
        <CheckBoxUl>
          {departureData.length > 0 ? (
            departureData.map((item) => (
              <CommonNavItem key={item.id}>
                <Input
                  type="checkbox"
                  id={item.detail}
                  name="departure"
                  value={item.detail}
                  onChange={(e) => handleDeparture(e)}
                />
                <CommonLabel htmlFor={item.detail}>{item.detail}</CommonLabel>
              </CommonNavItem>
            ))
          ) : (
            <p>{languageData?.partial_departure_time_empty?.[lang] || "Sorry no departure schedule found!"}</p>
          )}
        </CheckBoxUl>
      </InnerCard>
    </Card>
  );
};

export default DepartureTime;
