import { useSelector } from "react-redux";
import { useHistory } from "react-router";
import Container from "../../../../bootstrap/Container/";
import localLanguageData from "../../../../lib/lang.config.json";
import { useRTLContext } from "../../../RTLProvider";
import SocialMedia from "../../SocialMedia";
import {
  CopyRight,
  FollowTitle,
  FooterBottomLeft,
  FooterBottomRight,
  FooterLogo,
  InnerFooterBottom,
  Wrapper,
} from "./FooterBottom.styles.js";

const FooterBottom = () => {
  const { webSettingData } = useSelector((state) => state.busLists);
  const { isRTL } = useRTLContext();
  const currentYear = new Date().getFullYear();
  const history = useHistory();

  const handelarClick = () => {
    history.push("/");
  };

  return (
    <Wrapper bgColor={webSettingData?.bottomfootercolor}>
      <Container>
        <InnerFooterBottom isRTL={isRTL}>
          <FooterBottomLeft isRTL={isRTL}>
            <FooterLogo
              img={webSettingData?.footerlogo}
              alt="logo"
              onClick={handelarClick}
            />
            <CopyRight isRTL={isRTL}>
              {isRTL ? (
                <>
                  {localLanguageData?.footer_copyright?.[webSettingData?.language || "en"] || webSettingData?.copyright || "جميع الحقوق محفوظة باص فالى"} {currentYear} ©️
                </>
              ) : (
                <>
                  BusValley - All Rights Reserved {currentYear} ©️
                </>
              )}
            </CopyRight>
          </FooterBottomLeft>

          {/* end footer left */}

          <FooterBottomRight isRTL={isRTL}>
            <FollowTitle isRTL={isRTL}>
              {localLanguageData?.footer_bottom_title?.[webSettingData?.language || "en"]}
            </FollowTitle>
            <SocialMedia />
          </FooterBottomRight>
          {/* end footer right */}
        </InnerFooterBottom>
      </Container>
    </Wrapper>
  );
};

export default FooterBottom;
