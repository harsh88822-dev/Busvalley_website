import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import android from "../../../../assets/images/android.png";
import apple from "../../../../assets/images/ios-1.png";
import Container from "../../../../bootstrap/Container/";
import languageData from "../../../../lib/lang.config.json";
import ScrollUp from "../../ScrollUP";
import {
  About,
  Address,
  CommonNavItem,
  ContactItem,
  Download,
  DownloadHeader,
  FooterBottomWrapper,
  FooterIcon,
  InnerAbout,
  InnerPrivacy,
  Privacy,
  SectionTitle,
  SocialImage,
  Wrapper,
} from "./FooterBottom.styles.js";

const FooterTop = () => {
  const { webSettingData, contactInfoData, appDataAction } = useSelector(
    (state) => state.busLists
  );

  return (
    <Wrapper bgColor={webSettingData?.footercolor}>
      <Container>
        <FooterBottomWrapper>
          <Address>
            <SectionTitle>
              {languageData?.footer_contact_us?.[webSettingData?.language] || "Contact Us"}
            </SectionTitle>
            <ContactItem>
              <span className="icon">📞</span>
              <span>{contactInfoData?.contact}</span>
            </ContactItem>
            <ContactItem>
              <span className="icon">🕐</span>
              <span>{contactInfoData?.opentime}</span>
            </ContactItem>
            <ContactItem>
              <span className="icon">📍</span>
              <span>{contactInfoData?.address}</span>
            </ContactItem>
          </Address>

          <About>
            <SectionTitle>
              {languageData?.footer_company?.[webSettingData?.language] || "Company"}
            </SectionTitle>
            <InnerAbout>
              <CommonNavItem hvcolor={webSettingData?.headercolor}>
                <Link to="/about">
                  {
                    languageData?.footer_top_about_button[
                      webSettingData?.language
                    ]
                  }
                </Link>
              </CommonNavItem>
              <CommonNavItem hvcolor={webSettingData?.headercolor}>
                <Link to="/blog">
                  {
                    languageData?.footer_top_blog_button[
                      webSettingData?.language
                    ]
                  }
                </Link>
              </CommonNavItem>
              <CommonNavItem hvcolor={webSettingData?.headercolor}>
                <Link to="/faq">
                  {
                    languageData?.footer_top_FAQ_button[
                      webSettingData?.language
                    ]
                  }
                </Link>
              </CommonNavItem>
              <CommonNavItem hvcolor={webSettingData?.headercolor}>
                <Link to="/contact-us">
                  {
                    languageData?.footer_top_contact_button[
                      webSettingData?.language
                    ]
                  }
                </Link>
              </CommonNavItem>
            </InnerAbout>
          </About>

          <Privacy>
            <SectionTitle>
              {languageData?.footer_legal?.[webSettingData?.language] || "Legal"}
            </SectionTitle>
            <InnerPrivacy>
              <CommonNavItem hvcolor={webSettingData?.headercolor}>
                <Link to="/privacy">
                  {
                    languageData?.footer_top_privacy_button[
                      webSettingData?.language
                    ]
                  }
                </Link>
              </CommonNavItem>
              <CommonNavItem hvcolor={webSettingData?.headercolor}>
                <Link to="/cookies">
                  {
                    languageData?.footer_top_cookies_button[
                      webSettingData?.language
                    ]
                  }
                </Link>
              </CommonNavItem>
              <CommonNavItem hvcolor={webSettingData?.headercolor}>
                <Link to="/terms-and-condition">
                  {
                    languageData?.footer_top_terms_button[
                      webSettingData?.language
                    ]
                  }
                </Link>
              </CommonNavItem>
            </InnerPrivacy>
          </Privacy>

          <Download>
            <DownloadHeader>
              {languageData?.footer_top_download_app[webSettingData?.language] || "Get Our App"}
            </DownloadHeader>
            <FooterIcon>
              <a
                href={appDataAction?.button_one_link}
                target="_blank"
                rel="noreferrer"
              >
                <SocialImage
                  img={apple}
                  alt={
                    languageData?.footer_app_store_alt?.[webSettingData?.language] ||
                    "Download on App Store"
                  }
                />
              </a>
              <a
                href={appDataAction?.button_two_link}
                target="_blank"
                rel="noreferrer"
              >
                <SocialImage
                  img={android}
                  alt={
                    languageData?.footer_google_play_alt?.[webSettingData?.language] ||
                    "Get it on Google Play"
                  }
                />
              </a>
            </FooterIcon>
          </Download>
        </FooterBottomWrapper>
      </Container>
      <ScrollUp />
    </Wrapper>
  );
};

export default FooterTop;
