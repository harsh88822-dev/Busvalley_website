import styled from "styled-components";
import { Link } from "react-router-dom";
import Button from "../../bootstrap/Button";
import NavItem from "../../bootstrap/NavItem";
import Truncate from "../../bootstrap/Truncate";
import Ul from "../../bootstrap/Ul";

export const BlogPageHeaderWrapper = styled.div`
  background: linear-gradient(135deg, #1e3a5f 0%, #2d5a87 50%, #3b7cb8 100%);
  color: #ffffff;
  text-align: center;
  padding: 40px 20px;
  
  @media (max-width: 768px) {
    padding: 30px 15px;
  }
  
  h2 {
    margin: 0;
    font-size: 1.75rem;
    font-weight: 700;
    color: #ffffff;
    
    @media (max-width: 768px) {
      font-size: 1.5rem;
    }
  }
  
  p {
    margin: 8px 0 0 0;
    font-size: 0.9rem;
    color: rgba(255, 255, 255, 0.8);
  }
`;

export const BlogWrapper = styled.div`
  padding: 40px 0 60px;
  background: #f8fafc;
  
  @media (max-width: 768px) {
    padding: 30px 0 50px;
  }
`;

export const BlogGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 320px;
  gap: 30px;
  align-items: start;
  
  @media (max-width: 992px) {
    grid-template-columns: 1fr;
    gap: 24px;
  }
`;

export const MainContent = styled.div`
  min-width: 0;
`;

export const Sidebar = styled.aside`
  position: sticky;
  top: 100px;
  
  @media (max-width: 992px) {
    position: static;
  }
`;

export const ArticleCard = styled.div`
  background: #ffffff;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  border: 1px solid #e2e8f0;
`;

export const BlogImage = styled.img`
  width: 100%;
  height: 300px;
  object-fit: cover;
  display: block;
  
  @media (max-width: 768px) {
    height: 220px;
  }
  
  @media (max-width: 576px) {
    height: 180px;
  }
`;

export const ArticleContent = styled.div`
  padding: 24px;
  
  @media (max-width: 768px) {
    padding: 20px;
  }
  
  @media (max-width: 576px) {
    padding: 16px;
  }
`;

export const CalendarWrapper = styled.div`
  display: inline-flex;
  align-items: center;
  background: #f1f5f9;
  padding: 6px 12px;
  border-radius: 20px;
  margin-bottom: 16px;
`;

export const CalendarImage = styled.img`
  width: 14px;
  height: 14px;
  margin-right: 6px;
  opacity: 0.7;
`;

export const Date = styled.span`
  font-size: 0.8rem;
  color: #64748b;
  font-weight: 500;
`;

export const SingleBlogHeader = styled.h1`
  font-size: 1.5rem;
  font-weight: 700;
  color: #1e293b;
  line-height: 1.4;
  margin: 0 0 20px 0;
  
  @media (max-width: 768px) {
    font-size: 1.3rem;
  }
  
  @media (max-width: 576px) {
    font-size: 1.15rem;
  }
`;

export const SingleBlogDescription = styled.div`
  color: #475569;
  font-size: 0.95rem;
  line-height: 1.7;
  overflow: hidden;
  
  @media (max-width: 576px) {
    font-size: 0.9rem;
    line-height: 1.6;
  }
  
  * {
    max-width: 100% !important;
    word-wrap: break-word;
    overflow-wrap: break-word;
    word-break: break-word;
  }
  
  img {
    max-width: 100% !important;
    height: auto !important;
    border-radius: 8px;
    margin: 16px 0;
    display: block;
  }
  
  p {
    margin: 0 0 16px 0;
  }
  
  h1, h2, h3, h4, h5, h6 {
    color: #1e293b;
    margin: 24px 0 12px 0;
    font-weight: 600;
  }
  
  ul, ol {
    padding-left: 20px;
    margin: 0 0 16px 0;
  }
  
  li {
    margin-bottom: 8px;
  }
  
  a {
    color: #3b82f6;
    text-decoration: none;
    word-break: break-all;
    
    &:hover {
      text-decoration: underline;
    }
  }
  
  blockquote {
    border-left: 3px solid #3b82f6;
    padding-left: 16px;
    margin: 16px 0;
    color: #64748b;
    font-style: italic;
  }
  
  table {
    width: 100% !important;
    max-width: 100% !important;
    border-collapse: collapse;
    margin: 16px 0;
    font-size: 0.9rem;
    display: block;
    overflow: hidden;
    
    th, td {
      border: 1px solid #e2e8f0;
      padding: 10px;
      text-align: left;
      word-break: break-word;
    }
    
    th {
      background: #f8fafc;
      font-weight: 600;
    }
  }
  
  pre, code {
    background: #f1f5f9;
    border-radius: 4px;
    font-size: 0.85rem;
    padding: 2px 6px;
    white-space: pre-wrap;
    word-wrap: break-word;
    overflow: hidden;
  }
  
  pre {
    padding: 12px;
  }
  
  iframe, video, embed, object {
    max-width: 100% !important;
    width: 100% !important;
  }
