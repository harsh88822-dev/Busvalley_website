import React from "react";
import languageData from "../../../lib/lang.config.json";
import { getBilingualLabelPair } from "../../../helpers/langLabel";
import {
  BilingualAr,
  BilingualEn,
  BilingualLabelWrapper,
} from "./BilingualLabel.styles";

const BilingualLabel = ({
  labelKey,
  fallbackEn = "",
  color,
  light = false,
  className,
  as = "span",
  size = "md",
  align,
}) => {
  const { en, ar } = getBilingualLabelPair(
    languageData?.[labelKey],
    fallbackEn
  );
  const enColor = light ? "#e2e8f0" : color;
  const arColor = light ? "#cbd5e1" : color;

  return (
    <BilingualLabelWrapper as={as} className={className} $align={align}>
      <BilingualEn $color={enColor} $size={size}>
        {en}
      </BilingualEn>
      {ar ? (
        <BilingualAr $color={arColor} $size={size}>
          {ar}
        </BilingualAr>
      ) : null}
    </BilingualLabelWrapper>
  );
};

export default BilingualLabel;
