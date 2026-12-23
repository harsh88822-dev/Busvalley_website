import { FaSuitcaseRolling } from "react-icons/fa";
import languageData from "../../../lib/lang.config.json";
import { LuggageChip, LuggageChipInline, TripAmenitySlot } from "./LuggageIcon.styles.js";

const defaultLuggageTitle = () => {
  let lang = "en";
  try {
    lang = localStorage.getItem("lang") || "en";
  } catch (error) {
    lang = "en";
  }
  return languageData?.booking_page_luggage_service_label?.[lang] || "Luggage service";
};

const ICON_SIZES = {
  sm: 11,
  md: 13,
};

const LuggageIcon = ({
  title = defaultLuggageTitle(),
  label = "",
  size = "md",
  showLabel = true,
  inline = false,
  className,
}) => {
  const Chip = inline ? LuggageChipInline : LuggageChip;
  const iconSize = ICON_SIZES[size] || ICON_SIZES.md;

  return (
    <Chip
      className={className}
      title={title}
      aria-label={title}
      $size={size}
      $showLabel={showLabel && Boolean(label)}
    >
      <FaSuitcaseRolling size={iconSize} aria-hidden />
      {showLabel && label ? <span>{label}</span> : null}
    </Chip>
  );
};

export { TripAmenitySlot };
export default LuggageIcon;
