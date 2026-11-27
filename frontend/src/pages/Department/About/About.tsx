import { useEffect, useState } from 'react';
import { useAppSelector } from '@/hooks';
import { contactPhoneTitles } from '@/constants';
import styles from './About.module.css';

type PhoneContact = { title?: string; value?: string };

const getPhoneContacts = (contacts?: PhoneContact[] | null) => {
  if (!Array.isArray(contacts)) return { phone: null as PhoneContact | null, fax: null as PhoneContact | null, optional: [] as PhoneContact[] };

  const prepared = contacts.filter((item) => item && item.value).map((item) => ({ ...item, title: (item?.title || '').trim() }));

  const phoneIdxRaw = prepared.findIndex((item) => item.title.toLowerCase() === contactPhoneTitles.phone);
  const phoneIdx = phoneIdxRaw >= 0 ? phoneIdxRaw : prepared.length ? 0 : -1;
  const phone = phoneIdx >= 0 ? prepared[phoneIdx] : null;

  const optional = prepared.filter((_, idx) => idx !== phoneIdx);

  const fax = null;

  return { phone, fax, optional };
};

const shouldShowTitle = (title?: string) => {
  const t = (title || '').toLowerCase();
  return !!t && t !== contactPhoneTitles.phone && t !== contactPhoneTitles.additional;
};

const About = () => {
  const department = useAppSelector((state) => state.department.department);
  const [phones, setPhones] = useState<{ phone: PhoneContact | null; fax: PhoneContact | null; optional: PhoneContact[] }>({ phone: null, fax: null, optional: [] });
  const [email, setEmail] = useState('');
  const [website, setWebsite] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    if (!department) return;
    setPhones(getPhoneContacts(department?.contact_phone));
    if (department?.contact_email) {
      setEmail(department.contact_email[0]?.value);
    }
    if (department?.contact_website) {
      setWebsite(department.contact_website[0]?.value);
    }
    if (department?.additional_info) {
      setDescription(department.additional_info.description?.replace(/<br>/g, '\n'));
    }
  }, [department]);

  return (
    <div className={styles.container}>
      <p className={styles.description}>{description}</p>
      <address className={styles.info}>
        <div className={styles.info_container}>
          <div className={styles.info_subheading}>Адрес:</div>
          <h4 className={styles.info_heading}>{department?.address_legal}</h4>
          <div className={styles.info_subheading} style={{ marginBottom: 0 }}>
            {department?.schedule_short}
          </div>
        </div>
        <div className={styles.info_container}>
          <div className={styles.info_subheading}>Контактные данные:</div>
          {phones.phone?.value && (
            <h4 className={styles.info_heading}>
              <a className={styles.info_link} href={`tel:${phones.phone.value}`}>
                {phones.phone.value}
              </a>
              {shouldShowTitle(phones.phone.title) ? <span className={styles.info_heading_text}> — {phones.phone.title}</span> : null}
            </h4>
          )}

          {phones.optional.map((item, idx) =>
            item?.value ? (
              <h4 className={styles.info_heading} key={`${item.value}-${idx}`}>
                <a className={styles.info_link} href={`tel:${item.value}`}>
                  {item.value}
                </a>
                {shouldShowTitle(item.title) ? <span className={styles.info_heading_text}> — {item.title}</span> : null}
              </h4>
            ) : null
          )}
          <h4 className={styles.info_heading} style={email ? {} : { display: 'none' }}>
            <a className={styles.info_link} href={`mailto:${email}`}>
              {email}
            </a>
          </h4>
        </div>
        <div className={styles.info_container} style={website ? {} : { display: 'none' }}>
          <div className={styles.info_subheading}>Сайт:</div>
          <h4 className={styles.info_heading}>
            <a className={styles.info_link} href={`https://${website}`} target="_blank">
              {website}
            </a>
          </h4>
        </div>
      </address>
    </div>
  );
};

export default About;
