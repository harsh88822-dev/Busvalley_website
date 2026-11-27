import React from "react";
import { resolveAssetUrl } from "../../../helpers/getOptimizedUrl";
import { AdvertisementWrapper } from "./Advertisment.styles";

const Advertisment = ({ advertisement }) => {
  const imageSrc = resolveAssetUrl(advertisement?.image_path);
  return (
    <AdvertisementWrapper>
      {
        !imageSrc ? <></> : <>
          <a href={advertisement?.link}>
            <img src={imageSrc} alt="add" />
          </a></>
      }
    </AdvertisementWrapper>
  );
};

export default Advertisment;
