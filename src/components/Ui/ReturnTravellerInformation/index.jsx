import React from "react";
import { useSelector } from "react-redux";
import TextField from "../../../bootstrap/TextField";
import ThemeSelect from "../ThemeSelect";
import localLanguageData from "../../../lib/lang.config.json";
import {
  FirstNameAndNid,
  Passenger,
  UserContactWrapper,
} from "../SingleTravellerInformation/singleTravellerInformation.styles";

const ReturnTravellerInformation = ({
  values,
  passengerIndex,
  handleChange,
  roundTrip,
}) => {
  const { webSettingData } = useSelector((state) => state.busLists);
  const currentLanguageData = localLanguageData;
  return (
    <div>
      <>
        <Passenger>
          {roundTrip ? (
            <label htmlFor={`rname${passengerIndex ? passengerIndex : ""}`}>
              {(currentLanguageData?.checkout_page_passenger_title?.[webSettingData?.language || "en"] || "Passenger")} {passengerIndex}
            </label>
          ) : (
            <label htmlFor={`name${passengerIndex ? passengerIndex : ""}`}>
              {(currentLanguageData?.checkout_page_passenger_title?.[webSettingData?.language || "en"] || "Passenger")} {passengerIndex}
            </label>
          )}

          {roundTrip ? (
            <UserContactWrapper>
              <FirstNameAndNid>
                <ThemeSelect
                  compact
                  name={`gender${passengerIndex ? passengerIndex : ""}`}
                  id={`gender${passengerIndex ? passengerIndex : ""}`}
                  themeColor={webSettingData?.buttoncolor || "#1e40af"}
                  value={values[`gender${passengerIndex ? passengerIndex : ""}`] || "Mr"}
                  onChange={(next) =>
                    handleChange({
                      target: {
                        name: `gender${passengerIndex ? passengerIndex : ""}`,
                        value: next,
                      },
                    })
                  }
                  options={[
                    { value: "Mr", label: currentLanguageData?.checkout_page_gender_mr?.[webSettingData?.language || "en"] || "Mr" },
                    { value: "Ms", label: currentLanguageData?.checkout_page_gender_ms?.[webSettingData?.language || "en"] || "Ms" },
                  ]}
                />
                <TextField
                  id={`first${passengerIndex}`}
                  name={`first${passengerIndex}`}
                  type="text"
                  placeholder={
                    currentLanguageData?.checkout_page_passenger_input_text?.[
                      webSettingData?.language || "en"
                    ] || "First Name"
                  }
                  value={values[`first${passengerIndex}`]}
                  onChange={handleChange}
                  autoComplete="nope"
                />
              </FirstNameAndNid>
              <TextField
                type="text"
                placeholder={
                  currentLanguageData?.checkout_page_passenger_last_name_input_text?.[
                    webSettingData?.language || "en"
                  ] || "Last Name"
                }
                name={`second${passengerIndex}`}
                value={values[`second${passengerIndex}`]}
                onChange={handleChange}
                autoComplete="nope"
              />
            </UserContactWrapper>
          ) : (
            <UserContactWrapper>
              <FirstNameAndNid>
                <ThemeSelect
                  compact
                  name={`gender${passengerIndex ? passengerIndex : ""}`}
                  id={`gender${passengerIndex ? passengerIndex : ""}`}
                  themeColor={webSettingData?.buttoncolor || "#1e40af"}
                  value={values[`gender${passengerIndex ? passengerIndex : ""}`] || "Mr"}
                  onChange={(next) =>
                    handleChange({
                      target: {
                        name: `gender${passengerIndex ? passengerIndex : ""}`,
                        value: next,
                      },
                    })
                  }
                  options={[
                    { value: "Mr", label: currentLanguageData?.checkout_page_gender_mr?.[webSettingData?.language || "en"] || "Mr" },
                    { value: "Ms", label: currentLanguageData?.checkout_page_gender_ms?.[webSettingData?.language || "en"] || "Ms" },
                  ]}
                />
                <TextField
                  id={`first${passengerIndex}`}
                  name={`first${passengerIndex}`}
                  type="text"
                  placeholder={
                    currentLanguageData?.checkout_page_passenger_input_text?.[
                      webSettingData?.language || "en"
                    ] || "First Name"
                  }
                  value={values[`first${passengerIndex}`]}
                  onChange={handleChange}
                  autoComplete="nope"
                />
              </FirstNameAndNid>
              <TextField
                type="text"
                placeholder={
                  currentLanguageData?.checkout_page_passenger_last_name_input_text?.[
                    webSettingData?.language || "en"
                  ] || "Last Name"
                }
                name={`second${passengerIndex}`}
                value={values[`second${passengerIndex}`]}
                onChange={handleChange}
                autoComplete="nope"
              />
            </UserContactWrapper>
          )}
        </Passenger>
        {/* end passenger */}

        {roundTrip ? (
          <Passenger>
            <label htmlFor={`renid${passengerIndex ? passengerIndex : ""}`}>
              {currentLanguageData?.checkout_page_nid_title?.[webSettingData?.language || "en"] || "NID / Passport"}
            </label>
            <UserContactWrapper>
              {/* start */}
              <FirstNameAndNid>
                <TextField
                  id={`renid${passengerIndex ? passengerIndex : ""}`}
                  name={`renid${passengerIndex}`}
                  type="text"
                  placeholder={currentLanguageData?.checkout_page_nid_input_text?.[webSettingData?.language || "en"] || "Document No"}
                  value={values[`renid${passengerIndex}`]}
                  onChange={handleChange}
                />
              </FirstNameAndNid>

              <TextField
                type="number"
                placeholder={currentLanguageData?.contact_placeholder_mobile?.[webSettingData?.language || "en"] || "Contact No"}
                name={`contactNo${passengerIndex}`}
                value={values[`contactNo${passengerIndex}`]}
                onChange={handleChange}
                autoComplete="nope"
              />
            </UserContactWrapper>
          </Passenger>
        ) : (
          <Passenger>
            <label htmlFor={`renid${passengerIndex ? passengerIndex : ""}`}>
              {currentLanguageData?.checkout_page_nid_title?.[webSettingData?.language || "en"] || "NID / Passport"}
            </label>
            <UserContactWrapper>
              {/* start */}
              <FirstNameAndNid>
                <TextField
                  id={`renid${passengerIndex ? passengerIndex : ""}`}
                  name={`renid${passengerIndex}`}
                  type="text"
                  placeholder={currentLanguageData?.checkout_page_nid_input_text?.[webSettingData?.language || "en"] || "Document No"}
                  value={values[`renid${passengerIndex}`]}
                  onChange={handleChange}
                />
              </FirstNameAndNid>

              <TextField
                type="number"
                placeholder={currentLanguageData?.contact_placeholder_mobile?.[webSettingData?.language || "en"] || "Contact No"}
                name={`contactNo${passengerIndex}`}
                value={values[`contactNo${passengerIndex}`]}
                onChange={handleChange}
                autoComplete="nope"
              />
            </UserContactWrapper>
          </Passenger>
        )}
      </>
    </div>
  );
};

export default ReturnTravellerInformation;
