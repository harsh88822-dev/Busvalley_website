import { useEffect, useState } from "react";
import InputRange from "react-input-range";
import "react-input-range/lib/css/index.css";
import { useSelector } from "react-redux";
import { useHistory } from "react-router";
import {
  compareTime,
  convertTime12to24,
  getMaxValue,
  getMinValue,
} from "../../../helpers";
import languageData from "../../../lib/lang.config.json";
import Advertisment from "../Advertisment";
import CheckoutWalletCard from "../CheckoutWalletCard";
import FareSummery from "../FareSummery";
import PromoCode from "../PromoCode";
import { ApplyButton } from "../PromoCode/PromoCode.styles";
import { useRTLContext } from "../../RTLProvider";
import {
  Card,
  CheckBoxUl,
  CommonLabel,
  CommonNavItem,
  Container,
  Form,
  Header,
  InnerCard,
  Input,
  Range,
  RightWrapper,
  Text,
} from "./SideBar.styles.js";

const COMPANY_API = `${process.env.REACT_APP_API_MODULE_DOMAIN}/company`;
// Construct public base URL from API domain (replace /modules/api/v1 with /public)
const COMPANY_LOGO_BASE = process.env.REACT_APP_API_MODULE_DOMAIN
  ? process.env.REACT_APP_API_MODULE_DOMAIN.replace('/modules/api/v1', '') + '/public/'
  : '';

// Static filter options (English values for filtering logic)
const STATIC_BUS_TYPES = [
  "Hiace new design",
  "Hiace old design",
  "Coaster",
  "Double decker bus",
  "Mani bus (33)",
  "Normal bus",
];
const STATIC_CATEGORY_TYPES = ["Elite", "Business", "VIP", "Economy", "Luxury"];

// Language key mappings for bus types
const BUS_TYPE_LANG_KEYS = {
  "Hiace new design": "side_bar_bus_type_hiace_new",
  "Hiace old design": "side_bar_bus_type_hiace_old",
  "Coaster": "side_bar_bus_type_coaster",
  "Double decker bus": "side_bar_bus_type_double_decker",
  "Mani bus (33)": "side_bar_bus_type_mani",
  "Normal bus": "side_bar_bus_type_normal",
};

// Language key mappings for category types
const CATEGORY_TYPE_LANG_KEYS = {
  "Elite": "side_bar_category_elite",
  "Business": "side_bar_category_business",
  "VIP": "side_bar_category_vip",
  "Economy": "side_bar_category_economy",
  "Luxury": "side_bar_category_luxury",
};

