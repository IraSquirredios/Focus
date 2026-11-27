import '/src/assets/GlobalStyles.css';
import styles from './Pagination.module.css';
import { Pagination, IconButton } from '@heathmont/moon-core-tw';
import { ControlsChevronLeftSmall, ControlsChevronRightSmall } from '@heathmont/moon-icons-tw';

type Props = {
  totalPages: number;
  currentPage: number;
  setCurrentPage: (arg: number) => void;
};

const PaginationComp = (props: Props) => {
  //   const [page, setPage] = useState<number>(props.currentPage);
  const handlePageChange = (page: number) => {
    props.setCurrentPage(page);
  };

  return (
    <>
      <Pagination totalPages={props.totalPages} currentPage={props.currentPage} setCurrentPage={handlePageChange} className={styles.container}>
        <Pagination.PrevButton as="div" className={styles.btn}>
          {({ disabled }) => <IconButton icon={<ControlsChevronLeftSmall className="rtl:rotate-180" />} variant="outline" size="sm" disabled={disabled} aria-label="Previous" />}
        </Pagination.PrevButton>
        <Pagination.Pages as="button" className={`pagination-pages ${styles.pages}`} />
        <Pagination.NextButton as="div" className={styles.btn}>
          {({ disabled }) => <IconButton icon={<ControlsChevronRightSmall className="rtl:rotate-180" />} variant="outline" size="sm" disabled={disabled} aria-label="Next" />}
        </Pagination.NextButton>
      </Pagination>
    </>
  );
};

export default PaginationComp;
