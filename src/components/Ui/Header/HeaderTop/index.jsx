import React from "react";
import { useSelector } from "react-redux";
import languageData from "../../../../lib/lang.config.json";
import contactPhoto from "../../../../assets/images/phone-call.svg";
import SinglePhoto from "../../SinglePhoto";
import {
  ContactNumber,
  Container,
  HeaderTopLeft,
  HeaderTopRight,
  HeaderTopWrapper,
} from "./HeaderTop.styles.js";

const HeaderTop = () => {
  const { webSettingData } = useSelector((state) => state.busLists);
  const lang = webSettingData?.language || "en";
  return (
    <Container>
      <HeaderTopWrapper>
        <HeaderTopLeft>
          <SinglePhoto
            img={contactPhoto}
            alt="contactPhoto"
            style={{ marginRight: "10px", width: "16px" }}
          />
          <span>{languageData?.header_top_available_24_7?.[lang] || "Available 24/7."} </span>
          <ContactNumber
            href="tel:+88010000000"
            className="ms-3 text-decoration-none"
          >
            at (+880) 10000000
          </ContactNumber>
        </HeaderTopLeft>

        {/* end left */}

        <HeaderTopRight>
          <span>{languageData?.header_top_contact?.[lang] || "Contact"}</span>
        </HeaderTopRight>
      </HeaderTopWrapper>
    </Container>
  );
};

export default HeaderTop;
