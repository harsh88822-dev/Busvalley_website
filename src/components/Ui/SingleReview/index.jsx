import { useMemo } from "react";
import { useSelector } from "react-redux";
import { Rating } from "react-simple-star-rating";
import { formatDisplayDate } from "../../../helpers";
import { resolveAssetUrl } from "../../../helpers/getOptimizedUrl";
import {
  Comments,
  Date,
  ImgWrapper,
  LeftSide,
  RightSide,
  Wrapper,
} from "./SingleReview.styles";

const SingleReview = ({ item }) => {
  const { webSettingData } = useSelector((state) => state.busLists);
  const lang = webSettingData?.language || "en";

  // react-simple-star-rating@4 uses a 0–100 scale (5 stars ⇒ 100).
  const ratingValue = useMemo(() => {
    const raw = Number(item?.rating);
    if (!Number.isFinite(raw) || raw <= 0) return 0;
    // Support both 1–5 and legacy 0–100 payloads.
    if (raw <= 5) return Math.min(100, raw * 20);
    return Math.min(100, raw);
  }, [item?.rating]);

  const displayName = [item?.first_name, item?.last_name]
    .filter(Boolean)
    .join(" ")
    .trim();

  return (
    <Wrapper>
      <LeftSide>
        <ImgWrapper>
          <img
            src={resolveAssetUrl(item?.image) || "/img/avatar-placeholder.png"}
            alt={displayName || "user"}
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src =
                "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='64' height='64' viewBox='0 0 64 64'%3E%3Ccircle cx='32' cy='32' r='32' fill='%23e2e8f0'/%3E%3Ccircle cx='32' cy='24' r='12' fill='%2394a3b8'/%3E%3Cpath d='M8 56c4-12 16-18 24-18s20 6 24 18' fill='%2394a3b8'/%3E%3C/svg%3E";
            }}
          />
        </ImgWrapper>
      </LeftSide>
      <RightSide>
        <h4>{displayName || "—"}</h4>
        <Date>
          {formatDisplayDate(item?.created_at, lang) || item?.created_at || ""}
        </Date>
        <Rating
          ratingValue={ratingValue}
          initialValue={ratingValue}
          size={20}
          readonly
          allowHalfIcon
        />
        <Comments>{item?.comments || ""}</Comments>
      </RightSide>
    </Wrapper>
  );
};

export default SingleReview;
