import React from "react";
import { useSelector } from "react-redux";
import languageData from "../../../lib/lang.config.json";
import { BusPhotoWrapper, BusImage } from "./BusPhoto.styles.js";

const BusPhoto = ({ singleBusPhoto }) => {
  const { webSettingData } = useSelector((state) => state.busLists);
  const lang = webSettingData?.language || "en";
  if (!singleBusPhoto || singleBusPhoto.length === 0) {
    return (
      <BusPhotoWrapper>
        <div
          style={{
            textAlign: "center",
            padding: "40px 20px",
            color: "#666",
            fontSize: "16px",
          }}
        >
          {languageData?.bus_photo_no_images_message?.[lang] || "No bus images available"}
          <br />
          <span style={{ fontSize: "14px" }}>
            {languageData?.bus_photo_no_images_submessage?.[lang] || "Please check back later."}
          </span>
        </div>
      </BusPhotoWrapper>
    );
  }

  return (
    <BusPhotoWrapper>
      {singleBusPhoto?.map((item) => (
        <BusImage
          src={item.img_path}
          alt={languageData?.bus_photo_alt?.[lang] || "Bus"}
          key={item.id}
        />
      ))}
    </BusPhotoWrapper>
  );
};

export default BusPhoto;
