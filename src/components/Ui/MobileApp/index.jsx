import React, { useEffect, useState, memo } from "react";
import { useSelector } from "react-redux";
import android from "../../../assets/images/android.png";
import apple from "../../../assets/images/ios-1.png";
import Container from "../../../bootstrap/Container/";
import languageData from "../../../lib/lang.config.json";
import { resolveAssetUrl } from "../../../helpers/getOptimizedUrl";
import {
  Details,
  Header,
  LeftSide,
  MobileWrapper,
  Photo,
  RightSide,
  SocialMedia,
  SocialMediaImage,
  Wrapper,
} from "./MobileApp.styles.js";

const MobileApp = memo(({ appData: propAppData }) => {
  const { webSettingData } = useSelector((state) => state.busLists);
  const [localAppData, setLocalAppData] = useState(null);

  // Use prop data if provided, otherwise fetch (avoids duplicate API call)
  const appData = propAppData || localAppData;

  useEffect(() => {
    // Only fetch if no prop data was provided
    if (propAppData) return;

    fetch(`${process.env.REACT_APP_API_DOMAIN}/app`)
      .then((res) => res.json())
      .then((result) => {
        if (result.status === "success" && result.data && result.data.length > 0) {
          setLocalAppData(result.data[0]);
        }
      })
      .catch((error) => {
        console.error("Mobile app data error", error);
      });
  }, [webSettingData?.language, propAppData]);

  return (
    <Wrapper>
      <Container>
        <MobileWrapper>
          <LeftSide>
            <Photo img={resolveAssetUrl(appData?.image)} alt="Mobile App" />
          </LeftSide>
          <RightSide>
            <Header>
              {appData?.title ||
                languageData?.mobile_app_section_title[
                webSettingData?.language
                ]}
            </Header>
            <Details>
              {appData?.sub_title ||
                languageData?.mobile_app_section_subtitle[
                webSettingData?.language
                ]}
            </Details>
            <SocialMedia>
              {appData?.button_one_status == 0 ? (
                <></>
              ) : (
                <>
                  <a
                    href={appData?.button_one_link}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <SocialMediaImage img={apple} alt="apple" />
                  </a>
                </>
              )}
              {appData?.button_two_status == 0 ? (
                <></>
              ) : (
                <>
                  <a
                    href={appData?.button_two_link}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <SocialMediaImage img={android} alt="android" />
                  </a>
                </>
              )}
            </SocialMedia>
          </RightSide>
        </MobileWrapper>
      </Container>
    </Wrapper>
  );
});

MobileApp.displayName = 'MobileApp';

export default MobileApp;
