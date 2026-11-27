import React from "react";
import styled from "styled-components";
import Skeleton from "../../../../bootstrap/Skeleton";
import {
    MobileView,
    MobileCard,
    CardMainContent,
    TopRow,
    TimeContainer,
    PriceContainer,
    SubRow,
    MidRow,
    OperatorContainer,
    RatingBoxContainer,
    TagsRow,
    ActionLinksRow,
    FooterRow
} from "./MobileBusName.styles.js";

const SkeletonWrapper = styled(MobileCard)`
  pointer-events: none;
  margin-bottom: 20px;
  &:hover {
    transform: none;
  }
`;

const MobileBusNameSkeleton = () => {
    return (
        <MobileView>
            <SkeletonWrapper>
                <CardMainContent>
                    {/* Top Row: Time and Price */}
                    <TopRow>
                        <TimeContainer>
                            <Skeleton width="100px" height="24px" />
                        </TimeContainer>
                        <PriceContainer>
                            <Skeleton width="70px" height="24px" />
                        </PriceContainer>
                    </TopRow>

                    {/* Sub Row: Duration and Seats */}
                    <SubRow>
                        <Skeleton width="80px" height="14px" />
                        <Skeleton width="60px" height="14px" />
                    </SubRow>

                    {/* Mid Row: Operator name and Rating */}
                    <MidRow>
                        <OperatorContainer>
                            <Skeleton width="120px" height="18px" marginBottom="4px" />
                            <Skeleton width="150px" height="14px" />
                        </OperatorContainer>
                        <RatingBoxContainer>
                            <Skeleton width="45px" height="22px" borderRadius="4px" marginBottom="4px" />
                            <Skeleton width="30px" height="12px" />
                        </RatingBoxContainer>
                    </MidRow>

                    {/* Tags Row */}
                    <TagsRow>
                        <Skeleton width="110px" height="20px" borderRadius="12px" />
                    </TagsRow>

                    {/* Actions Row */}
                    <ActionLinksRow>
                        <Skeleton width="50px" height="24px" />
                        <Skeleton width="50px" height="24px" />
                        <Skeleton width="50px" height="24px" />
                    </ActionLinksRow>
                </CardMainContent>

                {/* Footer and Book Button */}
                <FooterRow>
                    <Skeleton width="160px" height="16px" />
                    <Skeleton width="80px" height="32px" borderRadius="6px" />
                </FooterRow>
            </SkeletonWrapper>
        </MobileView>
    );
};

export default MobileBusNameSkeleton;
