import styles from './DataRow.module.css';

type Props = {
  title?: string;
  label?: string;
  value?: string;
  rowStyle?: Record<string, string>;
  titleStyle?: Record<string, string>;
  labelContainerStyle?: Record<string, string>;
  labelStyle?: Record<string, string>;
  valueStyle?: Record<string, string>;
};

const DataRow = ({ title, label, value, rowStyle, titleStyle, labelContainerStyle, labelStyle, valueStyle }: Props) => (
  <div
    className={styles.row}
    style={rowStyle}
  >
    {title && (
      <h3
        className={styles.title}
        style={titleStyle}
      >
        {title}
      </h3>
    )}
    <div
      className={styles.label_container}
      style={labelContainerStyle}
    >
      <span
        className={styles.label}
        style={labelStyle}
      >
        {label}
      </span>
      <p
        className={styles.value}
        style={valueStyle}
      >
        {value}
      </p>
    </div>
  </div>
);

export default DataRow;
