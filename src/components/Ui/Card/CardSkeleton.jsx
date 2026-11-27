import React from "react";
import styled from "styled-components";
import Skeleton from "../../../bootstrap/Skeleton";
import { CardWrapper, TextWrapper as CardTextWrapper } from "./Card.styles";

const SkeletonWrapper = styled(CardWrapper)`
  pointer-events: none;
  &:hover {
    transform: none;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
  }
`;

const CardSkeleton = () => {
    return (
        <SkeletonWrapper>
            <Skeleton height="220px" borderRadius="0" />
            <CardTextWrapper>
                <Skeleton width="70%" height="24px" marginBottom="15px" marginTop="5px" />
                <Skeleton width="100%" height="14px" marginBottom="8px" />
                <Skeleton width="90%" height="14px" marginBottom="20px" />
                <Skeleton width="110px" height="38px" borderRadius="50px" />
            </CardTextWrapper>
        </SkeletonWrapper>
    );
};

export default CardSkeleton;
