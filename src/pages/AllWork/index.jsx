import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import Container from '../../bootstrap/Container/';
import Layout from '../../bootstrap/Layout/';
import SectionHeader from '../../components/Ui/SectionHeader/index.jsx';
import { resolveAssetUrl } from '../../helpers/getOptimizedUrl';
import languageData from '../../lib/lang.config.json';
import {
  BodyWrapper,
  CardWrapper,
  PartnerCard,
  PartnerLogo,
  PartnerName,
  SpinnerWrapper,
} from './AllWork.styles.js';

const AllWork = () => {
  const { webSettingData } = useSelector((state) => state.busLists);
  const [partners, setPartners] = useState([]);
  const [header, setHeader] = useState(null);
  const [userProfileInfo, setUserProfileInfo] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setUserProfileInfo(
      JSON.parse(localStorage.getItem('userProfileInfo'))
    );
  }, []);

  useEffect(() => {
    setLoading(true);
    const workHeader = fetch(`${process.env.REACT_APP_API_MODULE_DOMAIN}/frontend/work`)
      .then((res) => res.json())
      .then((data) => {
        if (data?.status === "success" && data?.data && data.data.length > 0) {
          setHeader(data.data[0]);
        }
      })
      .catch((error) => {
        console.error("Error fetching work header:", error);
      });

    const workArticles = fetch(`${process.env.REACT_APP_API_MODULE_DOMAIN}/frontend/work/articles`)
      .then((res) => res.json())
      .then((data) => {
        if (data?.status === "success" && data?.data) {
          setPartners(data.data);
        }
      })
      .catch((error) => {
        console.error("Error fetching work articles:", error);
      });

    Promise.all([workHeader, workArticles]).finally(() => {
      setLoading(false);
    });
  }, [webSettingData?.language]);

  const pageTitle = header?.title || languageData?.partners_page_title?.[webSettingData?.language] || 'Our Partners';
  const pageSubtitle = header?.sub_title || languageData?.partners_page_subtitle?.[webSettingData?.language] || 'Brands we work with';

  return (
    <Layout title={pageTitle} userProfileInfo={userProfileInfo}>
      <Container>
        <BodyWrapper>
          <SectionHeader
            header={pageTitle}
            subHeader={pageSubtitle}
          />
          <CardWrapper>
            {loading ? (
              [...Array(6)].map((_, i) => (
                <div key={i} style={{ height: 140, background: '#f1f5f9', borderRadius: 12 }} />
              ))
            ) : (
              partners?.map((item) => (
                <PartnerCard key={item?.id} to={`/partners/${item?.id}`}>
                  <PartnerLogo src={resolveAssetUrl(item?.image)} alt={item?.title || 'Partner logo'} loading="lazy" />
                  <PartnerName>{item?.title || ''}</PartnerName>
                </PartnerCard>
              ))
            )}
          </CardWrapper>
        </BodyWrapper>
      </Container>
    </Layout>
  );
};

export default AllWork;
