import Cookies from 'js-cookie';
import User from './User';
import styles from './UserMenu.module.css';

type Props = {
  active: boolean;
  setActive: (arg: boolean) => void;
  userName: string;
  userEmail: string;
  userPic: string;
  small: boolean;
};

const UserMenu = (props: Props) => {
  function get_parent_domain() {
    let host = window.location.host;
    let splitted_host = host.split('.');
    if (splitted_host.length == 2) return '.' + host;
    splitted_host[0] = '';
    return splitted_host.join('.');
  }

  const logOut = {
    text: 'Выйти',
    icon: '/imgs/sidebar/log-out.svg',
    link: '/login',
    onClick: () => {
      localStorage.clear();

      Cookies.remove('_token');
      Cookies.remove('_companyId');
      Cookies.remove('_userId');
      Cookies.remove('_profileId');
      Cookies.remove('_userLogin');
      Cookies.remove('_userFirstName');
      Cookies.remove('_userLastName');

      const domain = get_parent_domain();

      Cookies.remove('_token', { domain: `${domain}` });
      Cookies.remove('_companyId', { domain: `${domain}` });
      Cookies.remove('_userId', { domain: `${domain}` });
      Cookies.remove('_profileId', { domain: `${domain}` });
      Cookies.remove('_userLogin', { domain: `${domain}` });
      Cookies.remove('_userFirstName', { domain: `${domain}` });
      Cookies.remove('_userLastName', { domain: `${domain}` });

      window.location.replace('/login');
    }
  };

  return (
    <div
      className={props.active ? `${styles.container} ${styles.active}` : `${styles.container}`}
      onClick={() => props.setActive(false)}
    >
      <div
        className={props.active ? `${styles.content} ${styles.active}` : `${styles.content}`}
        onClick={(e) => e.stopPropagation()}
        style={props.small ? { left: '104px' } : {}}
      >
        <User
          mode="popup"
          arrow={false}
          name={props.userName}
          email={props.userEmail}
          img={props.userPic}
          small={false}
        />
        <div className={styles.divider}></div>
        <ul className={styles.link_list}>
          <li className={styles.link_item}>
            <button
              className={styles.link}
              style={{ backgroundImage: `url(${logOut.icon})`, marginBottom: 0 }}
              onClick={logOut.onClick}
            >
              {logOut.text}
            </button>
          </li>
        </ul>
      </div>
    </div>
  );
};

export default UserMenu;
