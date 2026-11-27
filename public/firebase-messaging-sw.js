/* global firebase, importScripts */
/**
 * Background web push worker.
 * CRA does not inject env into /public, so the page registers this script with
 * the Firebase web config as query params.
 */
importScripts("https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js");

const params = new URL(self.location.href).searchParams;
const config = {
  apiKey: params.get("apiKey") || "",
  authDomain: params.get("authDomain") || "",
  projectId: params.get("projectId") || "",
  messagingSenderId: params.get("messagingSenderId") || "",
  appId: params.get("appId") || "",
};

const notificationUrl = (payload) =>
  (payload && payload.data && payload.data.url) ||
  (payload && payload.fcmOptions && payload.fcmOptions.link) ||
  "/";

if (config.apiKey && config.projectId && config.messagingSenderId && config.appId) {
  if (!firebase.apps.length) {
    firebase.initializeApp(config);
  }
  const messaging = firebase.messaging();

  messaging.onBackgroundMessage((payload) => {
    let title =
      (payload.notification && payload.notification.title) ||
      (payload.data && payload.data.title) ||
      "";
    let body =
      (payload.notification && payload.notification.body) ||
      (payload.data && payload.data.body) ||
      "";
    if (!title || /^busvalley$/i.test(String(title).trim())) {
      title = body || "Notification";
      body = "";
    }
    const url = notificationUrl(payload);
    self.registration.showNotification(title, {
      body,
      icon: "/favicon.ico",
      data: { url },
      tag: (payload && payload.messageId) || url,
    });
  });
}

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const raw = (event.notification && event.notification.data && event.notification.data.url) || "/";
  const destination = new URL(raw, self.location.origin).href;

  event.waitUntil(
    self.clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then(async (windowClients) => {
        for (let i = 0; i < windowClients.length; i += 1) {
          const client = windowClients[i];
          let sameOrigin = false;
          try {
            sameOrigin = new URL(client.url).origin === self.location.origin;
          } catch (error) {
            sameOrigin = false;
          }
          if (!sameOrigin) continue;
          if (typeof client.navigate === "function") {
            try {
              await client.navigate(destination);
            } catch (error) {
              /* focus the open tab even if navigate is blocked */
            }
          }
          if (typeof client.focus === "function") {
            return client.focus();
          }
        }
        if (self.clients.openWindow) {
          return self.clients.openWindow(destination);
        }
        return undefined;
      })
  );
});
