import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useParams } from "react-router";
import Container from "../../bootstrap/Container";
import Layout from "../../bootstrap/Layout/";
import languageData from "../../lib/lang.config.json";
import {
  WorkDescription,
  WorkImage,
  WorkTitle,
  WorkWrapper,
} from "./SingleWork.styles";

const SingleWork = () => {
  const { webSettingData } = useSelector((state) => state.busLists);
  const [singleWork, setSingleWork] = useState([]);
  const { id } = useParams();
  const [userProfileInfo, setUserProfileInfo] = useState(null);

  useEffect(() => {
    setUserProfileInfo(JSON.parse(localStorage.getItem("userProfileInfo")));
  }, []);

  useEffect(() => {
    fetch(`${process.env.REACT_APP_API_DOMAIN}/work/articles/${id}`)
      .then((res) => res.json())
      .then((data) => setSingleWork(data.data[0]));
  }, [id, webSettingData?.language]);

  return (
    <Layout
      title={languageData?.seo_work_details_title?.[webSettingData?.language] || "Work Details - BusValley"}
      userProfileInfo={userProfileInfo}
    >
      <Container style={{
        maxWidth: '100%',
        overflowX: 'hidden',
        paddingLeft: '15px',
        paddingRight: '15px',
        boxSizing: 'border-box'
      }}>
        <WorkWrapper>
          <WorkImage
            src={singleWork?.image}
            alt={singleWork?.title ? String(singleWork.title).slice(0, 120) : ""}
            loading="lazy"
            decoding="async"
          />
          <WorkTitle>{singleWork?.title}</WorkTitle>
          <WorkDescription
            dangerouslySetInnerHTML={{ __html: singleWork?.description }}
          ></WorkDescription>
        </WorkWrapper>
      </Container>
    </Layout>
  );
};

export default SingleWork;