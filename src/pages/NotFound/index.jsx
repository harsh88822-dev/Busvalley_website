import { useSelector } from "react-redux";
import Layout from "../../bootstrap/Layout";
import languageData from "../../lib/lang.config.json";
import { NotFoundPageTitle } from "./NotFound.styles";

const NotFound = () => {
  const { webSettingData } = useSelector((state) => state.busLists);
  return (
    <Layout title={languageData?.seo_notfound_title?.[webSettingData?.language] || "404 Not Found - BusValley"}>
      <div>
        <NotFoundPageTitle>
          {languageData?.not_found_page_title?.[webSettingData?.language || "en"] || "Not Found"}
        </NotFoundPageTitle>
      </div>
    </Layout>
  );
};

export default NotFound;
