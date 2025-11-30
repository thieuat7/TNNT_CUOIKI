  import React from 'react';
  import { Table, Space, Button, Input } from 'antd';
  import { SearchOutlined, ReloadOutlined } from '@ant-design/icons';
  import type { ColumnsType, TablePaginationConfig, TableProps } from 'antd/es/table';
  import styles from './AdminTable.module.css';

  const { Search } = Input;

  interface AdminTableProps<T> {
    columns: ColumnsType<T>;
    dataSource: T[];
    loading?: boolean;
    pagination?: TablePaginationConfig | false;
    onSearch?: (value: string) => void;
    onRefresh?: () => void;
    filters?: React.ReactNode;
    actions?: React.ReactNode;
    searchPlaceholder?: string;
    showSearch?: boolean;
    showRefresh?: boolean;

    scroll?: TableProps<T>['scroll'];
  }

  function AdminTable<T extends { questionId?: string | number; id?: string | number; key?: string | number }>({
    columns,
    dataSource,
    loading = false,
    pagination = { pageSize: 10 },
    onSearch,
    onRefresh,
    filters,
    actions,
    searchPlaceholder = 'Tìm kiếm...',
    showSearch = true,
    showRefresh = true,
    scroll = { x: 'max-content' },
  }: AdminTableProps<T>) {
    return (
      <div className={styles.tableContainer}>
        <div className={styles.tableHeader}>
          <Space className={styles.tableActions}>
            {showSearch && onSearch && (
              <Search
                placeholder={searchPlaceholder}
                allowClear
                onSearch={onSearch}
                style={{ width: 300 }}
                prefix={<SearchOutlined />}
              />
            )}
            {filters}
          </Space>
          <Space className={styles.tableButtons}>
            {actions}
            {showRefresh && onRefresh && (
              <Button icon={<ReloadOutlined />} onClick={onRefresh}>
                Làm mới
              </Button>
            )}
          </Space>
        </div>
        <Table
          columns={columns}
          dataSource={dataSource}
          loading={loading}
          pagination={pagination}
          scroll={scroll}
          className={styles.table}
          rowKey={(record) => record.questionId ?? record.id ?? record.key ?? Math.random()}
        />
      </div>
    );
  }

  export default AdminTable;
