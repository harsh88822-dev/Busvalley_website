import React from "react";
import styled from "styled-components";
import Skeleton from "../../../../bootstrap/Skeleton";
import {
  CardWrapper,
  SingleCard,
  CardMainContent,
  BrandSection,
  TimelineSection,
  StatsSection,
  PriceCTASection,
  CardFooter,
  UtilityLinks,
} from "./BusName.styles.js";

const SkeletonWrapper = styled(CardWrapper)`
  pointer-events: none;
  margin-bottom: 20px;
  &:hover {
    transform: none;
  }
`;

const BusNameSkeleton = () => {
  return (
    <SkeletonWrapper>
      <SingleCard>
        <CardMainContent>
          <BrandSection>
            <Skeleton width="44px" height="44px" borderRadius="10px" marginBottom="8px" />
            <Skeleton width="120px" height="18px" marginBottom="5px" />
            <Skeleton width="80px" height="12px" />
          </BrandSection>

          <TimelineSection>
            <Skeleton width="60px" height="24px" />
            <Skeleton width="100px" height="36px" />
            <Skeleton width="60px" height="24px" />
          </TimelineSection>

          <StatsSection>
            <Skeleton width="50px" height="20px" borderRadius="20px" marginBottom="8px" />
            <Skeleton width="70px" height="12px" />
          </StatsSection>

          <PriceCTASection>
            <Skeleton width="80px" height="28px" marginBottom="12px" />
            <Skeleton width="120px" height="42px" borderRadius="12px" />
          </PriceCTASection>
        </CardMainContent>

        <CardFooter>
          <UtilityLinks>
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} width="80px" height="15px" />
            ))}
          </UtilityLinks>
          <Skeleton width="150px" height="12px" />
        </CardFooter>
      </SingleCard>
    </SkeletonWrapper>
  );
};

export default BusNameSkeleton;
