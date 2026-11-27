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
} from "./busType.styles.js";

const BusType = ({ fleet, handleBusTypeChange }) => {
  const { webSettingData } = useSelector((state) => state.busLists);
  const lang = webSettingData?.language || "en";
  return (
    <Card>
      <InnerCard>
        <Header>{languageData?.partial_bus_type_title?.[lang] || "bus types"}</Header>
        <CheckBoxUl>
          {fleet.length > 0 ? (
            fleet.map((item) => (
              <CommonNavItem key={item.id}>
                <Input
                  type="checkbox"
                  id={item.type}
                  name="vehicle1"
                  data-fleetid={item.id}
                  value={item.type}
                  onChange={(e) => handleBusTypeChange(e)}
                />
                <CommonLabel htmlFor={item.type}>{item.type}</CommonLabel>
              </CommonNavItem>
            ))
          ) : (
            <p>{languageData?.partial_bus_type_empty?.[lang] || "Sorry, no bus type found!"}</p>
          )}
        </CheckBoxUl>
      </InnerCard>
    </Card>
  );
};

export default BusType;
