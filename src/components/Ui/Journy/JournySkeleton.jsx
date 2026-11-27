import React from "react";
import styled from "styled-components";
import Skeleton from "../../../bootstrap/Skeleton";
import {
  CardBody,
  CardFooter,
  CompanyRow,
  InnerJournyCard,
  PhotoAndLocation,
  PriceBlock,
} from "./Journy.styles";

const SkeletonWrapper = styled(InnerJournyCard)`
  pointer-events: none;

  &:hover {
    transform: none;
    box-shadow: 0 10px 30px rgba(15, 23, 42, 0.06);
  }
`;

const JournySkeleton = () => {
  return (
    <SkeletonWrapper>
      <PhotoAndLocation>
        <Skeleton height="100%" borderRadius="0" />
      </PhotoAndLocation>
      <CardBody>
        <CompanyRow>
          <Skeleton width="55%" height="16px" />
          <Skeleton width="72px" height="28px" borderRadius="999px" />
        </CompanyRow>
        <Skeleton width="88px" height="24px" borderRadius="999px" />
        <CardFooter>
          <PriceBlock>
            <Skeleton width="42px" height="10px" marginBottom="6px" />
            <Skeleton width="96px" height="20px" />
          </PriceBlock>
          <Skeleton width="72px" height="32px" borderRadius="8px" />
        </CardFooter>
      </CardBody>
    </SkeletonWrapper>
  );
};

export default JournySkeleton;
