import { ReportInfo } from '@/pages/Employee/Info/Info';
import { Document, Font, Image, Page, StyleSheet, Text } from '@react-pdf/renderer';
import fontBold from './fonts/gramatika-bold.ttf';
import fontMed from './fonts/gramatika-medium.ttf';
import fontReg from './fonts/gramatika-regular.ttf';
import logo from './imgs/logo.png';
import map from './imgs/map.png';

const pxToPt = (px: number) => {
  return px * 0.75;
};

const getLineHeight = (fz: number, lh: number) => {
  return lh / fz;
};

Font.register({
  family: 'Gramatika',
  fonts: [
    {
      src: fontReg,
      fontWeight: 400
    },
    {
      src: fontMed,
      fontWeight: 500
    },
    {
      src: fontBold,
      fontWeight: 700
    }
  ]
});

const styles = StyleSheet.create({
  page: {
    padding: pxToPt(60),
    backgroundColor: '#f6f7fa'
  },
  text: {
    color: '#181B21',
    fontFamily: 'Gramatika'
  },
  note: {
    color: '#595D62',
    fontFamily: 'Gramatika',
    fontSize: pxToPt(18),
    fontWeight: 400,
    lineHeight: getLineHeight(18, 28),
    textAlign: 'right',
    marginBottom: pxToPt(60)
  },
  noteLast: {
    color: '#595D62',
    fontFamily: 'Gramatika',
    fontSize: pxToPt(18),
    fontWeight: 400,
    lineHeight: getLineHeight(18, 28),
    textAlign: 'right',
    marginBottom: pxToPt(30)
  },
  heading: {
    color: '#181B21',
    fontFamily: 'Gramatika',
    fontSize: pxToPt(82),
    fontWeight: 700,
    lineHeight: getLineHeight(112, 117),
    letterSpacing: pxToPt(-0.5),
    marginBottom: pxToPt(40)
  },
  name: {
    fontFamily: 'Gramatika',
    color: '#F87C56',
    fontSize: pxToPt(42),
    fontWeight: 700,
    lineHeight: getLineHeight(60, 78),
    letterSpacing: pxToPt(-0.5),
    marginBottom: pxToPt(8)
  },
  jobTitle: {
    color: '#181B21',
    fontFamily: 'Gramatika',
    fontSize: pxToPt(24),
    fontWeight: 400,
    lineHeight: getLineHeight(24, 32)
  },
  map: {
    width: '100%',
    height: 'auto',
    marginBottom: pxToPt(50)
  },
  footer1: {
    maxWidth: pxToPt(822),
    color: '#181B21',
    fontFamily: 'Gramatika',
    fontSize: pxToPt(26),
    fontWeight: 400,
    lineHeight: getLineHeight(24, 40),
    letterSpacing: pxToPt(-0.5)
  },
  empContainer: {
    display: 'flex',
    flexDirection: 'row',
    marginBottom: pxToPt(20)
  },
  imgContainer: {
    width: pxToPt(240),
    height: pxToPt(332),
    backgroundColor: 'gray',
    borderRadius: pxToPt(16),
    marginRight: pxToPt(16)
  },
  empInfo: {
    width: pxToPt(450),
    borderRadius: pxToPt(16),
    backgroundColor: '#fff',
    padding: pxToPt(20),
    marginBottom: pxToPt(16)
  },
  empInfoNext: {
    borderRadius: pxToPt(16),
    backgroundColor: '#fff',
    padding: pxToPt(20),
    marginBottom: pxToPt(16)
  },
  nameBlack: {
    color: '#181B21',
    fontFamily: 'Gramatika',
    fontSize: pxToPt(26),
    fontWeight: 700,
    lineHeight: getLineHeight(24, 40),
    letterSpacing: pxToPt(-0.5)
  },
  jobTitleBlack: {
    color: '#181B21',
    fontFamily: 'Gramatika',
    fontSize: pxToPt(18),
    fontWeight: 700,
    lineHeight: getLineHeight(18, 28)
  },
  organization: {
    color: '#595D62',
    fontFamily: 'Gramatika',
    fontSize: pxToPt(16),
    fontWeight: 400,
    lineHeight: getLineHeight(16, 24)
  },
  empContacts: {
    // display: 'flex',
    // flexDirection: 'row',
    width: pxToPt(450),
    borderRadius: pxToPt(16),
    backgroundColor: '#fff',
    paddingRight: pxToPt(20),
    paddingLeft: pxToPt(20),
    paddingTop: pxToPt(12),
    paddingBottom: pxToPt(12),
    marginBottom: pxToPt(16)
  },
  contactsHeadings: {
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-between'
  },
  contactsHeading: {
    width: pxToPt(110),
    color: '#595D62',
    fontFamily: 'Gramatika',
    fontSize: pxToPt(16),
    fontWeight: 400,
    lineHeight: getLineHeight(16, 24),
    marginBottom: pxToPt(4)
  },
  contacts: {
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-between'
  },
  contact: {
    width: pxToPt(110),
    color: '#181B21',
    fontFamily: 'Gramatika',
    fontSize: pxToPt(18),
    fontWeight: 400,
    lineHeight: getLineHeight(18, 28)
  },
  subheading: {
    color: '#181B21',
    fontFamily: 'Gramatika',
    fontSize: pxToPt(24),
    fontWeight: 700,
    lineHeight: getLineHeight(24, 32),
    marginBottom: pxToPt(16)
  },
  coordContainer: {
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap'
  },
  coord: {
    width: pxToPt(330),
    paddingRight: pxToPt(20),
    paddingLeft: pxToPt(20),
    paddingTop: pxToPt(16),
    paddingBottom: pxToPt(16),
    // flexBasis: 'calc(100% / 2)',
    backgroundColor: '#fff',
    borderRadius: pxToPt(12),
    color: '#181B21',
    fontFamily: 'Gramatika',
    fontSize: pxToPt(16),
    fontWeight: 400,
    lineHeight: getLineHeight(16, 24),
    marginBottom: pxToPt(20)
  },
  skillContainer: {
    marginTop: pxToPt(10),
    paddingTop: pxToPt(20),
    paddingBottom: pxToPt(20)
  },
  skillHeading: {
    color: '#181B21',
    fontFamily: 'Gramatika',
    fontSize: pxToPt(24),
    fontWeight: 700,
    lineHeight: getLineHeight(24, 32),
    borderBottom: 1,
    borderColor: 'lightgray',
    marginBottom: pxToPt(8)
  },
  skillDesc: {
    color: '#595D62',
    fontFamily: 'Gramatika',
    fontSize: pxToPt(16),
    fontWeight: 400,
    lineHeight: getLineHeight(16, 24)
  },
  footer: {
    marginLeft: pxToPt(60),
    width: pxToPt(660),
    marginTop: pxToPt(30),
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-between',
    position: 'absolute',
    bottom: pxToPt(60)
  },
  logo: {
    width: pxToPt(140),
    paddingLeft: pxToPt(5)
  },
  footerText: {
    color: '#595D62',
    fontFamily: 'Gramatika',
    fontSize: pxToPt(18),
    fontWeight: 400,
    lineHeight: getLineHeight(18, 28)
  },
  radar: {
    opacity: 1,
    borderRadius: pxToPt(16)
  },
  chart: {
    opacity: 1,
    borderRadius: pxToPt(16)
  }
});