`;

export const RelatedPostWrapper = styled.div`
  margin-top: 30px;
  padding-top: 30px;
  border-top: 1px solid #e2e8f0;
`;

export const RelatedPostTitle = styled.h3`
  font-size: 1.1rem;
  color: #1e293b;
  font-weight: 600;
  margin: 0 0 20px 0;
`;

export const SingleRelatedPost = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
  
  @media (max-width: 576px) {
    grid-template-columns: 1fr;
  }
`;

export const SidebarCard = styled.div`
  background: #ffffff;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  border: 1px solid #e2e8f0;
  
  @media (max-width: 992px) {
    margin-top: 0;
  }
`;

export const RightSideTop = styled.div`
  background: #ffffff;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  border: 1px solid #e2e8f0;
  margin-bottom: 20px;
`;

export const SearchWrapper = styled.div`
  display: flex;
  gap: 8px;
  
  input {
    flex: 1;
    padding: 10px 14px;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    font-size: 0.9rem;
    background: #f8fafc;
    
    &:focus {
      outline: none;
      border-color: #3b82f6;
      background: #fff;
    }
  }
`;

export const SearchButton = styled(Button)`
  ${(props) => ` 
    background: ${props.btnbgcolor || '#3b82f6'};
    padding: 10px 14px;
    border: none;
    border-radius: 12px;
    cursor: pointer;
    transition: all 0.2s;
    
    &:hover {
      background: ${props.btnhvcolor || '#2563eb'};
    }
    
    img {
      width: 18px;
      height: 18px;
    }
  `}
`;

export const PopularHeader = styled.h3`
  font-size: 1rem;
  color: #1e293b;
  font-weight: 600;
  margin: 0 0 20px 0;
  padding-bottom: 12px;
  border-bottom: 2px solid #e2e8f0;
`;

export const RightSideUl = styled(Ul)`
  flex-direction: column;
  margin: 0;
  padding: 20px;
  background: #ffffff;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  border: 1px solid #e2e8f0;
  list-style: none;
`;

export const RightSideUlLi = styled(NavItem)`
  cursor: pointer;
  list-style: none;
  padding: 0;
  margin: 0;
  
  &:not(:last-child) {
    margin-bottom: 12px;
    padding-bottom: 12px;
    border-bottom: 1px solid #f1f5f9;
  }
`;

export const PopularPostLink = styled(Link)`
  display: block;
  text-decoration: none;
  color: inherit;
  outline: none;
  
  &:hover,
  &:focus {
    text-decoration: none;
    color: inherit;
  }
`;

export const PopularWrapper = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px;
  margin: -8px;
  border-radius: 8px;
  transition: all 0.2s;
  
  &:hover {
    background: #f8fafc;
  }
`;

export const PopularImage = styled.img`
  width: 60px;
  height: 45px;
  border-radius: 6px;
  object-fit: cover;
  flex-shrink: 0;
`;

export const PopularTextWrapper = styled.div`
  flex: 1;
  min-width: 0;
`;

export const PopularTitle = styled(Truncate)`
  margin: 0;
  
  h4 {
    font-size: 0.85rem;
    font-weight: 600;
    color: #1e293b;
    margin: 0;
    line-height: 1.4;
    transition: color 0.2s;
  }
  
  &:hover h4 {
    color: #3b82f6;
  }
`;

export const PopularCalendarWrapper = styled.div`
  display: flex;
  align-items: center;
  margin-top: 4px;
`;

export const PopularCalendarImage = styled.img`
  width: 12px;
  height: 12px;
  margin-right: 4px;
  opacity: 0.6;
`;

export const PopularDate = styled.span`
  font-size: 0.75rem;
  color: #94a3b8;
`;

export const PersonWrapper = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 0;
  border-top: 1px solid #e2e8f0;
  border-bottom: 1px solid #e2e8f0;
  margin: 20px 0;
  
  @media (max-width: 576px) {
    flex-direction: column;
    gap: 16px;
  }
`;

export const PersonInformation = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`;

export const PersonImage = styled.img`
  width: 48px;
  height: 48px;
  border-radius: 50%;
  object-fit: cover;
`;

export const PersonDetails = styled.div`
  h5 {
    margin: 0;
    font-size: 0.95rem;
    font-weight: 600;
    color: #1e293b;
  }
  
  p {
    margin: 2px 0 0 0;
    font-size: 0.8rem;
    color: #64748b;
  }
`;

export const Socialmedia = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

export const SocialmediaShareText = styled.span`
  font-size: 0.85rem;
  font-weight: 500;
  color: #64748b;
`;
