import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import Container from "../../bootstrap/Container";
import Layout from "../../bootstrap/Layout";
import languageData from "../../lib/lang.config.json";
import { 
  DeleteAccountWrapper, 
  MessageCard, 
  IconWrapper, 
  MessageTitle, 
  MessageText, 
  ContactInfo, 
  EmailLink, 
  WarningText 
} from "./DeleteAccount.styles";

const DeleteAccount = () => {
  const { webSettingData } = useSelector((state) => state.busLists);
  const lang = webSettingData?.language || "en";
  const [userProfileInfo, setUserProfileInfo] = useState(null);

  useEffect(() => {
    setUserProfileInfo(JSON.parse(localStorage.getItem("userProfileInfo")));
  }, []);

  return (
    <Layout title={languageData?.delete_account_title?.[lang] || "Delete Account"} userProfileInfo={userProfileInfo}>
      <DeleteAccountWrapper>
        <Container>
          <MessageCard>
            <IconWrapper>
              <svg 
                fill="currentColor" 
                viewBox="0 0 24 24" 
                xmlns="http://www.w3.org/2000/svg"
              >
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/>
              </svg>
            </IconWrapper>
            
            <MessageTitle>{languageData?.delete_account_page_request_title?.[lang] || "Account Deletion Request"}</MessageTitle>
        
       
            
            <ContactInfo>
              <MessageText style={{ marginBottom: '10px', fontWeight: '500' }}>
              {(languageData?.delete_account_page_contact_admin_text?.[lang] || "If you want to delete your account, please contact our admin")} <EmailLink href="mailto:support@busvalley.com">
                support@busvalley.com
              </EmailLink>.
              </MessageText>
              
            </ContactInfo>
            
            <WarningText>
              {languageData?.delete_account_page_warning_text?.[lang] || "Please note: Account deletion is permanent and cannot be undone."}
            </WarningText>
          </MessageCard>
        </Container>
      </DeleteAccountWrapper>
    </Layout>
  );
};

export default DeleteAccount;
