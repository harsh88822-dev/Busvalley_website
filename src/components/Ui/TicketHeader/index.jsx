import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import languageData from "../../../lib/lang.config.json";
import editIcon from "../../../assets/images/photoEditIcon.png";
import profilePic from "../../../assets/profile.jpge.webp";
import Container from "../../../bootstrap/Container";
import { FirstLetterUppercase } from "../../../helpers";
import { resolveAssetUrl } from "../../../helpers/getOptimizedUrl";
import { BackgroundImg } from "../../../pages/Tickets/Tickets.styles";
import {
  EditIcon,
  EditIconWrapper,
  ImageInput,
  UserImg,
  UserImgWrraper,
  UserInformation,
  UserName,
  UserTag,
} from "./TicketHeader.style";

const TicketHeader = ({ token, fullName, userProfileInfo }) => {
  const [profilePhoto, setProfilePhoto] = useState("");
  const [imageBroken, setImageBroken] = useState(false);
  const { webSettingData } = useSelector((state) => state.busLists);
  const lang = webSettingData?.language || "en";

  const remoteProfileSrc = resolveAssetUrl(userProfileInfo?.image);

  useEffect(() => {
    setImageBroken(false);
  }, [userProfileInfo?.image]);

  const handleImgUpload = async (e) => {
    const image = e.target.files[0];

    if (!image?.name?.match(/\.(jpg|jpeg|png|gif)$/) && image !== undefined) {
      toast.error(
        languageData?.ticket_header_invalid_image_type?.[lang] ||
          "You can only upload .jpg, .jpeg, .png, .gif etc"
      );
      return;
    }
    if (Number(image?.size) > 1000000) {
      toast.error(
        languageData?.ticket_header_image_size_error?.[lang] ||
          "Image size must be less than 1000000 Byte"
      );
      return;
    }
    const bookingData = new FormData();
    bookingData.append("image", e.target.files[0]);

    try {
      const response = await fetch(
        `${process.env.REACT_APP_API_MODULE_DOMAIN}/passangers/picupload`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: bookingData,
        }
      );

      const result = await response.json();
      if (image) {
        setProfilePhoto(URL.createObjectURL(image));
        setImageBroken(false);
      }
    } catch (error) {
      console.log("Photo upload error", error);
    }
  };

  return (
    <div>
      <BackgroundImg>
        <Container>
          <UserInformation>
            <UserImgWrraper>
              {!remoteProfileSrc || imageBroken ? (
                !profilePhoto ? (
                  <UserImg src={profilePic} alt="" />
                ) : (
                  <UserImg
                    src={profilePhoto}
                    alt={languageData?.profile_photo_alt?.[lang] || "Profile"}
                  />
                )
              ) : profilePhoto ? (
                <UserImg
                  src={profilePhoto}
                  alt={languageData?.profile_photo_alt?.[lang] || "Profile"}
                />
              ) : (
                <UserImg
                  src={remoteProfileSrc}
                  alt={fullName || languageData?.profile_photo_alt?.[lang] || "Profile"}
                  onError={() => setImageBroken(true)}
                />
              )}

              <EditIconWrapper htmlFor="edit">
                <EditIcon
                  src={editIcon}
                  alt={languageData?.profile_edit_alt?.[lang] || "Edit profile photo"}
                />
                <ImageInput
                  type="file"
                  id="edit"
                  onChange={(e) => handleImgUpload(e)}
                />
              </EditIconWrapper>
            </UserImgWrraper>
            <div>
              <UserName>{FirstLetterUppercase(fullName)}</UserName>
              {/* <UserTag>
                  {userProfileInfo?.tag
                    ? userProfileInfo?.tag
                    : `We are open 24/7`}
                </UserTag> */}
            </div>
          </UserInformation>
        </Container>
      </BackgroundImg>
    </div>
  );
};

export default TicketHeader;
