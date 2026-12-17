import { describe, expect, it } from 'vitest';

import {
  V2_COMMAND_SEARCH_INITIAL_TREE_LIMIT,
  V2_COMMAND_SEARCH_MAX_TREE_RESULTS,
  buildV2CommandSearchTreeIndex,
  filterV2CommandSearchTreeItems,
  parseV2CommandSearchQuery,
  resolveSidebarDatabaseTreePruneKeys,
  type V2CommandSearchItem,
} from './sidebarV2Utils';

const buildNodeItems = (count: number): V2CommandSearchItem[] => {
  return Array.from({ length: count }, (_, index) => ({
    key: `node-table-${index}`,
    kind: 'node' as const,
    title: `fs_order_${index}`,
    meta: `开发240 · front_end_sys_${index % 4}`,
    icon: null,
    node: {
      type: index % 6 === 0 ? 'view' : 'table',
      key: `table-${index}`,
      title: `fs_order_${index}`,
      dataRef: {
        tableName: `fs_order_${index}`,
        viewName: index % 6 === 0 ? `v_order_${index}` : undefined,
        dbName: `front_end_sys_${index % 4}`,
        name: `obj_${index}`,
        config: {
          host: `10.0.0.${index % 16}`,
        },
      },
    },
  }));
};

describe('sidebarV2 command search performance helpers', () => {
  it('keeps the initial tree result limit when the query is empty', () => {
    const items = buildNodeItems(V2_COMMAND_SEARCH_INITIAL_TREE_LIMIT + 80);

    expect(
      filterV2CommandSearchTreeItems(items, parseV2CommandSearchQuery('')),
    ).toHaveLength(V2_COMMAND_SEARCH_INITIAL_TREE_LIMIT);
  });

  it('caps broad keyword matches to avoid rendering the full loaded tree', () => {
    const items = buildNodeItems(V2_COMMAND_SEARCH_MAX_TREE_RESULTS + 160);

    const result = filterV2CommandSearchTreeItems(
      items,
      parseV2CommandSearchQuery('fs_order'),
    );

    expect(result).toHaveLength(V2_COMMAND_SEARCH_MAX_TREE_RESULTS);
    expect(result[0]?.key).toBe('node-table-0');
    expect(result[result.length - 1]?.key).toBe(`node-table-${V2_COMMAND_SEARCH_MAX_TREE_RESULTS - 1}`);
  });

  it('returns the same matches when filtering with a prebuilt search index', () => {
    const items = buildNodeItems(200);
    const index = buildV2CommandSearchTreeIndex(items);
    const query = parseV2CommandSearchQuery('@fs_order_1');

    expect(filterV2CommandSearchTreeItems(index, query)).toEqual(
      filterV2CommandSearchTreeItems(items, query),
    );
  });

  it('matches database.object and schema.object qualified keywords', () => {
    const items: V2CommandSearchItem[] = [
      {
        key: 'node-mysql-table',
        kind: 'node',
        title: 't_channel_act_pay_req',
        meta: '开发240 · va_schema',
        icon: null,
        node: {
          type: 'table',
          key: 'table-mysql',
          title: 't_channel_act_pay_req',
          dataRef: {
            tableName: 't_channel_act_pay_req',
            dbName: 'va_schema',
          },
        },
      },
      {
        key: 'node-pg-table',
        kind: 'node',
        title: 'orders',
        meta: 'pg · app_db',
        icon: null,
        node: {
          type: 'table',
          key: 'table-pg',
          title: 'orders',
          dataRef: {
            tableName: 'orders',
            dbName: 'app_db',
            schemaName: 'sales',
          },
        },
      },
    ];

    expect(
      filterV2CommandSearchTreeItems(
        items,
        parseV2CommandSearchQuery('va_schema.t_channel_act_pay_req'),
      ).map((item) => item.key),
    ).toEqual(['node-mysql-table']);

    expect(
      filterV2CommandSearchTreeItems(
        items,
        parseV2CommandSearchQuery('@sales.orders'),
      ).map((item) => item.key),
    ).toEqual(['node-pg-table']);

    expect(
      filterV2CommandSearchTreeItems(
        items,
        parseV2CommandSearchQuery('app_db.orders'),
      ).map((item) => item.key),
    ).toEqual(['node-pg-table']);
  });

  it('drops unrelated connections and schemas when the keyword does not match', () => {
    const connection = {
      id: 'hk126',
      name: 'test-hk-126',
      config: { type: 'mysql', host: '172.19.100.126', port: 3306, user: 'root' },
    };
    const items: V2CommandSearchItem[] = [
      {
        key: 'node-conn-aml',
        kind: 'node',
        title: 'dev-aml-83',
        meta: '172.19.100.83',
        icon: null,
        node: {
          type: 'connection',
          key: 'aml',
          title: 'dev-aml-83',
          dataRef: {
            id: 'aml',
            name: 'dev-aml-83',
            config: { type: 'mysql', host: '172.19.100.83', port: 3306, user: 'root' },
          },
        },
      },
      {
        key: 'node-conn-hk',
        kind: 'node',
        title: 'test-hk-126',
        meta: '172.19.100.126',
        icon: null,
        node: {
          type: 'connection',
          key: 'hk126',
          title: 'test-hk-126',
          dataRef: connection,
        },
      },
      ...['account_schema', 'channel_schema', 'file_schema', 'jobdb'].map((dbName) => ({
        key: `node-db-${dbName}`,
        kind: 'node' as const,
        title: dbName,
        meta: 'test-hk-126',
        icon: null,
        node: {
          type: 'database' as const,
          key: `hk126-${dbName}`,
          title: dbName,
          dataRef: { ...connection, dbName },
        },
      })),
      {
        key: 'node-table-await',
        kind: 'node',
        title: 't_await_job',
        meta: 'test-hk-126 · jobdb',
        icon: null,
        node: {
          type: 'table',
          key: 'hk126-jobdb-t_await_job',
          title: 't_await_job',
          dataRef: { ...connection, dbName: 'jobdb', tableName: 't_await_job' },
        },
      },
    ];

    expect(
      filterV2CommandSearchTreeItems(items, parseV2CommandSearchQuery('await')).map((item) => item.key),
    ).toEqual(['node-table-await']);
    expect(
      filterV2CommandSearchTreeItems(
        buildV2CommandSearchTreeIndex(items),
        parseV2CommandSearchQuery('await'),
      ).map((item) => item.key),
    ).toEqual(['node-table-await']);
  });

  it('prunes only cold collapsed database trees when too many object trees stay loaded', () => {
    expect(resolveSidebarDatabaseTreePruneKeys({
      treeData: [
        {
          key: 'conn-1',
          title: 'conn-1',
          type: 'connection',
          children: [
            {
              key: 'conn-1-db-a',
              title: 'db-a',
              type: 'database',
              children: [{ key: 'a-tables', title: '表', type: 'object-group' }],
            },
            {
              key: 'conn-1-db-b',
              title: 'db-b',
              type: 'database',
              children: [{ key: 'b-tables', title: '表', type: 'object-group' }],
            },
            {
              key: 'conn-1-db-c',
              title: 'db-c',
              type: 'database',
              children: [{ key: 'c-tables', title: '表', type: 'object-group' }],
            },
            {
              key: 'conn-1-db-d',
              title: 'db-d',
              type: 'database',
              children: [{ key: 'd-tables', title: '表', type: 'object-group' }],
            },
          ],
        },
      ],
      expandedKeys: ['conn-1-db-c'],
      selectedKeys: [],
      activeDatabaseKey: 'conn-1-db-d',
      touchedAtByDatabaseKey: {
        'conn-1-db-a': 10,
        'conn-1-db-b': 20,
        'conn-1-db-c': 30,
        'conn-1-db-d': 40,
      },
      maxLoadedDatabases: 2,
    })).toEqual(['conn-1-db-a', 'conn-1-db-b']);
  });
});
