import styled from "styled-components";
import Card from "../../components/Ui/Card";

export const BlogPageHeaderWrapper = styled.div`
  background: linear-gradient(135deg, #1e3a5f 0%, #2d5a87 50%, #3b7cb8 100%);
  color: #ffffff;
  text-align: center;
  padding: 50px 20px;
  position: relative;
  
  @media (max-width: 768px) {
    padding: 40px 15px;
  }
  
  @media (max-width: 576px) {
    padding: 30px 15px;
  }
`;

export const BlogWrapper = styled.div`
  padding: 50px 0;
  background: #f8fafc;
  min-height: 40vh;
  
  @media (max-width: 768px) {
    padding: 40px 0;
  }
  
  @media (max-width: 576px) {
    padding: 30px 0;
  }
`;
export const BlogGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
  
  @media (max-width: 992px) {
    grid-template-columns: repeat(2, 1fr);
    gap: 20px;
  }
  
  @media (max-width: 576px) {
    grid-template-columns: 1fr;
    gap: 20px;
  }
`;

export const InnerBlogCard = styled.div`
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  height: 100%;
`;

export const SingleCard = styled(Card)`
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  border: 1px solid #e2e8f0;
  transition: all 0.3s ease;
  
  &:hover {
    transform: translateY(-5px);
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.12);
  }
  
  > img {
    border-radius: 12px 12px 0 0;
    flex-shrink: 0;
    transition: transform 0.4s ease;
    height: 160px;
    object-fit: cover;
    
    @media (max-width: 768px) {
      height: 140px;
    }
  }
  
  &:hover > img {
    transform: scale(1.03);
  }
  
  > div {
    padding: 16px;
    
    @media (max-width: 768px) {
      padding: 14px;
    }
  }
`;

export const PaginationWrapper = styled.div`
  margin-top: 40px;
  padding-top: 30px;
  border-top: 1px solid #e2e8f0;
  
  @media (max-width: 768px) {
    margin-top: 30px;
    padding-top: 24px;
  }
  
  .paginationBttn {
    list-style: none;
    display: flex;
    justify-content: center;
    align-items: center;
    flex-wrap: wrap;
    margin: 0;
    padding: 0;
    gap: 8px;
  }
  
  .paginationBttn a {
    padding: 8px 14px;
    border: 1px solid #e2e8f0;
    border-radius: 12px;
    transition: all 0.3s ease;
    cursor: pointer;
    color: #64748b;
    text-decoration: none;
    display: flex;
    align-items: center;
    justify-content: center;
    min-width: 40px;
    font-size: 0.875rem;
    font-weight: 500;
    background: #fff;
    
    &:hover {
      color: #fff;
      background: ${(props) => props?.btnAndBorderColor || '#3b82f6'};
      border-color: ${(props) => props?.btnAndBorderColor || '#3b82f6'};
    }
  }
  
  .paginationBttn li.selected a {
    color: #fff;
    background: ${(props) => props?.btnAndBorderColor || '#3b82f6'};
    border-color: ${(props) => props?.btnAndBorderColor || '#3b82f6'};
  }
  
  .previousBttn,
  .nextBttn {
    padding: 8px 16px;
    font-weight: 600;
  }
  
  .paginationDisabled a {
    opacity: 0.4;
    cursor: not-allowed;
    
    &:hover {
      color: #64748b;
      background: #fff;
      border-color: #e2e8f0;
    }
  }
`;

export const BlogPageTitle = styled.h2`
  font-size: 2rem;
  font-weight: 700;
  line-height: 1.3;
  letter-spacing: -0.01em;
  margin: 0;
  color: #ffffff !important;
  
  @media (max-width: 768px) {
    font-size: 1.75rem;
  }
  
  @media (max-width: 576px) {
    font-size: 1.5rem;
  }
`;

export const BlogPageSubTitle = styled.p`
  font-size: 1rem;
  line-height: 1.5;
  margin: 10px auto 0;
  max-width: 500px;
  color: rgba(255, 255, 255, 0.85) !important;
  
  @media (max-width: 768px) {
    font-size: 0.95rem;
    margin-top: 8px;
  }
  
  @media (max-width: 576px) {
    font-size: 0.9rem;
  }
`;

