import { StrictMode } from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import { HelmetProvider } from 'react-helmet-async';
import { AppProviders } from './providers/AbilityProvider.tsx';
import { store } from '@/store';
import { initRequeests } from '@/store/asyncMethods';
import App from './App.tsx';
import '@core/tessera/register-all';

// Подгрузка стилей
import 'react-grid-layout/css/styles.css';
import 'gridstack/dist/gridstack.min.css';
import '@radix-ui/themes/styles.css';
import './assets/GlobalStyles.css';
import './assets/Widgets.css';
import './assets/reset.css';

async function init() {
  if (localStorage.getItem('accessToken')) {
    await initRequeests();
  }

  ReactDOM.createRoot(document.getElementById('root')!).render(
    <HelmetProvider>
      <Provider store={store}>
        <AppProviders>
          <StrictMode>
            <App />
          </StrictMode>
        </AppProviders>
      </Provider>
    </HelmetProvider>
  );
}

init();
