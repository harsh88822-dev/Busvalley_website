import { useSelector } from "react-redux";
import { FaMapMarkerAlt, FaMapPin } from "react-icons/fa";
import languageData from "../../../lib/lang.config.json";
import { useRTLContext } from "../../RTLProvider";
import {
  BorddingAndDroppingPoint,
  CommonHeader,
  Container,
  IconWrapper,
  LocationInfo,
  LocationItem,
  LocationName,
  PointSection,
  Time,
} from "./SelectedBoardingAndDropping.styles.js";

const SelectedBoardingAndDropping = ({
  boardingInfromation,
  droppingInformation,
}) => {
  const { webSettingData } = useSelector((state) => state.busLists);
  const { isRTL } = useRTLContext();

  if (!boardingInfromation?.standName && !droppingInformation?.standName) {
    return null;
  }

  return (
    <Container isRTL={isRTL}>
      <BorddingAndDroppingPoint isRTL={isRTL}>
        <PointSection>
          <CommonHeader isRTL={isRTL}>
            {languageData?.selected_boarding_title[webSettingData?.language]}
          </CommonHeader>
          <LocationItem>
            <IconWrapper type="boarding">
              <FaMapMarkerAlt />
            </IconWrapper>
            <LocationInfo>
              <LocationName>{boardingInfromation.standName || "---"}</LocationName>
            </LocationInfo>
            <Time isRTL={isRTL}>{boardingInfromation.time}</Time>
          </LocationItem>
        </PointSection>

        <PointSection>
          <CommonHeader isRTL={isRTL}>
            {languageData?.selected_dropping_title[webSettingData?.language]}
          </CommonHeader>
          <LocationItem>
            <IconWrapper type="dropping">
              <FaMapPin />
            </IconWrapper>
            <LocationInfo>
              <LocationName>{droppingInformation.standName || "---"}</LocationName>
            </LocationInfo>
            <Time isRTL={isRTL}>{droppingInformation.time}</Time>
          </LocationItem>
        </PointSection>
      </BorddingAndDroppingPoint>
    </Container>
  );
};

export default SelectedBoardingAndDropping;
