import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { createColumnHelper, flexRender, getCoreRowModel, useReactTable } from '@tanstack/react-table';
import { ArrowsRight } from '@heathmont/moon-icons-tw';
import { addEmployeeToCompare, removeEmployeeToCompare } from '@/store/slices/department.store';
import { orgEmpsAmount } from '@/constants';
import { useAppDispatch, useAppSelector } from '@/hooks';
import { getClass } from '@/utils';
import { EmployeeFull } from '@/types';
import Checkbox from '@/components/Checkbox/Checkbox';
import CorpLeaderPlaque from '@/components/CorpLeaderPlaque/CorpLeaderPlaque';
import { PaginationComp } from '@/components';
import styles from './Employess.module.css';
import Avatar from '@/components/Avatar/Avatar';

type Data = {
  threeSixty: string;
  typeOfThinking: string;
  corpCultureLeader: string;
  teamRole: string;
  burnoutLevel: string;
  phoneNumber: string;
  email: string;
};

type Props = {
  employeeList: EmployeeFull[];
  mode: string;
  page: string;
};

const columnHelper = createColumnHelper<EmployeeFull>();

const Table = (props: Props) => {
  const employeeComparison = useAppSelector((state) => state.department.employeesComparison);
  const [totalPages, setTotalPages] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState(0);
  const [currentPosts, setCurrentPosts] = useState<EmployeeFull[]>([]);
  const dispatch = useAppDispatch();
  
  type ObjectKey = keyof Data;
  const indicator = props.mode as ObjectKey;

  useEffect(() => {
    if (!props.employeeList.length) return;
    setTotalPages(Math.ceil(props.employeeList.length / orgEmpsAmount));
  }, [props.employeeList]);

  useEffect(() => {
    if (!props.employeeList.length) return;
    const lastEmpIndex = (currentPage + 1) * orgEmpsAmount;
    const firstEmpIndex = lastEmpIndex - orgEmpsAmount;
    const emps = props.employeeList.slice(firstEmpIndex, lastEmpIndex);
    setCurrentPosts(emps);
  }, [currentPage, props.employeeList]);

  const toggleEmployee = (id: string) => {
    if (employeeComparison.filter((el) => el === id).length) dispatch(removeEmployeeToCompare(id));
    else dispatch(addEmployeeToCompare(id));
  };

  const columns = [
    columnHelper.accessor('profile_id', {
      header: () => <Checkbox disabled={true} />,
      cell: (info) => {
        const empId = info.getValue();
        const isChecked = employeeComparison.find((el) => el === empId)?.length;
        return (
          <Checkbox
            value={info.getValue()}
            isChecked={isChecked ? true : false}
            onChange={toggleEmployee}
          />
        );
      }
    }),
    columnHelper.accessor('person', {
      header: () => (
        <div
          style={{ marginLeft: '48px' }}
          className={styles.heading_item}
        >
          ФИО
        </div>
      ),
      cell: (info) => {
        const employee = info.row.original;
        return (
          <div className={`${styles.cell_person} ${styles.cell_item}`}>
            <Link
              className={styles.cell_link}
              to={`/employee/${employee.profile_id}/info`}
            >
              <Avatar
                img_small={employee.photo_small}
                img_main={employee.photo_main}
                marginRight="16px"
              />
            </Link>
            <Link
              to={`/employee/${employee.profile_id}/info`}
              className={styles.cell_person_text}
            >
              {info.getValue().name}
            </Link>
          </div>
        );
      }
    }),
    columnHelper.accessor('jobTitle', {
      header: () => (props.page === 'team' ? 'Роль в команде' : 'Должность'),
      cell: (info) => <div className={`${styles.cell_jobTitle} ${styles.cell_item}`}>{info.getValue()}</div>
    }),
    columnHelper.accessor('data', {
      header: () => (props.mode === 'contacts' ? 'Контакты' : 'Показатель'),
      cell: (info) => {
        return props.mode === 'contacts' ? (
          <div
            className={`${styles.cell_contacts} ${styles.cell_item}`}
            style={{ textWrap: 'nowrap' }}
          >
            {info.getValue().phoneNumber}
            <br />
            {info.getValue().email}
          </div>
        ) : (
          <div
            className={`${styles.cell_contacts} ${styles.cell_item} ${styles[getClass(indicator, info.getValue()[indicator])]}`}
          >
            {indicator === 'corpCultureLeader' && info.getValue()[indicator] === 1 ? (
              <CorpLeaderPlaque short />
            ) : (
              info.getValue()[indicator]
            )}
          </div>
        );
      }
    }),
    columnHelper.accessor('profile_id_link', {
      header: () => '',
      cell: (info) => (
        <div className={`${styles.cell_link_container} ${styles.cell_item}`}>
          <Link
            className={styles.cell_link}
            to={`/employee/${info.getValue()}/info`}
          >
            <ArrowsRight className="text-moon-16 rtl:rotate-180" />
          </Link>
        </div>
      )
    })
  ];

  const table = useReactTable({
    data: currentPosts,
    columns,
    debugTable: true,
    getCoreRowModel: getCoreRowModel()
  });

  return (
    <section className={styles.table_container}>
      <table
        className={styles.table}
        id="employees"
      >
        <colgroup>
          <col
            span={1}
            style={{ width: '40px' }}
          />
          <col
            span={1}
            style={{ width: '304px' }}
          />
          <col
            span={1}
            style={{ width: '200px' }}
          />
          <col
            span={1}
            style={{ width: '170px' }}
          />
          <col
            span={1}
            style={{ width: '45px' }}
          />
        </colgroup>
        <thead className={styles.header}>
          {table.getHeaderGroups().map((headerGroup) => (
            <tr
              key={headerGroup.id}
              className={styles.heading_row}
            >
              {headerGroup.headers.map((header) => (
                <th
                  key={header.id}
                  className={styles.heading}
                  colSpan={1}
                >
                  <div className={styles.heading_item}>
                    {flexRender(header.column.columnDef.header, header.getContext())}
                  </div>
                </th>
              ))}
            </tr>
          ))}
        </thead>
        <tbody className={styles.body}>
          {table.getRowModel().rows.map((row) => {
            const empId = row.getVisibleCells()[0].getValue();
            const isChecked = employeeComparison.find((el) => el === empId)?.length;

            return (
              <tr
                key={row.id}
                className={isChecked ? `${styles.row} ${styles.row_checked}` : `${styles.row}`}
                onClick={() => toggleEmployee(typeof empId === 'string' ? empId : '')}
              >
                {row.getVisibleCells().map((cell) => (
                  <td
                    key={cell.id}
                    className={styles.table_cell}
                    colSpan={1}
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>

      {props.employeeList.length && (
        <PaginationComp
          totalPages={totalPages}
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
        />
      )}
    </section>
  );
};

export default Table;
