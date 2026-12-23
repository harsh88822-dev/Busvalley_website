import { FaTag } from "react-icons/fa";
import {
  buildRoundTripDiscountNotice,
  splitRoundTripNoticeHighlights,
} from "../../../helpers/roundTripDiscountNotice.js";
import {
  Banner,
  Body,
  Copy,
  Highlight,
  IconWrap,
  Title,
} from "./RoundTripDiscountNotice.styles";

const RoundTripDiscountNotice = ({
  tripType,
  fromName,
  toName,
  trips,
  percent,
  amount,
  currency = "EGP",
  lang = "en",
  languageData = {},
  isRTL = false,
  requireDiscount = false,
  wide = false,
}) => {
  const notice = buildRoundTripDiscountNotice({
    tripType,
    fromName,
    toName,
    trips,
    percent,
    amount,
    currency,
    lang,
    languageData,
  });
  if (!notice) return null;
  if (requireDiscount && !(notice.highlights || []).length) return null;

  const parts = splitRoundTripNoticeHighlights(notice.body, notice.highlights);

  return (
    <Banner role="status" $rtl={isRTL} $wide={wide}>
      <IconWrap aria-hidden="true">
        <FaTag />
      </IconWrap>
      <Copy>
        <Title>{notice.title}</Title>
        <Body>
          {parts.map((part, index) =>
            part.highlight ? (
              <Highlight key={`${part.text}-${index}`}>{part.text}</Highlight>
            ) : (
              <span key={`${part.text}-${index}`}>{part.text}</span>
            )
          )}
        </Body>
      </Copy>
    </Banner>
  );
};

export default RoundTripDiscountNotice;
