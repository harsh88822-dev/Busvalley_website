import { useSelector } from "react-redux";
import { getOptimizedUrl } from "../../../helpers/getOptimizedUrl";
import Truncate from "../../../bootstrap/Truncate/index.jsx";
import { formatDisplayDate } from "../../../helpers";
import languageData from "../../../lib/lang.config.json";
import {
  CardWrapper,
  ImageWrapper,
  ReadMoreBtn,
  RelatedCalendar,
  RelatedCalenderImg,
  RelatedDate,
  SingleImg,
  TextWrapper,
  Title,
} from "./Card.styles.js";

const Card = ({
  item,
  icon,
  headerLength,
  url,
  descriptaionLength,
  hideText = false,
  imageContain = false,
  ...styles
}) => {
  const { webSettingData } = useSelector((state) => state.busLists);

  return (
    <CardWrapper {...styles} className={imageContain ? "card--logo" : undefined}>
      <ImageWrapper $imageContain={imageContain}>
        <SingleImg src={getOptimizedUrl(item?.image, 600)} alt={item?.alt ?? (item?.title ? String(item.title).slice(0, 100) : "Card")} loading="lazy" decoding="async" width={400} height={imageContain ? 400 : 160} $imageContain={imageContain} {...styles} />
      </ImageWrapper>
      {!hideText && (
        <TextWrapper>
          {icon && (
            <RelatedCalendar>
              <RelatedCalenderImg src={icon} alt="" role="presentation" loading="lazy" decoding="async" />
              <RelatedDate>
                {formatDisplayDate(item?.created_at, webSettingData?.language || "en") ||
                  item?.created_at}
              </RelatedDate>
            </RelatedCalendar>
          )}
          <Title>
            <Truncate header={item?.title} headerLength={headerLength} />
          </Title>
          <Truncate str={item?.description} number={descriptaionLength} />
          <ReadMoreBtn
            to={`${url}`}
            btnbgcolor={webSettingData?.buttoncolor}
            btnbghvcolor={webSettingData?.buttoncolorhover}
            btntextcolor={webSettingData?.buttontextcolor}
          >
            {item?.button_text
              ? item?.button_text
              : languageData?.card_read_more_btn[webSettingData?.language]}
          </ReadMoreBtn>
        </TextWrapper>
      )}
    </CardWrapper>
  );
};

export default Card;
