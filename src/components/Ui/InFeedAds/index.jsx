import React from 'react';
import { useSelector } from "react-redux";
import languageData from "../../../lib/lang.config.json";
import { resolveAssetUrl } from "../../../helpers/getOptimizedUrl";
import { AdGridWrapper, AdCard, AdImage, AdBadge } from './InFeedAds.styles';

const InFeedAds = ({ ads }) => {
    const { webSettingData } = useSelector((state) => state.busLists);
    const lang = webSettingData?.language || "en";
    if (!ads || ads.length === 0) return null;

    // We want to show exactly 4 ads (repeating if necessary as per user expectation for a full row)
    const displayAds = [...ads];
    while (displayAds.length < 4 && displayAds.length > 0) {
        displayAds.push(...ads);
    }
    const finalAds = displayAds.slice(0, 4);

    return (
        <AdGridWrapper>
            {finalAds.map((ad, index) => {
                const rawLink = String(ad?.link || "").trim();
                const href = rawLink
                    ? rawLink.startsWith("http")
                        ? rawLink
                        : `https://${rawLink}`
                    : "#";
                return (
                <AdCard
                    key={`${ad.id}-${index}`}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => {
                        if (href === "#") e.preventDefault();
                    }}
                >
                    <AdBadge>{languageData?.in_feed_ads_badge?.[lang] || "Ad"}</AdBadge>
                    <AdImage src={resolveAssetUrl(ad.image_path)} alt={`Advertisement ${ad.id}`} />
                </AdCard>
                );
            })}
        </AdGridWrapper>
    );
};

export default InFeedAds;
