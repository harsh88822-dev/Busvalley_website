import styled from "styled-components";

export const WorkWrapper = styled.div`
  padding: 60px 0;
  width: 100%;
  max-width: 100%;
  box-sizing: border-box;
  overflow-x: hidden;
  
  @media (max-width: 1024px) {
    padding: 50px 0;
  }
  
  @media (max-width: 768px) {
    padding: 40px 0;
  }
  
  @media (max-width: 576px) {
    padding: 30px 0;
  }
`;

export const WorkTitle = styled.h4`
  font-size: 28px;
  line-height: 1.4;
  margin: 0;
  font-weight: 600;
  padding: 20px 0 15px 0;
  color: #262a37;
  width: 100%;
  word-wrap: break-word;
  overflow-wrap: break-word;
  word-break: break-word;
  
  @media (max-width: 1024px) {
    font-size: 26px;
    padding: 18px 0 14px 0;
  }
  
  @media (max-width: 768px) {
    font-size: 24px;
    padding: 16px 0 12px 0;
    line-height: 1.3;
  }
  
  @media (max-width: 576px) {
    font-size: 20px;
    padding: 15px 0 10px 0;
    line-height: 1.3;
  }
`;

export const WorkDescription = styled.div`
  color: #716c80;
  margin: 0;
  font-size: 16px;
  line-height: 1.8;
  padding-bottom: 40px;
  width: 100%;
  max-width: 100%;
  overflow-x: hidden;
  box-sizing: border-box;
  word-wrap: break-word;
  overflow-wrap: break-word;
  word-break: break-word;
  
  @media (max-width: 768px) {
    font-size: 15px;
    line-height: 1.7;
    padding-bottom: 35px;
  }
  
  @media (max-width: 576px) {
    font-size: 14px;
    line-height: 1.6;
    padding-bottom: 30px;
    hyphens: auto;
  }
  
  /* Critical: Handle ALL HTML elements to prevent overflow */
  * {
    max-width: 100% !important;
    box-sizing: border-box !important;
    word-wrap: break-word !important;
    overflow-wrap: break-word !important;
    word-break: break-word !important;
    overflow-x: hidden !important;
  }
  
  /* Images */
  img {
    max-width: 100% !important;
    height: auto !important;
    display: block;
    margin: 20px auto;
    
    @media (max-width: 768px) {
      margin: 15px auto;
    }
    
    @media (max-width: 576px) {
      margin: 12px auto;
    }
  }
  
  /* Tables - make them scrollable on mobile */
  table {
    width: 100% !important;
    max-width: 100% !important;
    display: block;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    border-collapse: collapse;
    
    @media (max-width: 576px) {
      font-size: 12px;
      display: block;
      overflow-x: auto;
      white-space: nowrap;
    }
  }
  
  td, th {
    word-break: break-word;
    
    @media (max-width: 576px) {
      padding: 6px 8px;
      white-space: normal;
    }
  }
  
  /* Text elements */
  p {
    margin: 0 0 18px 0;
    word-wrap: break-word;
    overflow-wrap: break-word;
    word-break: break-word;
    
    @media (max-width: 768px) {
      margin: 0 0 15px 0;
    }
    
    @media (max-width: 576px) {
      margin: 0 0 12px 0;
    }
  }
  
  h1, h2, h3, h4, h5, h6 {
    font-size: 1.3em;
    margin: 25px 0 15px 0;
    word-wrap: break-word;
    overflow-wrap: break-word;
    word-break: break-word;
    
    @media (max-width: 768px) {
      font-size: 1.2em;
      margin: 20px 0 12px 0;
    }
    
    @media (max-width: 576px) {
      font-size: 1.1em;
      margin: 18px 0 10px 0;
    }
  }
  
  /* Lists */
  ul, ol {
    padding-left: 24px;
    margin: 0 0 18px 0;
    word-wrap: break-word;
    overflow-wrap: break-word;
    
    @media (max-width: 768px) {
      padding-left: 20px;
      margin: 0 0 15px 0;
    }
    
    @media (max-width: 576px) {
      padding-left: 18px;
      margin: 0 0 12px 0;
    }
  }
  
  li {
    margin-bottom: 8px;
    word-wrap: break-word;
    overflow-wrap: break-word;
    
    @media (max-width: 576px) {
      margin-bottom: 6px;
    }
  }
  
  /* Code blocks */
  pre, code {
    white-space: pre-wrap !important;
    word-wrap: break-word !important;
    max-width: 100%;
    overflow-x: auto;
    font-size: 14px;
    background: #f5f5f5;
    padding: 12px;
    border-radius: 4px;
    
    @media (max-width: 768px) {
      font-size: 13px;
      padding: 10px;
    }
    
    @media (max-width: 576px) {
      font-size: 12px;
      padding: 8px;
    }
  }
  
  /* Embedded content */
  iframe, video, embed, object {
    max-width: 100% !important;
    width: 100% !important;
    height: auto;
    min-height: 300px;
    
    @media (max-width: 768px) {
      min-height: 250px;
    }
    
    @media (max-width: 576px) {
      min-height: 200px;
    }
  }
  
  /* Links */
  a {
    word-break: break-all;
    color: #007bff;
    text-decoration: none;
    
    &:hover {
      text-decoration: underline;
    }
  }
  
  /* Div containers */
  div {
    max-width: 100% !important;
  }
  
  /* Prevent long text strings from breaking layout */
  span {
    word-wrap: break-word;
    overflow-wrap: break-word;
    word-break: break-word;
  }
  
  /* Blockquotes */
  blockquote {
    border-left: 4px solid #ddd;
    margin: 20px 0;
    padding: 10px 20px;
    background: #f9f9f9;
    font-style: italic;
    
    @media (max-width: 576px) {
      margin: 15px 0;
      padding: 8px 15px;
      font-size: 14px;
    }
  }
  
  /* Horizontal rule */
  hr {
    margin: 25px 0;
    border: none;
    border-top: 1px solid #eee;
    
    @media (max-width: 576px) {
      margin: 20px 0;
    }
  }
`;

export const WorkImage = styled.img`
  display: block;
  margin: 0 auto;
  width: auto;
  /* Fluid cap: larger than before, never wider than parent or viewport */
  max-width: min(440px, calc(100vw - 32px), 100%);
  max-height: min(280px, 38vw);
  height: auto;
  object-fit: contain;
  object-position: center;
  border-radius: 14px;
  border: 1px solid #e2e8f0;
  background: #ffffff;
  padding: clamp(12px, 2.5vw, 20px);
  box-sizing: border-box;

  @media (max-width: 1024px) {
    max-width: min(400px, calc(100vw - 28px), 100%);
    max-height: min(260px, 36vw);
    border-radius: 12px;
  }

  @media (max-width: 768px) {
    max-width: min(360px, calc(100vw - 24px), 100%);
    max-height: min(240px, 42vw);
    padding: 14px;
  }

  @media (max-width: 576px) {
    max-width: min(320px, calc(100vw - 20px), 100%);
    max-height: min(210px, 48vw);
    padding: 12px;
    border-radius: 11px;
  }

  @media (max-width: 400px) {
    max-width: calc(100vw - 16px);
    max-height: min(200px, 52vw);
    padding: 10px;
    border-radius: 10px;
  }
`;