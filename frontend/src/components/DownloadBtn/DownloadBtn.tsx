import styles from './DownloadBtn.module.css';

type Props = {
  url: string;
  fileName: string;
  text: string;
  style: string;
};

export const DownloadBtn = (props: Props) => {
  const handleDownload = () => {
    fetch(props.url)
      .then((response) => response.blob())
      .then((blob) => {
        const url = window.URL.createObjectURL(new Blob([blob]));
        const link = document.createElement('a');
        link.href = url;
        link.download = props.fileName || 'downloaded-file';
        document.body.appendChild(link);

        link.click();

        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
      })
      .catch((error) => {
        console.error('Error fetching the file:', error);
      });
  };

  return (
    <button className={props.style === 'btn' ? `${styles.btn}` : `${styles.list}`} onClick={handleDownload}>
      {props.text}
    </button>
  );
};
