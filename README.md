# Bus Booking Frontend

This project was bootstrapped with [Create React App](https://github.com/facebook/create-react-app). It is the **Busvalley passenger website** — bus ticket booking with multi-language support (including RTL), theme from API, wallet checkout, and responsive layout.

**API:** This app consumes **BusValley API V1 only** (`/modules/api/v1`). There is no V2 client in this repo.

---

## Environment variables

Copy `.env.example` to `.env` and set:

| Variable | Purpose |
|----------|---------|
| `REACT_APP_API_MODULE_DOMAIN` | V1 module root — **LIVE:** `https://app.busvalley.com/modules/api/v1` · **DEV:** `https://laravel.sobeek.com/index.php/modules/api/v1` |
| `REACT_APP_API_DOMAIN` | V1 frontend/CMS root (`…/frontend` on the same host as module) |
| `REACT_APP_CACHE_VERSION` | Bump to clear stale localStorage after deploy |
| `REACT_APP_WALLET_PAY_METHOD_ID` | Pay method id for wallet (from `/paymethods`) |
| Geidea vars | Publishable keys only — never commit secrets |

In `.env`, keep **one** LIVE or DEV pair uncommented. Comment the other pair to switch. Restart `npm start` or rebuild after changing.

> **Note:** A greenfield spec may reference `VITE_API_BASE_URL`. In this CRA app the equivalent is `REACT_APP_API_MODULE_DOMAIN`.

### CORS

The production Laravel backend must whitelist this site's origin in `BUSVALLEY_API_CORS_ORIGINS`. If API calls fail with CORS errors in the browser, add your dev origin (e.g. `http://localhost:3002`) and production domain on the server.

### Local dev

```bash
npm install
npm start
```

Dev server runs on port **3002** (see `package.json`). No proxy is required when the backend allows your origin via CORS.

---

## Codebase overview (for client / developers)

- **`src/App.js`** – Main app: routes, API config (website settings, language, contact), offline handling, RTL and font from API, session timeout.
- **`src/index.js`** – Entry point: Redux Provider, Router, `installApiFetch()` (no-store cache + global 401 logout).
- **`src/config/api.js`** – V1 base URL helpers and public auth path list.
- **`src/bootstrap/installApiFetch.js`** – Patches `fetch` for BusValley API domains: cache-bust GETs, `401` → clear JWT + redirect `/login`.
- **`src/pages/`** – Page components: `Home`, `Login`, `Signup`, `Booking`, `Checkout`, `Payment`, `Tickets`, `TicketTraking`, `ContactUs`, `About`, `Faq`, `Privacy`, `Terms`, `Cookies`, `AllBlog`, `SingleBlog`, `AllWork`, `SingleWork`, etc.
- **`src/components/Ui/`** – Reusable UI: Header, Footer, Hero, SearchForm, Card, BusSeatMap, SideBar, PaymentGateway, Wallet, etc.
- **`src/redux/`** – State: `action/busAction.js` (actions), `reducers/busReducer.js` (store slice for buses, settings, language).
- **`src/lib/lang.config.json`** – UI copy (en, fr, afr, ar). API `/localize/strings/{lang}` can be merged via `src/helpers/langLabel.js` when wired.
- **`src/helpers.js`** – Shared helpers: date formatting (DD/MM/YYYY), location names, search/trip helpers.
- **`src/bootstrap/`** – Base components: Layout, Container, Button, TextField, Spinner, Skeleton.
- **`src/utils/rtlUtils.js`** – RTL (right-to-left) support; `src/styles/rtl.global.css` for RTL styles.

### Key flows (V1 endpoints)

| Flow | Endpoints |
|------|-----------|
| Search | `POST /triplist`, filters |
| Seat hold | `POST /tickets/checkseats` |
| Booking | `POST /tickets/booking`, `GET /coupons/validation/…` |
| Payment | `GET /paymethods`, `POST /tickets/payment-process`, wallet `POST /wallet/pay` |
| Account | `POST /passangers/login`, `GET /passangers/info`, `GET /passangers/tickets` |
| Wallet | `GET /wallet/balance`, `GET /wallet/statement`, `POST /wallet/topup/init` |
| Change ticket | `GET /passangers/tickets/edit-options`, `GET /passangers/tickets/edit-trips`, `POST /passangers/tickets/edit-preview`, `POST /passangers/tickets/edit`, `POST /passangers/tickets/edit-pay/init`, `GET /passangers/tickets/edit-pay/status`, `POST /passangers/tickets/edit-pay/cancel` |
| CMS | `REACT_APP_API_DOMAIN` → `/app`, blogs, pages |

### Change my ticket

Logged-in passengers open **Change ticket** on an upcoming ticket at `/tickets`. The site loads edit options first. If the ticket is not editable, the server `reason` is shown and the flow stops (this is expected until BusValley and the bus company each save a ticket-change policy).

Route: `/account/tickets/:bookingId/change` (protected).

1. Rules — field locks, remaining edits, change fee, wallet refund note.
2. Date and trip — same company and route only. `is_current` is the same trip number, even on another date.
3. Stands and seats — bus drawing from `GET /tickets/seatnew/{subtrip}/{date}?pickstand=`. Availability comes only from edit-trips `unavailable_seats` (the passenger's own seats are not treated as booked). Fallback drawing uses `seat_map`.
4. Note.
5. Review and pay — wallet confirm, or Geidea card. The card reference is stored in `sessionStorage` so a redirect back to the site can resume polling.

Refunds always go to the wallet. A note-only edit has no fee. `402` offers top-up or card. `409` reloads the quote. `422` shows the server message.

The site origin must be listed in the backend `BUSVALLEY_API_CORS_ORIGINS`.

Auth: JWT stored in `localStorage` (`token`). Protected routes use `PrivateRoute`. Never put API secret keys in the frontend bundle — only publishable payment keys from `/paymethods/*`.

---

## Available Scripts

In the project directory, you can run:

### `npm start`

Runs the app in the development mode.\
Open [http://localhost:3002](http://localhost:3002) to view it in the browser.

The page will reload if you make edits.\
You will also see any lint errors in the console.

### `npm test`

Launches the test runner in the interactive watch mode.\
See the section about [running tests](https://facebook.github.io/create-react-app/docs/running-tests) for more information.

### `npm run build`

Builds the app for production to the `build` folder.\
It correctly bundles React in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.\
Your app is ready to be deployed!

See the section about [deployment](https://facebook.github.io/create-react-app/docs/deployment) for more information.

### `npm run eject`

**Note: this is a one-way operation. Once you `eject`, you can’t go back!**

If you aren’t satisfied with the build tool and configuration choices, you can `eject` at any time. This command will remove the single build dependency from your project.

Instead, it will copy all the configuration files and the transitive dependencies (webpack, Babel, ESLint, etc) right into your project so you have full control over them. All of the commands except `eject` will still work, but they will point to the copied scripts so you can tweak them. At this point you’re on your own.

You don’t have to ever use `eject`. The curated feature set is suitable for small and middle deployments, and you shouldn’t feel obligated to use this feature. However we understand that this tool wouldn’t be useful if you couldn’t customize it when you are ready for it.

## Learn More

You can learn more in the [Create React App documentation](https://facebook.github.io/create-react-app/docs/getting-started).

To learn React, check out the [React documentation](https://reactjs.org/).

### Code Splitting

This section has moved here: [https://facebook.github.io/create-react-app/docs/code-splitting](https://facebook.github.io/create-react-app/docs/code-splitting)

### Analyzing the Bundle Size

This section has moved here: [https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size](https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size)

### Making a Progressive Web App

This section has moved here: [https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app](https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app)

### Advanced Configuration

This section has moved here: [https://facebook.github.io/create-react-app/docs/advanced-configuration](https://facebook.github.io/create-react-app/docs/advanced-configuration)

### Deployment

This section has moved here: [https://facebook.github.io/create-react-app/docs/deployment](https://facebook.github.io/create-react-app/docs/deployment)

### `npm run build` fails to minify

This section has moved here: [https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify](https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify)
