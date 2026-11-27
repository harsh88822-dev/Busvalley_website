import React from "react";
import { resolveAssetUrl } from "../../../helpers/getOptimizedUrl";
import { Photo } from "./SinglePhoto.styles.js";

const SinglePhoto = ({ img, alt, loading = "lazy", decoding = "async", ...styles }) => {
  const src = resolveAssetUrl(img) || img;
  return (
    <Photo src={src} alt={alt || ""} loading={loading} decoding={decoding} {...styles} />
  );
};

export default SinglePhoto;
