import { useEffect, useState } from "react";
import ReactPaginate from "react-paginate";
import { useSelector } from "react-redux";
import Container from "../../bootstrap/Container";
import Layout from "../../bootstrap/Layout";
import CardSkeleton from "../../components/Ui/Card/CardSkeleton";
import {
  HeroHeader,
  HeroSubHeader,
  HeroTextWrapper,
  HeroWrapper,
} from "../../components/Ui/Hero/Hero.styles";
import languageData from "../../lib/lang.config.json";

import {
  BlogWrapper,
  BlogGrid,
  InnerBlogCard,
  PaginationWrapper,
  SingleCard,
} from "./AllBlog.styles";

const AllBlog = () => {
  const { webSettingData } = useSelector((state) => state.busLists);
  const [loading, setLoading] = useState(true);
  const [displayUsers, setDisplayUsers] = useState([]);
  const [pageNumber, setPageNumber] = useState(1); // Start from 1 for API (page 1, 2, 3...)
  const [pageCount, setPageCount] = useState(0);
  const [notFound, setNotFound] = useState(false);
  const [message, setMessage] = useState('');
  const [userProfileInfo, setUserProfileInfo] = useState(null);
  const [heroData, setHeroData] = useState(null);

  useEffect(() => {
    setUserProfileInfo(JSON.parse(localStorage.getItem("userProfileInfo")));
  }, []);

  useEffect(() => {
    fetch(`${process.env.REACT_APP_API_MODULE_DOMAIN}/frontend/hero`)
      .then((res) => res.json())
      .then((data) => {
        if (data?.status === "success" && data?.data?.length > 0) {
          setHeroData(data.data[0]);
        }
      })
      .catch(() => {});
  }, []);


  // Fetch blogs with pagination - runs when pageNumber changes
  useEffect(() => {
    setLoading(true);

    const apiUrl = `${process.env.REACT_APP_API_MODULE_DOMAIN}/frontend/blogs/paginated?page=${pageNumber}`;

    fetch(apiUrl)
      .then((res) => res.json())
      .then((data) => {
        console.log('Blog pagination data:', data);

        if (data.status === "success") {
          setNotFound(false);
          setDisplayUsers(data.data || []);

          // Use pagination data from API response
          if (data.total_pages) {
            setPageCount(data.total_pages);
          } else {
            // Fallback calculation if total_pages is not provided
            const itemsPerPage = data.per_page || 6;
            const totalItems = data.total_items || data.data?.length || 0;
            setPageCount(Math.ceil(totalItems / itemsPerPage));
          }

          setLoading(false);
        } else {
          setNotFound(true);
          setMessage(
            data.message ||
              languageData?.blog_no_blogs_found?.[webSettingData?.language] ||
              "No blogs found"
          );
          setDisplayUsers([]);
          setLoading(false);
        }
      })
      .catch((error) => {
        console.error('Error fetching blogs:', error);
        setNotFound(true);
        setMessage(
          languageData?.blog_load_failed?.[webSettingData?.language] ||
            "Failed to load blogs. Please try again later."
        );
        setDisplayUsers([]);
        setLoading(false);
      });
  }, [pageNumber]); // Re-fetch when pageNumber changes



  const changePage = ({ selected }) => {
    // ReactPaginate uses 0-based indexing, but API uses 1-based
    setPageNumber(selected + 1);

    // Scroll to top when page changes
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const blogTitle = languageData?.blog_page_title?.[webSettingData?.language] || "Blog";
  const blogSubtitle = loading
    ? ""
    : notFound
      ? message
      : languageData?.blog_page_sub_title?.[webSettingData?.language] || "";

  return (
    <Layout title={blogTitle} userProfileInfo={userProfileInfo}>
      <HeroWrapper img={heroData?.image}>
        <Container>
          <HeroTextWrapper>
            <HeroHeader>{heroData?.title || blogTitle}</HeroHeader>
            {(heroData?.sub_title || blogSubtitle) && (
              <HeroSubHeader>{heroData?.sub_title || blogSubtitle}</HeroSubHeader>
            )}
          </HeroTextWrapper>
        </Container>
      </HeroWrapper>

      <BlogWrapper>
        <Container>
          <BlogGrid>
            {loading ? (
              [1, 2, 3, 4, 5, 6].map((i) => (
                <InnerBlogCard key={i}>
                  <CardSkeleton />
                </InnerBlogCard>
              ))
            ) : (
              !notFound && displayUsers?.map((item) => (
                <InnerBlogCard key={item.id}>
                  <SingleCard
                    item={item}
                    headerLength="30"
                    descriptaionLength="70"
                    url={`/blog/details/${item?.id}`}
                    id={item?.id}
                  />
                </InnerBlogCard>
              ))
            )}
          </BlogGrid>

          {!loading && !notFound && pageCount > 1 && (
            <PaginationWrapper
              btnAndBorderColor={webSettingData?.buttoncolor}
              btnColor={webSettingData?.buttontextcolor}
            >
              <ReactPaginate
                previousLabel={`← ${languageData?.pagination_previous?.[webSettingData?.language] || "Previous"}`}
                nextLabel={`${languageData?.pagination_next?.[webSettingData?.language] || "Next"} →`}
                pageCount={pageCount}
                onPageChange={changePage}
                containerClassName={"paginationBttn"}
                previousLinkClassName={"previousBttn"}
                nextLinkClassName={"nextBttn"}
                disabledClassName={"paginationDisabled"}
                activeClassName={"selected"}
                forcePage={pageNumber - 1}
              />
            </PaginationWrapper>
          )}

          {!loading && notFound && (
            <div style={{ 
              textAlign: 'center', 
              padding: '80px 20px',
              color: '#64748b'
            }}>
              <h3 style={{ 
                fontSize: '1.5rem', 
                fontWeight: '600', 
                color: '#1e293b', 
                marginBottom: '12px' 
              }}>
                {languageData?.blog_no_blogs_found?.[webSettingData?.language] || "No blogs found"}
              </h3>
              <p style={{ fontSize: '1rem' }}>{message}</p>
            </div>
          )}
        </Container>
      </BlogWrapper>
    </Layout>
  );
};

export default AllBlog;
