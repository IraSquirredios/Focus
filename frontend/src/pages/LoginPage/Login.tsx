import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import Cookies from 'js-cookie';
import { initRequeests } from '@/store/asyncMethods';
import { setToken } from '@/store/slices/government.store';
import { userActions } from '@/store/slices/user.store';
import { Loader, PasswordInput } from '@/components';
import { apiService } from '@/services';
import { fetchAccountSettings, fetchOrganizationsById, fetchPublicSettings } from '@/requests';
import { decodeJWT, getDataFromLocalStorage, getDomainFromAddress } from '@/utils';
import { useAppDispatch } from '@/hooks';
import { TypeModule, LoginInfo, ISidebarSettings, IBaseSettings } from '@/types';
import styles from './Login.module.css';

const Login = () => {
  const [login, setLogin] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [newPass, setNewPass] = useState<string>('');
  const [newPassRep, setNewPassRep] = useState<string>('');
  const [error, setError] = useState<boolean>(false);
  const [mode, setMode] = useState<string>('login');
  const [tabTitle, setTabTitle] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [passFocus, setPassFocus] = useState<boolean>(false);
  const [logoUrl, setLogoUrl] = useState<string>('');
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { project_id: projectIdParam } = useParams<{ project_id?: string }>();

  function get_parent_domain() {
    let host = window.location.host;
    let splitted_host = host.split('.');
    if (splitted_host.length == 2) return '.' + host;
    splitted_host[0] = '';
    return splitted_host.join('.');
  }

  useEffect(() => {
    const path = location.pathname.replace(/\/+$/, '');

    if (projectIdParam && /^\/login\/[^/]+$/.test(path)) {
      const idFromParam = decodeURIComponent(projectIdParam);
      try {
        if (localStorage.getItem('projectId') !== idFromParam) {
          localStorage.setItem('projectId', idFromParam);
        }
      } catch (e) {
        console.warn('[Login] Не удалось сохранить projectId из URL:', e);
      }
      return;
    }

    if (path === '/login') {
      try {
        if (localStorage.getItem('projectId')) {
          localStorage.removeItem('projectId');
        }
      } catch (e) {
        console.warn('[Login] Не удалось удалить projectId:', e);
      }
    }
  }, [projectIdParam, location.pathname]);

  useEffect(() => {
    if (localStorage.getItem('accessToken')) navigate('/');
    if (window.location.pathname.includes('password/change')) setMode('password/change');
  }, [navigate]);

  useEffect(() => {
    setLoading(true);
    const domainParam = getDomainFromAddress();

    const loadSettings = async () => {
      if (!domainParam) return;

      try {
        const settings = await fetchPublicSettings(domainParam);
        const logo = settings?.data?.[0]?.settings?.logo?.value;
        const title: string = settings?.data?.[0]?.settings?.title?.value;
        setLogoUrl(logo);
        setTabTitle(title);
      } catch (err) {
        console.warn('[Login] Не удалось загрузить публичные настройки:', err);
        setLogoUrl('/imgs/sidebar/logo.svg');
      } finally {
        setLoading(false);
      }
    };

    loadSettings();
  }, []);

  useEffect(() => {
    setError(false);
  }, [login, password]);

  const init = async () => {
    if (localStorage.getItem('accessToken')) await initRequeests();
  };

  const handleLogin = async () => {
    if (!login || !password) return;
    setLoading(true);
    setError(false);

    await apiService
      .request({
        name: 'postLoginInfo',
        payload: { username: login, password }
      })
      .then(async (resp: any) => {
        const data: LoginInfo = resp.data.data[0];
        const accountId =
          data.user_data?.company_id || data.user_data?.project_id || data.organization_data?.account_id || '';

        localStorage.setItem('accessToken', data.auth_data.access_token);
        localStorage.setItem('companyId', accountId);
        localStorage.setItem('userId', data.user_data.user_id);

        const profile = {
          profile_id: data.profile_data.profile_id || '',
          login: data.user_data.login,
          first_name: data.profile_data.first_name || '',
          last_name: data.profile_data.last_name || '',
          avatar: data.profile_data.photo_small || data.profile_data.photo_main || '/imgs/sidebar/avatar.png'
        };

        localStorage.setItem('profile', JSON.stringify(profile));

        const decoded = decodeJWT(data.auth_data.access_token);

        dispatch(userActions.setUserId(decoded.sub.user_id));
        dispatch(userActions.setUserGroups(decoded.sub.groups));
        localStorage.setItem('accountId', decoded.sub.account_id);
        localStorage.setItem('groups', String(decoded.sub.groups));

        if (decoded.sub.organizations && decoded.sub.organizations.length) {
          const orgsIds = decoded.sub.organizations.join(',');
          const orgs = await fetchOrganizationsById(orgsIds);
          localStorage.setItem('organizations', JSON.stringify(orgs));
        }

        const domain = get_parent_domain();

        Cookies.set('_token', `${data.auth_data.access_token}`, { expires: 0.5, domain: `${domain}` });
        Cookies.set('_companyId', `${accountId}`, { expires: 0.5, domain: `${domain}` });
        Cookies.set('_userId', `${data.user_data.user_id}`, { expires: 0.5, domain: `${domain}` });
        Cookies.set('_profileId', `${data.profile_data.profile_id || ''}`, { expires: 0.5, domain: `${domain}` });
        Cookies.set('_userLogin', `${data.user_data.login}`, { expires: 0.5, domain: `${domain}` });
        Cookies.set('_userFirstName', `${data.profile_data.first_name || ''}`, { expires: 0.5, domain: `${domain}` });
        Cookies.set('_userLastName', `${data.profile_data.last_name || ''}`, { expires: 0.5, domain: `${domain}` });

        /** загрузка основной конфигурации */
        try {
          const baseSettingsResponse = await fetchAccountSettings(accountId, 'base');
          const settings: IBaseSettings = baseSettingsResponse.data[0].settings;
          if (settings) {
            localStorage.setItem('baseSettings', JSON.stringify(settings));
          }
        } catch (err) {
          console.warn('[Login] Не удалось загрузить base для аккаунта:', err);
        }

        /** загрузка конфигурации модулей */
        try {
          const modulesSettingsResponse = await fetchAccountSettings(accountId, 'modules');
          const settings: TypeModule[] = modulesSettingsResponse.data[0].settings;
          if (settings) {
            localStorage.setItem('modulesSettings', JSON.stringify(settings));
          }
        } catch (err) {
          console.warn('[Login] Не удалось загрузить modules для аккаунта:', err);
        }

        /** загрузка конфигурации бокового меню */
        try {
          const sidebarSettingsResponse = await fetchAccountSettings(accountId, 'sidebar');
          const settings: ISidebarSettings = sidebarSettingsResponse.data[0].settings;
          if (settings) {
            localStorage.setItem('sidebarSettings', JSON.stringify(settings));
          }
        } catch (err) {
          console.warn('[Login] Не удалось загрузить sidebar для аккаунта:', err);
        }

        /** загрузка конфигурации навигационного меню */
        try {
          const navSettingsResponse = await fetchAccountSettings(accountId, 'tabbar');
          const settings = navSettingsResponse.data[0].settings;
          if (settings) {
            localStorage.setItem('navSettings', JSON.stringify(settings));
          }
        } catch (err) {
          console.warn('[Login] Не удалось загрузить navigation для аккаунта:', err);
        }

        dispatch(setToken(data.auth_data.access_token));

        setLoading(false);
        init();

        /** настройка переадресации пользователя */
        const pathConfig = getDataFromLocalStorage('baseSettings')?.base_url?.value;

        if (pathConfig) {
          navigate(pathConfig);
        } else {
          navigate('/');
        }
      })
      .catch((err: any) => {
        console.log('Login error: ', err);
        setLoading(false);
        setError(true);
      });

    setPassFocus(false);
  };

  return (
    <section className={styles.container}>
      <Helmet>
        <title>{tabTitle}</title>
      </Helmet>
      <main className={styles.main}>
        <div className={styles.logo_wrapper}>
          {logoUrl && (
            <img
              src={logoUrl}
              alt="Лого"
              className={styles.logo}
            />
          )}
        </div>
        <h1
          className={styles.heading}
          style={mode !== 'login' ? { marginBottom: 0 } : {}}
        >
          {mode === 'login' ? 'Авторизация' : 'Смена пароля'}
        </h1>
        <p
          className={styles.desc}
          style={mode === 'login' ? { display: 'none' } : {}}
        >
          Вам необходимо придумать новый пароль для вашего аккаунта
        </p>
        {mode === 'login' ? (
          <form
            className={styles.form}
            autoComplete="false"
          >
            <input
              autoComplete="false"
              type="text"
              className={styles.input}
              placeholder="Логин"
              onChange={(e) => setLogin(e.target.value.trim())}
              style={error ? { border: '1px solid #e65443' } : {}}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  if (password) handleLogin();
                  else setPassFocus(true);
                }
              }}
            />
            <PasswordInput
              setPassword={setPassword}
              error={error}
              placeholder="Пароль"
              onEnter={handleLogin}
              inFocus={passFocus}
            />
            <div
              className={styles.error}
              style={error ? {} : { display: 'none' }}
            >
              Неверный логин или пароль
            </div>
            <button
              className={styles.btn}
              type="button"
              disabled={!password || !login || error}
              style={error ? { marginTop: 0 } : {}}
              onClick={handleLogin}
            >
              {!loading ? 'Войти' : <Loader />}
            </button>
          </form>
        ) : (
          <form
            className={styles.form}
            autoComplete="false"
          >
            <PasswordInput
              placeholder="Новый пароль"
              error={error}
              setPassword={setNewPass}
            />
            <PasswordInput
              placeholder="Повторите пароль"
              error={error}
              setPassword={setNewPassRep}
            />
            <div
              className={styles.error}
              style={error ? {} : { display: 'none' }}
            >
              Пароли не совпадают
            </div>
            <button
              className={styles.btn}
              type="button"
              disabled={!newPass || !newPassRep}
              style={error ? { marginTop: 0 } : {}}
              onClick={() => {
                if (newPass !== newPassRep) setError(true);
                else setError(false);
              }}
            >
              Сменить пароль
            </button>
          </form>
        )}
      </main>
    </section>
  );
};

export default Login;
