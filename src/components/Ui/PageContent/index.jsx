import { useEffect, useState } from "react";
import {
  Accordion,
  AccordionItem,
  AccordionItemButton,
  AccordionItemHeading,
  AccordionItemPanel,
} from "react-accessible-accordion";
import "react-accessible-accordion/dist/fancy-example.css";
import Container from "../../../bootstrap/Container";
import {
  Answer,
  ContentWrapper,
  Description,
  FAQWrapper,
  HeroComponent,
  InnerWrapper,
} from "./PageContent.styles";

const PageContent = ({ content, faqQuestion, hideHero = false }) => {
  const [contentDetails, setContentDetails] = useState(null);

  useEffect(() => {
    setContentDetails(content);
  }, [content]);

  return (
    <ContentWrapper>
      {!hideHero && (
      <HeroComponent
        header={contentDetails?.title}
        subHeader={contentDetails?.sub_title}
      />
      )}
      <Container style={{ 
        overflowX: 'hidden', 
        maxWidth: '100%', 
        boxSizing: 'border-box',
        padding: 0,
        margin: 0 
      }}>
        <InnerWrapper>
          <Description
            dangerouslySetInnerHTML={{ __html: contentDetails?.description }}
          />

          <FAQWrapper>
            {faqQuestion && (
              <Accordion>
                {faqQuestion.map((item, index) => (
                  <AccordionItem key={item?.id}>
                    <AccordionItemHeading>
                      <AccordionItemButton>
                        {Number(index) + 1}. {item?.question}
                      </AccordionItemButton>
                    </AccordionItemHeading>
                    <AccordionItemPanel>
                      <Answer
                        dangerouslySetInnerHTML={{ __html: item?.description }}
                      />
                    </AccordionItemPanel>
                  </AccordionItem>
                ))}
              </Accordion>
            )}
          </FAQWrapper>
        </InnerWrapper>
      </Container>
    </ContentWrapper>
  );
};

export default PageContent;