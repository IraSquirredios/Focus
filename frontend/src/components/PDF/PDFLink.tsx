import { ReportInfo } from '@/pages/Employee/Employee';
import { PDFDownloadLink } from '@react-pdf/renderer';
import PDFFile from './PDF';

type Props = {
  empInfo: ReportInfo;
  name: string;
};

const PDFLink = (props: Props) => {
  return (
    <PDFDownloadLink document={<PDFFile empInfo={props.empInfo} />} fileName={`Отчет ${props.name}`}>
        <button>Выгрузить PDF</button>
    </PDFDownloadLink>
  );
};

export default PDFLink;
