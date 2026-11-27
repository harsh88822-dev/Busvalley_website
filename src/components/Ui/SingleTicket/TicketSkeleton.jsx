import React from "react";
import styled from "styled-components";
import Skeleton from "../../../bootstrap/Skeleton";
import {
    ButtonWrapper,
    DateAndTime,
    FirstRow,
    SecondRow,
    Wrapper,
} from "./SingleTicket.styles";

const SkeletonWrapper = styled(Wrapper)`
  pointer-events: none;
  margin-bottom: 15px;
  border: 1px solid #f0f0f0;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.03);
`;

const TicketSkeleton = () => {
    return (
        <SkeletonWrapper>
            <FirstRow>
                <Skeleton width="35%" height="20px" />
                <Skeleton width="25%" height="18px" />
            </FirstRow>
            <SecondRow>
                <DateAndTime>
                    <Skeleton width="110px" height="15px" marginBottom="6px" />
                    <Skeleton width="70px" height="15px" />
                </DateAndTime>
                <ButtonWrapper>
                    <Skeleton width="90px" height="36px" borderRadius="8px" />
                    <Skeleton width="90px" height="36px" borderRadius="8px" />
                    <Skeleton width="90px" height="36px" borderRadius="8px" />
                </ButtonWrapper>
            </SecondRow>
        </SkeletonWrapper>
    );
};

export default TicketSkeleton;
