import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import checkboxIcon from "../../../assets/checkbox.svg";
import languageData from "../../../lib/lang.config.json";
import { useRTLContext } from "../../RTLProvider";
import {
  CheckboxIcon,
  Facilities,
  FacilitiesHeader,
  FacilitiesText,
  FacilitiesUl,
  SingleFacilities,
} from "./BusFacilities.styles.js";

const BusFacilities = ({ facility }) => {
  const { webSettingData } = useSelector((state) => state.busLists);
  const { isRTL } = useRTLContext();
  const [facilityList, setFacilityList] = useState([]);
  const [availableFacilities, setAvailableFacilities] = useState([]);

  useEffect(() => {
    // Fetch all available facilities from the API
    fetch(`${process.env.REACT_APP_API_MODULE_DOMAIN}/facilities`)
      .then((res) => res.json())
      .then((data) => {
        const list = Array.isArray(data?.data)
          ? data.data
          : Array.isArray(data)
            ? data
            : [];
        setAvailableFacilities(list);
      })
      .catch((error) => {
        console.error("Error fetching facilities:", error);
        setAvailableFacilities([]);
      });

    // Process the facility prop from tripData
    if (
      facility &&
      String(facility).trim() !== "" &&
      facility !== "0" &&
      facility !== "null"
    ) {
      let facilityIds = [];

      if (typeof facility === "string") {
        facilityIds = facility
          .split(",")
          .map((id) => id.trim())
          .filter((id) => id !== "");
      } else if (typeof facility === "number") {
        facilityIds = [facility.toString()];
      } else if (Array.isArray(facility)) {
        facilityIds = facility.map((id) => id.toString());
      }

      setFacilityList(facilityIds);
    } else {
      setFacilityList([]);
    }
  }, [facility]);

  const facilityName = (id) => {
    const list = Array.isArray(availableFacilities) ? availableFacilities : [];
    const selectedItem = list.find(
      (item) => String(item?.id) === String(id)
    );
    return selectedItem?.name || ` ${id}`;
  };

  return (
    <Facilities isRTL={isRTL}>
      <FacilitiesHeader isRTL={isRTL}>
        {languageData?.booking_page_bus_facilities?.[webSettingData?.language] ||
          "Bus Facilities"}
      </FacilitiesHeader>
      <FacilitiesUl>
        {facilityList.length > 0 ? (
          facilityList.map((facilityId, index) => (
            <SingleFacilities key={index} isRTL={isRTL}>
              <CheckboxIcon
                src={checkboxIcon}
                alt="checkboxIcon"
                isRTL={isRTL}
              />
              <FacilitiesText>{facilityName(facilityId)}</FacilitiesText>
            </SingleFacilities>
          ))
        ) : (
          <SingleFacilities isRTL={isRTL}>
            <FacilitiesText>
              {languageData?.bus_facilities_empty?.[webSettingData?.language || "en"] || "No facilities available"}
            </FacilitiesText>
          </SingleFacilities>
        )}
      </FacilitiesUl>
    </Facilities>
  );
};

export default BusFacilities;
