import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import Container from "../../bootstrap/Container";
import Layout from "../../bootstrap/Layout";
import languageData from "../../lib/lang.config.json";
import SingleReview from "../../components/Ui/SingleReview";
import { GobackLink, LinkWrapper, Wrapper } from "./AllReview.styles";

const AllReview = () => {
  const { reveiws, webSettingData } = useSelector((state) => state.busLists);
  const lang = webSettingData?.language || "en";
  const [userProfileInfo, setUserProfileInfo] = useState(null);
  const reviewList = Array.isArray(reveiws) ? reveiws : [];

  useEffect(() => {
    try {
      setUserProfileInfo(JSON.parse(localStorage.getItem("userProfileInfo")));
    } catch {
      setUserProfileInfo(null);
    }
  }, []);

  return (
    <Layout title={languageData?.seo_home_title?.[lang] || "Home"} userProfileInfo={userProfileInfo}>
      <Container>
        {reviewList.length > 0 ? (
          <Wrapper>
            {reviewList.map((item, index) => (
              <SingleReview item={item} key={item?.id ?? `review-${index}`} />
            ))}
          </Wrapper>
        ) : (
          <LinkWrapper>
            <GobackLink to="/booking">
              {languageData?.all_review_go_back?.[lang] || "Please go back"}
            </GobackLink>
          </LinkWrapper>
        )}
      </Container>
    </Layout>
  );
};

export default AllReview;
