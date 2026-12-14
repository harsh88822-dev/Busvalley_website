import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useHistory, useLocation } from "react-router-dom";
import { ticketTracking } from "../../redux/action/busAction";
import "react-accessible-accordion/dist/fancy-example.css";
import ReactPaginate from "react-paginate";
import Container from "../../bootstrap/Container";
import Layout from "../../bootstrap/Layout";
import ChangePassword from "../../components/Ui/ChangePassword";
import DeleteAccount from "../../components/Ui/DeleteAccount";
import Laggues from "../../components/Ui/Laggues";
import SingleTicket from "../../components/Ui/SingleTicket";
import TicketSkeleton from "../../components/Ui/SingleTicket/TicketSkeleton";
import TicketHeader from "../../components/Ui/TicketHeader";
import TicketSidebar from "../../components/Ui/TicketSidebar";
import UserProfile from "../../components/Ui/UserProfile";
import WalletPanel from "../../components/Ui/Wallet";
import NotificationsPanel from "../../components/Ui/Notifications";
import ReferralPanel from "../../components/Ui/ReferralPanel";
import languageData from "../../lib/lang.config.json";
import { getLangLabel } from "../../helpers/langLabel";
import { fetchPassengerTickets } from "../../services/passengerTicketsApi";
import { getTicketDisplayJourneyDate } from "../../helpers";
import { fetchPassengerInfo } from "../../helpers/safeAuthFetch";
import { fetchLocationsCatalog } from "../../helpers/placesApi.js";
import { logoutUser, notifyAuthChanged } from "../../services/pushNotifications";
import {
  Accordions,
  PageBody,
  PaginationWrapper,
  TicketList,
  TabsWrapper,
  TabButton,
} from "./Tickets.styles";
const Tickets = () => {
  const { webSettingData } = useSelector((state) => state.busLists);
  const history = useHistory();
  const location = useLocation();
  const [userProfileInfo, setUserProfileInfo] = useState(() => {
    try {
      const stored = localStorage.getItem("userProfileInfo");
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem("token") || "");
  const [fullName, setFullName] = useState("");
  const [passengerTicket, setPassengerTicket] = useState([]);
  const [profile, setProfile] = useState(false);
  const [ticket, setTicket] = useState(true);
  const [laggues, setLaggues] = useState(false);
  const [changePassword, setChangePassword] = useState(false);
  const [deleteAccount, setDeleteAccount] = useState(false);
  const [wallet, setWallet] = useState(false);
  const [walletInitialView, setWalletInitialView] = useState("home");
  const [notifications, setNotifications] = useState(false);
  const [referral, setReferral] = useState(false);
  const [advertisment, setAdvertisment] = useState(null);
  const [pageNumber, setPageNumber] = useState(0);
  const [reload, setReload] = useState(false);
  const [loading, setLoading] = useState(true);
  const [boardingAndDroppingPoint, setBoardingAndDroppingPoint] = useState([]);
  const [activeTab, setActiveTab] = useState("upcoming");

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get("panel") === "notifications") {
      setProfile(false);
      setTicket(false);
      setLaggues(false);
      setChangePassword(false);
      setDeleteAccount(false);
      setWallet(false);
      setReferral(false);
      setNotifications(true);
      return;
    }
    if (params.get("panel") === "referral") {
      setProfile(false);
      setTicket(false);
      setLaggues(false);
      setChangePassword(false);
      setDeleteAccount(false);
      setWallet(false);
      setNotifications(false);
      setReferral(true);
      return;
    }
    if (params.get("panel") !== "wallet") return;
    setReferral(false);
    setProfile(false);
    setTicket(false);
    setLaggues(false);
    setChangePassword(false);
    setDeleteAccount(false);
    setNotifications(false);
    setWallet(true);
    setWalletInitialView(params.get("view") === "topup" ? "topup" : "home");
  }, [location.search]);

  // Helper function to safely parse dates like "16/11/2023", "16-11-2023" or "2023-11-16"
  const parseJourneyDate = (dateStr) => {
    if (!dateStr) return 0;
    // Check if format is DD/MM/YYYY (with slashes)
    if (dateStr.includes('/') && dateStr.split('/')[0].length === 2) {
      const parts = dateStr.split('/');
      return new Date(`${parts[2]}-${parts[1]}-${parts[0]}T00:00:00`).getTime();
    }
    // Check if format is DD-MM-YYYY (with dashes)
    if (dateStr.includes('-') && dateStr.split('-')[0].length === 2) {
      const parts = dateStr.split('-');
      return new Date(`${parts[2]}-${parts[1]}-${parts[0]}T00:00:00`).getTime();
    }
    // Fallback to standard parsing
    return new Date(dateStr).setHours(0, 0, 0, 0);
  };

  const todayTimestamp = new Date().setHours(0, 0, 0, 0);

  const isTicketCancelled = (t) => {
    const cancelled =
      t?.cancel_status !== undefined &&
      t?.cancel_status !== null &&
      t?.cancel_status !== "" &&
      String(t.cancel_status) !== "0";
    const refunded =
      t?.refund !== undefined &&
      t?.refund !== null &&
      t?.refund !== "" &&
      String(t.refund) !== "0";
    return cancelled || refunded;
  };

  const parseBookedAt = (ticket) => {
    const raw =
      ticket?.created_at ||
      ticket?.booking_date ||
      ticket?.bookingdate ||
      ticket?.booked_at ||
      "";
    if (!raw) return 0;
    const time = Date.parse(String(raw).trim().replace(" ", "T"));
    return Number.isNaN(time) ? 0 : time;
  };

  // departure_at_iso carries the Cairo offset, so the visitor's timezone does not matter.
  // Null when the API sent no departure info; the tabs then fall back to the journey day.
  const hasDeparted = (ticket) => {
    const departure = Date.parse(ticket?.departure_at_iso || "");
    if (!Number.isNaN(departure)) return departure <= Date.now();
    if (typeof ticket?.is_departed === "boolean") return ticket.is_departed;
    return null;
  };

  // A ticket moves to Past when its trip departs. Order inside each tab is booking time.
  const filteredTickets = passengerTicket
    .filter((t) => {
      const cancelled = isTicketCancelled(t);
      if (activeTab === "cancelled") {
        return cancelled;
      }
      if (cancelled) return false;
      const departed = hasDeparted(t);
      if (departed !== null) {
        return activeTab === "upcoming" ? !departed : departed;
      }
      const journeyTimestamp = parseJourneyDate(
        getTicketDisplayJourneyDate(t) || t.journeydata
      );
      if (activeTab === "upcoming") {
        return journeyTimestamp >= todayTimestamp;
      }
      return journeyTimestamp < todayTimestamp;
    })
    .sort((a, b) => {
      const bookedDiff = parseBookedAt(b) - parseBookedAt(a);
      if (bookedDiff !== 0) return bookedDiff;
      return (Number(b?.id) || 0) - (Number(a?.id) || 0);
    });

  const ticketsPerPage = 6;
  const pageVisited = pageNumber * ticketsPerPage;
  const displayTickets = filteredTickets.slice(
    pageVisited,
    pageVisited + ticketsPerPage
  );

  const pageCount = Math.ceil(filteredTickets.length / ticketsPerPage);
  const changePage = ({ selected }) => {
    setPageNumber(selected);
  };

  const handleLogoutConfirm = () => {
    logoutUser().finally(() => history.push("/"));
  };

  // Reset page when switching tabs
  const handleTabChange = (tabName) => {
    setActiveTab(tabName);
    setPageNumber(0);
  };

  useEffect(() => {
    fetch(`${process.env.REACT_APP_API_MODULE_DOMAIN}/adds`)
      .then((res) => res.json())
      .then((result) => setAdvertisment(result?.data))
      .catch((error) => {
        console.error("Error loading ads:", error);
        setAdvertisment([]);
      });

    // Fetch locations once for all tickets (localized by UI language)
    fetchLocationsCatalog(webSettingData?.language || "en")
      .then((rows) => {
        if (rows?.length) {
          setBoardingAndDroppingPoint(rows);
        }
      })
      .catch((error) => {
        console.log("Error loading locations:", error);
      });
  }, [webSettingData?.language]);

  // Deep-link from checkout recharge CTA → Wallet / Top up
  useEffect(() => {
    if (!location?.state?.openWallet) return;
    setProfile(false);
    setTicket(false);
    setLaggues(false);
    setChangePassword(false);
    setDeleteAccount(false);
    setWallet(true);
    setWalletInitialView(location.state.openWalletTopup ? "topup" : "home");
    history.replace({ pathname: location.pathname, state: {} });
  }, [location, history]);

  const profileAdvertisement = advertisment?.find(
    (item) => item?.pagename === "customer"
  );

  useEffect(() => {
    setFullName(
      `${userProfileInfo?.first_name || ""} ${userProfileInfo?.last_name || ""}`.trim()
    );
    setToken(localStorage.getItem("token"));
  }, [token, userProfileInfo]);

  useEffect(() => {
    if (!token) return undefined;

    let cancelled = false;
    const timer = setTimeout(async () => {
      getPassengerTikects();
      const profile = await fetchPassengerInfo(token);
      if (cancelled || !profile) return;
      setUserProfileInfo(profile);
      localStorage.setItem("userProfileInfo", JSON.stringify(profile));
      notifyAuthChanged();
    }, 500);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [token, reload]);

  async function getPassengerTikects() {
    setLoading(true);
    try {
      if (token) {
        const { body: result } = await fetchPassengerTickets(token, {
          includeCancellationPreview: true,
        });

        if (result?.status === "success" && Array.isArray(result?.data)) {
          setPassengerTicket(result.data);
        }
      }
    } catch (error) {
      console.log("Passenger ticket error", error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Layout
      title={languageData?.seo_tickets_title?.[webSettingData?.language] || "My Bookings - BusValley"}
      description={languageData?.seo_tickets_description?.[webSettingData?.language] || "View and manage your booked bus tickets, track your journeys, and access your travel history at BusValley."}
      keywords="my bookings, bus tickets, travel history, BusValley tickets"
      userProfileInfo={userProfileInfo}
    >
      {token && (
        <>
          {userProfileInfo ? (
            <TicketHeader
              token={token}
              fullName={fullName}
              userProfileInfo={userProfileInfo}
            />
          ) : (
            <div style={{ display: "flex", justifyContent: "center", padding: "24px 0" }}>
              <TicketSkeleton />
            </div>
          )}
          <Container>
            <PageBody>
              <TicketSidebar
                setTicket={setTicket}
                setProfile={setProfile}
                setChangePassword={setChangePassword}
                setLaggues={setLaggues}
                setDeleteAccount={setDeleteAccount}
                setWallet={(open) => {
                  setWallet(!!open);
                  if (open) setWalletInitialView("home");
                }}
                notifications={notifications}
                setNotifications={setNotifications}
                referral={referral}
                setReferral={setReferral}
                ticket={ticket}
                laggues={laggues}
                changePassword={changePassword}
                profile={profile}
                deleteAccount={deleteAccount}
                wallet={wallet}
                profileAdvertisement={profileAdvertisement}
                onLogoutConfirm={handleLogoutConfirm}
                userProfileInfo={userProfileInfo}
              />

              <div>
                {profile && userProfileInfo && <UserProfile token={token} />}
                {wallet && token && (
                  <WalletPanel
                    token={token}
                    initialView={walletInitialView}
                    customerName={fullName}
                  />
                )}
                {notifications && token && (
                  <NotificationsPanel token={token} userProfileInfo={userProfileInfo} />
                )}
                {referral && token && <ReferralPanel token={token} />}
                {laggues && <Laggues />}
                {changePassword && userProfileInfo?.has_password !== false && (
                  <ChangePassword token={token} />
                )}
                {deleteAccount && <DeleteAccount token={token} userProfileInfo={userProfileInfo} />}

                {ticket && token && userProfileInfo && (
                  <>
                    <TicketList>
                      {loading ? (
                        <>
                          {[1, 2, 3, 4].map((i) => (
                            <TicketSkeleton key={i} />
                          ))}
                        </>
                      ) : (
                        <>
                          <TabsWrapper>
                            <TabButton
                              active={activeTab === "upcoming"}
                              btnAndBorderColor={webSettingData?.buttoncolor}
                              onClick={() => handleTabChange("upcoming")}
                            >
                              {languageData?.tickets_page_upcoming_tab?.[webSettingData?.language || "en"] || "Upcoming"}
                            </TabButton>
                            <TabButton
                              active={activeTab === "past"}
                              btnAndBorderColor={webSettingData?.buttoncolor}
                              onClick={() => handleTabChange("past")}
                            >
                              {languageData?.tickets_page_past_tab?.[webSettingData?.language || "en"] || "Past"}
                            </TabButton>
                            <TabButton
                              active={activeTab === "cancelled"}
                              btnAndBorderColor={webSettingData?.buttoncolor}
                              onClick={() => handleTabChange("cancelled")}
                            >
                              {languageData?.tickets_page_cancelled_tab?.[webSettingData?.language || "en"] || "Cancelled"}
                            </TabButton>
                          </TabsWrapper>

                              {displayTickets.length > 0 ? (
                            <>
                              <Accordions allowZeroExpanded>
                                {displayTickets.map((item) => (
                                  <SingleTicket
                                    item={item}
                                    key={item?.id}
                                    userProfileInfo={userProfileInfo}
                                    setReload={setReload}
                                    boardingAndDroppingPoint={boardingAndDroppingPoint}
                                    isPastTicket={activeTab === "past"}
                                  />
                                ))}
                              </Accordions>
                              {pageCount > 1 && (
                                <PaginationWrapper
                                  btnAndBorderColor={webSettingData?.buttoncolor}
                                  btnColor={webSettingData?.buttontextcolor}
                                >
                                  <ReactPaginate
                                    previousLabel={getLangLabel(
                                      languageData?.pagination_previous,
                                      webSettingData?.language,
                                      "Previous"
                                    )}
                                    nextLabel={getLangLabel(
                                      languageData?.pagination_next,
                                      webSettingData?.language,
                                      "Next"
                                    )}
                                    pageCount={pageCount}
                                    forcePage={pageNumber}
                                    onPageChange={changePage}
                                    pageRangeDisplayed={2}
                                    marginPagesDisplayed={1}
                                    containerClassName={"paginationBttn"}
                                    previousLinkClassName={"previousBttn"}
                                    nextLinkClassName={"nextBttn"}
                                    disabledClassName={"paginationDisabled"}
                                    activeClassName="active"
                                  />
                                </PaginationWrapper>
                              )}
                            </>
                          ) : (
                            <div style={{ textAlign: 'center', padding: '40px 0', color: '#6b7280' }}>
                              {activeTab === "cancelled"
                                ? (languageData?.no_cancelled_tickets?.[webSettingData?.language || "en"] ||
                                    languageData?.no_tickets_found?.[webSettingData?.language || "en"] ||
                                    "No cancelled tickets.")
                                : (languageData?.no_tickets_found?.[webSettingData?.language || "en"] || "No tickets found for this category.")}
                            </div>
                          )}
                        </>
                      )}
                    </TicketList>
                  </>
                )}
              </div>
            </PageBody>
          </Container>
        </>
      )}
    </Layout>
  );
};

export default Tickets;
