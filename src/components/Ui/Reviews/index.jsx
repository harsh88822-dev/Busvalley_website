import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { toast } from "react-toastify";
import { getReveiw } from "../../../redux/action/busAction.js";
import languageData from "../../../lib/lang.config.json";
import { isNetworkFetchError } from "../../../helpers/isNetworkFetchError.js";
import SingleReview from "../SingleReview/index.jsx";
import {
  Container,
  ReveiwRow,
  ViewMoreButton,
  ViewMoreButtonWrapper,
} from "./Reviews.styles.js";

const Reviews = ({ id, webSettingData }) => {
  const [reviews, setReviews] = useState(null);
  const [loading, setLoading] = useState(false);
  const dispatch = useDispatch();
  const lang = webSettingData?.language || "en";

  useEffect(() => {
    if (!id) {
      setReviews([]);
      return undefined;
    }

    let cancelled = false;

    const getReviewData = async () => {
      setLoading(true);
      try {
        const response = await fetch(
          `${process.env.REACT_APP_API_MODULE_DOMAIN}/ratings/getall/review/${id}`
        );
        const result = await response.json();
        if (cancelled) return;

        if (result?.status === "success") {
          const list = Array.isArray(result?.data)
            ? [...result.data].reverse()
            : [];
          setReviews(list);
          dispatch(getReveiw(list));
        } else {
          setReviews([]);
          if (result?.message) {
            toast.error(result.message);
          }
        }
      } catch (error) {
        if (!cancelled) {
          console.error("reviews", error);
          setReviews([]);
          // Avoid noisy toasts for transient Safari "Load failed" on expand/collapse.
          if (!isNetworkFetchError(error)) {
            toast.error(
              languageData?.reviews_load_error?.[lang] ||
                "Could not load reviews. Please try again."
            );
          }
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    getReviewData();
    return () => {
      cancelled = true;
    };
  }, [id, dispatch, lang]);

  if (loading) {
    return (
      <Container>
        <p style={{ margin: 0, color: "#64748b", fontSize: 14 }}>
          {languageData?.reviews_loading?.[lang] || "Loading reviews…"}
        </p>
      </Container>
    );
  }

  if (!reviews) return null;

  if (reviews.length === 0) {
    return (
      <Container>
        <p style={{ margin: 0, color: "#64748b", fontSize: 14 }}>
          {languageData?.reviews_empty?.[lang] || "No reviews yet for this trip."}
        </p>
      </Container>
    );
  }

  return (
    <Container>
      <ReveiwRow>
        {reviews.slice(0, 4).map((item, index) => (
          <SingleReview item={item} key={item?.id ?? `review-${index}`} />
        ))}
      </ReveiwRow>
      {reviews.length > 4 ? (
        <ViewMoreButtonWrapper>
          <ViewMoreButton
            to="/all-review"
            btnbgcolor={webSettingData?.buttoncolor}
            btnbghvcolor={webSettingData?.buttoncolorhover}
            btntextcolor={webSettingData?.buttontextcolor}
          >
            {languageData?.reviews_view_more?.[lang] || "View more"}
          </ViewMoreButton>
        </ViewMoreButtonWrapper>
      ) : null}
    </Container>
  );
};

export default Reviews;