const SideBar = ({
  rangeValue,
  setRangeValue,
  filterBus,
  commomArray,
  setCommomArray,
  arrivalDuration,
  setArrivalDuration,
  departureDuration,
  setDepartureDuration,
  busTypes,
  setBusTypes,
  getFilteredBusLists,
  fleet,
  discountValue,
  setDiscountValue,
  subTripid,
  setSubtripid,
  departureArray,
  setDepartureArray,
  arrivalArray,
  setArrivalArray,
  handlePayNow, // new prop for payment handler
  validationStatus, // new prop for validation status
  setFilterBus,
  busLists,
  hideCheckoutAd, // suppress checkout ad (shown above footer on mobile instead)
}) => {
  const { webSettingData } = useSelector((state) => state.busLists);
  const { isRTL } = useRTLContext();
  const [companyList, setCompanyList] = useState([]);
  const [selectedCompanies, setSelectedCompanies] = useState([]);
  const [selectedBusTypes, setSelectedBusTypes] = useState([]);
  const [selectedCategories, setSelectedCategories] = useState([]);
  // REMOVE dynamic busTypes/categories state
  const [advertisment, setAdvertisment] = useState(null);
  const history = useHistory();
  const isBooking = history.location.pathname === "/booking";

  // Define min and max values for the slider
  const MIN_VALUE = 100;
  const MAX_VALUE = 3000;

  // Invert the range values for RTL
  const invertRangeValue = (value) => ({
    min: MAX_VALUE - value.max + MIN_VALUE,
    max: MAX_VALUE - value.min + MIN_VALUE,
  });

  // Convert inverted values back to original for parent component
  const revertRangeValue = (value) => ({
    min: MAX_VALUE - value.max + MIN_VALUE,
    max: MAX_VALUE - value.min + MIN_VALUE,
  });

  // Fetch company list
  useEffect(() => {
    fetch(COMPANY_API)
      .then((res) => res.json())
      .then((result) => {
        // Filter out companies with status === 0
        const filteredCompanies = (result?.companyList || []).filter(
          (company) => company.status !== 0 && company.status !== "0"
        );
        setCompanyList(filteredCompanies);
      })
      .catch((error) => {
        console.error("Error loading companies:", error);
        setCompanyList([]);
      });
  }, []);

  // REMOVE dynamic extraction useEffect for busTypes/categories

  // Filtering logic
  useEffect(() => {
    if (!busLists || !Array.isArray(busLists)) return;
    let filtered = busLists;
    if (selectedCompanies.length > 0) {
      filtered = filtered.filter((bus) =>
        selectedCompanies.includes(bus.companyId)
      );
    }
    if (selectedBusTypes.length > 0) {
      filtered = filtered.filter((bus) =>
        selectedBusTypes.includes(bus.trip_bus_types)
      );
    }
    if (selectedCategories.length > 0) {
      filtered = filtered.filter((bus) =>
        selectedCategories.includes(bus.trip_category)
      );
    }
    // Price range filter (if needed)
    filtered = filtered.filter(
      (bus) =>
        bus.adult_fair >= rangeValue.min && bus.adult_fair <= rangeValue.max
    );
    setFilterBus(filtered);
  }, [
    selectedCompanies,
    selectedBusTypes,
    selectedCategories,
    rangeValue,
    busLists,
    setFilterBus,
  ]);

  useEffect(() => {
    fetch(`${process.env.REACT_APP_API_MODULE_DOMAIN}/adds`)
      .then((res) => res.json())
      .then((result) => {
        setAdvertisment(result?.data);
      });

    if (
      getMaxValue(busLists) !== undefined &&
      getMinValue(busLists) !== undefined
    ) {
      const min = Number(getMinValue(busLists));
      const max = Number(getMaxValue(busLists));
      setRangeValue({ min, max });
    }
  }, []);

  const bookingAdvertisement = advertisment?.find(
    (item) => item?.pagename === "ticket"
  );
  const checkoutAdvertisement = advertisment?.find(
    (item) => item?.pagename === "checkout"
  );

  // Reset filters
  const getReset = () => {
    setSelectedCompanies([]);
    setSelectedBusTypes([]);
    setSelectedCategories([]);
    setRangeValue({ min: 300, max: 3000 });
    history.push("/booking");
  };

  // Handlers
  const handleCompanyChange = (e) => {
    const value = e.target.value;
    setSelectedCompanies((prev) =>
      e.target.checked ? [...prev, value] : prev.filter((id) => id !== value)
    );
  };
  const handleBusTypeChange = (e) => {
    const value = e.target.value;
    setSelectedBusTypes((prev) =>
      e.target.checked ? [...prev, value] : prev.filter((id) => id !== value)
    );
  };
  const handleCategoryChange = (e) => {
    const value = e.target.value;
    setSelectedCategories((prev) =>
      e.target.checked ? [...prev, value] : prev.filter((id) => id !== value)
    );
  };

  return (
    <>
      {isBooking ? (
        <Container isRTL={isRTL}>
          <Range isRTL={isRTL}>
            <Text isRTL={isRTL}>
              <span>
                {
                  languageData?.side_bar_price_range_start[
                  webSettingData?.language
                  ]
                }
              </span>
              <span onClick={getReset} style={{ cursor: "pointer" }}>
                {
                  languageData?.side_bar_price_range_end[
                  webSettingData?.language
                  ]
                }
              </span>
            </Text>
            <Form
              className={
                rangeValue.min === rangeValue.max ? "input-range--overlap" : ""
              }
              isRTL={isRTL}
            >
              <InputRange
                maxValue={MAX_VALUE}
                minValue={MIN_VALUE}
                formatLabel={(value) =>
                  `${webSettingData?.currency_code || 'EGP'} ${isRTL ? MAX_VALUE - value + MIN_VALUE : value}`
                }
                value={isRTL ? invertRangeValue(rangeValue) : rangeValue}
                onChange={(value) =>
                  setRangeValue(isRTL ? revertRangeValue(value) : value)
                }
                onChangeComplete={(value) => {
                  // Handle value change
                }}
              />
            </Form>
          </Range>

          {/* Company Name Filter */}
          <Card isRTL={isRTL}>
            <InnerCard isRTL={isRTL}>
              <Header isRTL={isRTL}>
                {
                  languageData?.side_bar_company_name_title[
                  webSettingData?.language
                  ]
                }
              </Header>
              <CheckBoxUl isRTL={isRTL}>
                {companyList.map((company) => (
                  <CommonNavItem key={company.id} isRTL={isRTL} style={{ alignItems: 'center' }}>
                    <Input
                      type="checkbox"
                      className="form-check-input"
                      value={company.id}
                      checked={selectedCompanies.includes(company.id)}
                      onChange={handleCompanyChange}
                      isRTL={isRTL}
                    />
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        width: 32,
                        height: 32,
                        flexShrink: 0,
                        borderRadius: "8px",
                        overflow: "hidden",
                        marginRight: isRTL ? 0 : 12,
                        marginLeft: isRTL ? 12 : 0,
                        background: "#f9fafb",
                        border: "1px solid #f3f4f6"
                      }}
                    >
                      {company.logo ? (
                        <img
                          src={COMPANY_LOGO_BASE + company.logo}
                          alt={company.name}
                          style={{ width: "100%", height: "100%", objectFit: "contain", padding: "2px" }}
                        />
                      ) : (
                        <div style={{ fontSize: '10px', color: '#9ca3af', fontWeight: 'bold' }}>
                          {company.name?.substring(0, 2).toUpperCase()}
                        </div>
                      )}
                    </div>
                    <CommonLabel
                      htmlFor={company.id}
                      isRTL={isRTL}
                      style={{
                        margin: 0,
                        flex: 1,
                        cursor: 'pointer',
                        fontSize: '14px',
                        fontWeight: '500',
                        color: '#374151'
                      }}
                    >
                      {company.name}
                    </CommonLabel>
                  </CommonNavItem>
                ))}
              </CheckBoxUl>
            </InnerCard>
          </Card>

          {/* Bus Type Filter */}
          <Card isRTL={isRTL}>
            <InnerCard isRTL={isRTL}>
              <Header isRTL={isRTL}>
                {
                  languageData?.side_bar_bus_types_title[
                  webSettingData?.language
                  ]
                }
              </Header>
              <CheckBoxUl isRTL={isRTL}>
                {STATIC_BUS_TYPES.map((type) => (
                  <CommonNavItem key={type} isRTL={isRTL}>
                    <Input
                      type="checkbox"
                      className="form-check-input"
                      value={type}
                      checked={selectedBusTypes.includes(type)}
                      onChange={handleBusTypeChange}
                      isRTL={isRTL}
                    />
                    <CommonLabel htmlFor={type} isRTL={isRTL}>
                      {languageData?.[BUS_TYPE_LANG_KEYS[type]]?.[webSettingData?.language] || type}
                    </CommonLabel>
                  </CommonNavItem>
                ))}
              </CheckBoxUl>
            </InnerCard>
          </Card>

          {/* Category Type Filter */}
          <Card isRTL={isRTL}>
            <InnerCard isRTL={isRTL}>
              <Header isRTL={isRTL}>
                {
                  languageData?.side_bar_category_type_title[
                  webSettingData?.language
                  ]
                }
              </Header>
              <CheckBoxUl isRTL={isRTL}>
                {STATIC_CATEGORY_TYPES.map((cat) => (
                  <CommonNavItem key={cat} isRTL={isRTL}>
                    <Input
                      type="checkbox"
                      className="form-check-input"
                      value={cat}
                      checked={selectedCategories.includes(cat)}
                      onChange={handleCategoryChange}
                      isRTL={isRTL}
                    />
                    <CommonLabel htmlFor={cat} isRTL={isRTL}>
                      {languageData?.[CATEGORY_TYPE_LANG_KEYS[cat]]?.[webSettingData?.language] || cat}
                    </CommonLabel>
                  </CommonNavItem>
                ))}
              </CheckBoxUl>
            </InnerCard>
          </Card>

          <Advertisment advertisement={bookingAdvertisement} />
        </Container>
      ) : (
        <RightWrapper isRTL={isRTL}>
          <CheckoutWalletCard />
          <FareSummery
            discountValue={
              discountValue?.discount ? discountValue?.discount : 0
            }
            subTripid={subTripid}
            setSubtripid={setSubtripid}
          />
          <Card isRTL={isRTL}>
            <PromoCode setDiscountValue={setDiscountValue} />

            {/* Validation Status Display */}
            {validationStatus && (
              <div
                style={{
                  marginBottom: 16,
                  padding: 12,
                  borderRadius: 8,
                  backgroundColor: validationStatus.isValid
                    ? "#d4edda"
                    : "#f8d7da",
                  border: `1px solid ${validationStatus.isValid ? "#c3e6cb" : "#f5c6cb"
                    }`,
                  color: validationStatus.isValid ? "#155724" : "#721c24",
                }}
              >
                <div style={{ fontWeight: 600, marginBottom: 8 }}>
                  {validationStatus.isValid
                    ? (languageData?.checkout_page_all_fields_completed?.[webSettingData?.language] || "✓ All required fields completed")
                    : (languageData?.checkout_page_required_fields_missing?.[webSettingData?.language] || "⚠ Required fields missing")}
                </div>
                <div style={{ fontSize: 14 }}>
                  {(languageData?.checkout_page_fields_completed_template?.[webSettingData?.language] || "{completed} of {total} fields completed")
                    .replace("{completed}", validationStatus.completedFields)
                    .replace("{total}", validationStatus.totalFields)}
                </div>
                {!validationStatus.isValid &&
                  validationStatus.missingFields.length > 0 && (
                    <div style={{ fontSize: 12, marginTop: 4, opacity: 0.8 }}>
                      {languageData?.checkout_page_missing_fields_label?.[webSettingData?.language] || "Missing:"} {validationStatus.missingFields.join(", ")}
                    </div>
                  )}
              </div>
            )}

            {/* Advertisement after coupon code section - desktop only */}
            {!hideCheckoutAd && <Advertisment advertisement={checkoutAdvertisement} />}

            {/* <ApplyButton
              type="button"
              onClick={handlePayNow}
              disabled={!validationStatus?.isValid}
              btnbgcolor={
                validationStatus?.isValid
                  ? webSettingData?.buttoncolor
                  : "#6c757d"
              }
              btnbghvcolor={
                validationStatus?.isValid
                  ? webSettingData?.buttoncolorhover
                  : "#6c757d"
              }
              btntextcolor={webSettingData?.buttontextcolor}
              style={{
                width: "100%",
                marginTop: 16,
                opacity: validationStatus?.isValid ? 1 : 0.6,
                cursor: validationStatus?.isValid ? "pointer" : "not-allowed",
              }}
            >
              {validationStatus?.isValid
                ? "Pay Now"
                : "Complete Required Fields"}
            </ApplyButton> */}
          </Card>
        </RightWrapper>
      )}
    </>
  );
};

export default SideBar;
