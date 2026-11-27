import { FaSuitcaseRolling } from "react-icons/fa";
import { LuggageChip, LuggageChipInline, TripAmenitySlot } from "./LuggageIcon.styles.js";

const ICON_SIZES = {
  sm: 11,
  md: 13,
};

const LuggageIcon = ({
  title = "Luggage service",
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
