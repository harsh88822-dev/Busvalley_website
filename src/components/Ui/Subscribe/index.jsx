import { useEffect, useState, memo, useCallback } from "react";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import Container from "../../../bootstrap/Container/";
import languageData from "../../../lib/lang.config.json";
import {
  Form,
  FormArea,
  Header,
  HeaderWrapper,
  Input,
  SubHeader,
  SubmitButton,
  SubscribeWrapper,
  Wrapper,
} from "./Subscribe.styles.js";

const Subscribe = memo(() => {
  const { webSettingData } = useSelector((state) => state.busLists);
  const [header, setHeader] = useState(null);
  const [values, setValues] = useState({
    email: "",
  });

  const getSubscirbeHeader = async () => {
    try {
      const response = await fetch(
        `${process.env.REACT_APP_API_DOMAIN}/subscribe`
      );
      const result = await response.json();
      if (result.status === "success" && result.data && result.data.length > 0) {
        setHeader(result.data[0]);
      }
    } catch (error) {
      console.error("Subscribe header error", error);
    }
  };

  useEffect(() => {
    try {
      getSubscirbeHeader();
      return () => {
        setHeader(null);
      };
    } catch (error) {
      console.log("subscribe error", error);
    }
  }, [webSettingData?.language]); // Add language dependency

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues({ ...values, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const formData = new FormData();

    formData.append("email", values?.email);
    const response = await fetch(
      `${process.env.REACT_APP_API_MODULE_DOMAIN}/website/emails/subscrib`,
      {
        method: "POST",
        body: formData,
      }
    );

    const result = await response.json();

    if (result?.status === "success") {
      setValues({
        email: "",
      });
      toast.success(
        languageData?.subscribe_success_message[webSettingData?.language]
      );
    }
  };

  return (
    <Wrapper>
      <SubscribeWrapper img={header?.image}>
        <Container>
          <HeaderWrapper>
            <Header>
              {header?.title ||
                languageData?.subscribe_section_title[webSettingData?.language]}
            </Header>
            <SubHeader>
              {header?.sub_title ||
                languageData?.subscribe_section_subtitle[
                  webSettingData?.language
                ]}
            </SubHeader>
          </HeaderWrapper>
          <FormArea>
            <Form onSubmit={handleSubmit}>
              <Input
                placeholder={
                  languageData?.subscribe_component_input[
                    webSettingData?.language
                  ]
                }
                type="email"
                name="email"
                value={values?.email}
                onChange={handleChange}
                btnbgcolor={webSettingData?.buttoncolor}
              />
              <SubmitButton
                type="submit"
                btnbgcolor={webSettingData?.buttoncolor}
                btnbghvcolor={webSettingData?.buttoncolorhover}
                btntextcolor={webSettingData?.buttontextcolor}
              >
                {
                  languageData?.subscribe_component_bnt[
                    webSettingData?.language
                  ]
                }
              </SubmitButton>
            </Form>
          </FormArea>
        </Container>
      </SubscribeWrapper>
    </Wrapper>
  );
});

Subscribe.displayName = 'Subscribe';

export default Subscribe;
