/**
 * Entry point for the bus booking React app.
 * Wraps the app with Redux Provider and React Router; initializes language from localStorage.
 */

import React from 'react';
import ReactDOM from 'react-dom';
import { Provider } from 'react-redux';
import { BrowserRouter as Router } from 'react-router-dom';
import App from './App';
import './bootstrap/global.styles.css';
import './index.css';
import './styles/rtl.global.css';
import './styles/site-calendar.css';
import { store } from './redux/store';
import reportWebVitals from './reportWebVitals';
import { webSetting } from './redux/action/busAction';
import { registerChunkLoadRecovery } from './utils/chunkLoadRecovery';
import { ensureFreshAppCache } from './helpers/appCache';
import { installApiFetch } from './bootstrap/installApiFetch';
import {
  installSeatHoldUnloadRelease,
  releaseAbandonedSeatHoldsOnBoot,
} from './helpers/seatHold';

ensureFreshAppCache();
installApiFetch();
installSeatHoldUnloadRelease();
releaseAbandonedSeatHoldsOnBoot();
registerChunkLoadRecovery();

// Sync Redux with saved language before first render
const lang = localStorage.getItem('lang') || 'en';
store.dispatch(webSetting({ language: lang }));

ReactDOM.render(
  <React.StrictMode>
    <Provider store={store}>
      <Router>
        <App />
      </Router>
    </Provider>
  </React.StrictMode>,
  document.getElementById('root')
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