type Props = {
  empInfo: ReportInfo;
};

const PDFFile = (props: Props) => {
  const info = props.empInfo;
  // console.log({ urls: `${info.radarUrl}, ${info.chartUrl}` });

  return (
    <Document>
      <Page style={styles.page} size={'A4'}>
        <Text style={styles.note}>КОНФИДЕНЦИАЛЬНО</Text>
        <Text style={styles.heading}>Индивидуальный отчет</Text>
        <Text style={styles.name}>{info.name}</Text>
        <Text style={styles.jobTitle}>{info.jobTitle}</Text>
        <Image src={map} style={styles.map} />
        <Text style={styles.footer1}>Корпоративный университет</Text>
        <Text style={styles.footer1}>Правительства Нижегородской области</Text>
      </Page>
      <Page style={styles.page} size={'A4'}>
        <Text style={styles.noteLast}>КОНФИДЕНЦИАЛЬНО</Text>
        <div style={styles.empContainer}>
          <div style={styles.imgContainer}></div>
          <div>
            <div style={styles.empInfo}>
              <Text style={styles.nameBlack}>{info.name}</Text>
              <Text style={styles.jobTitleBlack}>{info.jobTitle}</Text>
              <Text style={styles.organization}>{info.organization}</Text>
            </div>
            <div style={styles.empContacts}>
              <div style={styles.contactsHeadings}>
                <Text style={styles.contactsHeading}>Категория:</Text>
                <Text style={styles.contactsHeading}>Телефон:</Text>
                <Text style={styles.contactsHeading}>Почта:</Text>
              </div>
              <div style={styles.contacts}>
                <Text style={styles.contact}>{info.category}</Text>
                <Text style={styles.contact}>{info.phoneNumber}</Text>
                <Text style={styles.contact}>{info.email}</Text>
              </div>
            </div>
          </div>
        </div>

        {info.controlledOrgs.length ? (
          <div>
            <Text style={styles.subheading}>Непосредственно координирует</Text>
            <div style={styles.coordContainer}>
              {info.controlledOrgs.map((el) => (
                <Text style={styles.coord}>{el}</Text>
              ))}
            </div>
          </div>
        ) : (
          <></>
        )}
        {info.thinkingFormat ? (
          <div style={styles.skillContainer}>
            <Text style={styles.skillHeading}>{`Формат мышления: ${info.thinkingFormat}`}</Text>
            <Text style={styles.skillDesc}>{info.thinkingFormatDesc}</Text>
          </div>
        ) : (
          <></>
        )}
        {info.teamRole ? (
          <div style={styles.skillContainer}>
            <Text style={styles.skillHeading}>{`Роль в команде: ${info.teamRole}`}</Text>
            <Text style={styles.skillDesc}>{info.teamRoleDesc}</Text>
          </div>
        ) : (
          <></>
        )}
        {info.burnoutLevel ? (
          <div style={styles.skillContainer}>
            <Text style={styles.skillHeading}>{`Уровень выгорания: ${info.burnoutLevel}`}</Text>
            <Text style={styles.skillDesc}>{info.burnoutLevelDesc}</Text>
          </div>
        ) : (
          <></>
        )}
        <footer style={styles.footer}>
          <Image src={logo} style={styles.logo} />
          <Text style={styles.footerText}>КУПНО 2024</Text>
        </footer>
      </Page>
      {info.radarUrl ? (
        <Page style={styles.page} size={'A4'}>
          <Text style={styles.noteLast}>КОНФИДЕНЦИАЛЬНО</Text>
          <div style={styles.empInfoNext}>
            <Text style={styles.nameBlack}>{info.name}</Text>
            <Text style={styles.jobTitleBlack}>{info.jobTitle}</Text>
            <Text style={styles.organization}>{info.organization}</Text>
          </div>
          {info.radarUrl ? <Image src={info.radarUrl} style={styles.radar} /> : <></>}
          <footer style={styles.footer}>
            <Image src={logo} style={styles.logo} />
            <Text style={styles.footerText}>КУПНО 2024</Text>
          </footer>
        </Page>
      ) : (
        <></>
      )}
      {info.chartUrl ? (
        <Page style={styles.page} size={'A4'}>
          <Text style={styles.noteLast}>КОНФИДЕНЦИАЛЬНО</Text>
          <div style={styles.empInfoNext}>
            <Text style={styles.nameBlack}>{info.name}</Text>
            <Text style={styles.jobTitleBlack}>{info.jobTitle}</Text>
            <Text style={styles.organization}>{info.organization}</Text>
          </div>
          {info.chartUrl ? <Image src={info.chartUrl} style={styles.radar} /> : <></>}
          <footer style={styles.footer}>
            <Image src={logo} style={styles.logo} />
            <Text style={styles.footerText}>КУПНО 2024</Text>
          </footer>
        </Page>
      ) : (
        <></>
      )}
    </Document>
  );
};

export default PDFFile;
