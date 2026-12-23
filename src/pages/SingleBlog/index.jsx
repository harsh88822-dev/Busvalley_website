import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Link, useHistory, useParams } from "react-router-dom";
import calendarIcon from "../../../src/assets/images/calender.svg";
import searchIcon from "../../assets/images/search_white_24dp.svg";
import Container from "../../bootstrap/Container";
import Layout from "../../bootstrap/Layout";
import TextField from "../../bootstrap/TextField";
import Card from "../../components/Ui/Card";
import { formatDisplayDate } from "../../helpers";
import languageData from "../../lib/lang.config.json";
import {
  ArticleCard,
  ArticleContent,
  BlogGrid,
  BlogImage,
  BlogPageHeaderWrapper,
  BlogWrapper,
  CalendarImage,
  CalendarWrapper,
  Date,
  MainContent,
  PopularCalendarImage,
  PopularCalendarWrapper,
  PopularDate,
  PopularHeader,
  PopularImage,
  PopularPostLink,
  PopularTextWrapper,
  PopularTitle,
  PopularWrapper,
  RelatedPostTitle,
  RelatedPostWrapper,
  RightSideTop,
  RightSideUl,
  RightSideUlLi,
  SearchButton,
  SearchWrapper,
  Sidebar,
  SingleBlogDescription,
  SingleBlogHeader,
  SingleRelatedPost,
} from "./SingleBlog.styles";

const SingleBlog = () => {
  const { webSettingData } = useSelector((state) => state.busLists);
  const [blogs, setBlogs] = useState([]);
  const [singleBlog, setSingleBlog] = useState([]);
  const [width, setWidth] = useState(window.innerWidth);
  const { id } = useParams();
  const history = useHistory();
  const [userProfileInfo, setUserProfileInfo] = useState(null);

  useEffect(() => {
    setUserProfileInfo(JSON.parse(localStorage.getItem("userProfileInfo")));
  }, []);

  useEffect(() => {
    const handleResize = () => setWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    fetch(`${process.env.REACT_APP_API_DOMAIN}/blogs/${id}`)
      .then((res) => res.json())
      .then((data) => setSingleBlog(data.data));
  }, [id]);

  const clickHandelar = (singleId) => {
    history.push(`/blog/details/${singleId}`);
    fetch(`${process.env.REACT_APP_API_DOMAIN}/blogs/${singleId}`)
      .then((res) => res.json())
      .then((data) => setSingleBlog(data.data));
  };

  const relatedHandelar = (relatedId) => {
    history.push(`/blog/details/${relatedId}`);
    fetch(`${process.env.REACT_APP_API_DOMAIN}/blogs/${relatedId}`)
      .then((res) => res.json())
      .then((data) => setSingleBlog(data.data));
  };

  useEffect(() => {
    fetch(`${process.env.REACT_APP_API_DOMAIN}/blogs`)
      .then((res) => res.json())
      .then((data) => setBlogs(data.data));
  }, [id]);

  return (
    <Layout
      title={languageData?.seo_blog_details_title?.[webSettingData?.language] || "Blog Details"}
      userProfileInfo={userProfileInfo}
    >
      <BlogPageHeaderWrapper>
        <h2>{languageData?.blog_page_title?.[webSettingData?.language || "en"] || "Blog"}</h2>
        <p>{languageData?.blog_page_sub_title?.[webSettingData?.language || "en"] || "Home - Blog"}</p>
      </BlogPageHeaderWrapper>
      
      <BlogWrapper>
        <Container>
          <BlogGrid>
            <MainContent>
              <ArticleCard>
                <BlogImage src={singleBlog?.image} alt={singleBlog?.title || "Blog"} fetchPriority="high" decoding="async" width={1200} height={300} />
                <ArticleContent>
                  <CalendarWrapper>
                    <CalendarImage src={calendarIcon} alt="" role="presentation" aria-hidden="true" />
                    <Date>
                      {formatDisplayDate(singleBlog?.created_at, webSettingData?.language || "en") ||
                        singleBlog?.created_at}
                    </Date>
                  </CalendarWrapper>
                  <SingleBlogHeader>{singleBlog?.title}</SingleBlogHeader>
                  <SingleBlogDescription
                    dangerouslySetInnerHTML={{ __html: singleBlog?.description }}
                  />
                </ArticleContent>
              </ArticleCard>

              {blogs?.length > 0 && (
                <RelatedPostWrapper>
                  <RelatedPostTitle>
                    {languageData?.single_blog_related_posts?.[webSettingData?.language || "en"] || "Related Posts"}
                  </RelatedPostTitle>
                  <SingleRelatedPost>
                    {blogs.slice(0, 2).map((item) => (
                      <Card
                        item={item}
                        key={item.id}
                        descriptaionLength="50"
                        headerLength="30"
                        onClick={() => relatedHandelar(item.id)}
                        icon={calendarIcon}
                        style={{ cursor: "pointer" }}
                      />
                    ))}
                  </SingleRelatedPost>
                </RelatedPostWrapper>
              )}
            </MainContent>
            
            <Sidebar>
              <RightSideTop>
                <SearchWrapper>
                  <TextField placeholder={languageData?.single_blog_search_placeholder?.[webSettingData?.language || "en"] || "Search..."} />
                  <SearchButton
                    btnbgcolor={webSettingData?.buttoncolor}
                    btnhvcolor={webSettingData?.buttoncolorhover}
                  >
                    <img
                      src={searchIcon}
                      alt={
                        languageData?.blog_search_alt?.[
                          webSettingData?.language || "en"
                        ] || "Search"
                      }
                    />
                  </SearchButton>
                </SearchWrapper>
              </RightSideTop>
              
              <RightSideUl>
                <PopularHeader>{languageData?.single_blog_popular_posts?.[webSettingData?.language || "en"] || "Popular Posts"}</PopularHeader>
                {blogs.slice(0, 5).map((item) => {
                  const postId = item?.id ?? item?.blog_id;
                  if (!postId) return null;
                  return (
                    <RightSideUlLi key={postId}>
                      <PopularPostLink to={`/blog/details/${postId}`}>
                        <PopularWrapper>
                          <PopularImage src={item.image} alt={item.title} />
                          <PopularTextWrapper>
                            <PopularTitle
                              header={item.title}
                              headerLength={width > 1250 ? "35" : "28"}
                            />
                            <PopularCalendarWrapper>
                              <PopularCalendarImage src={calendarIcon} alt="" role="presentation" aria-hidden="true" />
                              <PopularDate>
                                {formatDisplayDate(item?.created_at, webSettingData?.language || "en") ||
                                  item?.created_at}
                              </PopularDate>
                            </PopularCalendarWrapper>
                          </PopularTextWrapper>
                        </PopularWrapper>
                      </PopularPostLink>
                    </RightSideUlLi>
                  );
                })}
              </RightSideUl>
            </Sidebar>
          </BlogGrid>
        </Container>
      </BlogWrapper>
    </Layout>
  );
};

export default SingleBlog;
