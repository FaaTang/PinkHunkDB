import type { Key, ReactNode } from 'react';

import {
  buildSidebarRootConnectionToken,
  buildSidebarRootTagToken,
  buildSidebarTablePinKey,
  resolveSidebarRootOrderTokens,
} from '../store';
import type { ConnectionTag, SavedConnection } from '../types';
import { t } from '../i18n';
import { t as catalogTranslate } from '../i18n/catalog';

type SidebarV2Translate = (key: string) => string;

const translateSidebarV2Current: SidebarV2Translate = (key) => t(key);
const translateSidebarV2ZhCN: SidebarV2Translate = (key) => catalogTranslate('zh-CN', key);

export type SidebarConnectionState = 'loading' | 'success' | 'error';

export type SidebarTreeNodeType =
  | 'connection'
  | 'database'
  | 'table'
  | 'view'
  | 'materialized-view'
  | 'db-trigger'
  | 'db-event'
  | 'routine'
  | 'sequence'
  | 'package'
  | 'object-group'
  | 'v2-table-section'
  | 'queries-folder'
  | 'saved-query'
  | 'all-saved-queries'
  | 'saved-query-group'
  | 'unmatched-saved-queries'
  | 'external-sql-root'
  | 'external-sql-directory'
  | 'external-sql-folder'
  | 'external-sql-file'
  | 'folder-columns'
  | 'folder-indexes'
  | 'folder-fks'
  | 'folder-triggers'
  | 'redis-db'
  | 'tag'
  | 'jvm-mode'
  | 'jvm-resource'
  | 'jvm-diagnostic'
  | 'jvm-monitoring';

export interface SidebarTreeNode {
  title: string;
  key: string;
  isLeaf?: boolean;
  selectable?: boolean;
  children?: SidebarTreeNode[];
  icon?: ReactNode;
  dataRef?: any;
  type?: SidebarTreeNodeType;
}

export const hasSidebarLazyChildren = (children: unknown): boolean => {
  return Array.isArray(children) && children.length > 0;
};

export const shouldLoadSidebarNodeOnExpand = (
  node: Pick<SidebarTreeNode, 'type' | 'children' | 'isLeaf'> | null | undefined,
): boolean => {
  if (!node || node.isLeaf === true || hasSidebarLazyChildren(node.children)) return false;
  return node.type === 'connection'
    || node.type === 'database'
    || node.type === 'external-sql-root'
    || node.type === 'table'
    || node.type === 'jvm-mode'
    || node.type === 'jvm-resource';
};

/**
 * collectSidebarExpandableKeys 收集对象树可展开节点 key。
 * 默认会包含已加载子节点的节点，以及尚未懒加载但可展开的节点。
 */
export const collectSidebarExpandableKeys = (
  nodes: Array<Pick<SidebarTreeNode, 'key' | 'type' | 'isLeaf' | 'children'> | null | undefined> | null | undefined,
  options?: { includeUnloaded?: boolean },
): Key[] => {
  const keys: Key[] = [];
  const includeUnloaded = options?.includeUnloaded !== false;
  const walk = (
    list: Array<Pick<SidebarTreeNode, 'key' | 'type' | 'isLeaf' | 'children'> | null | undefined> | null | undefined,
  ) => {
    if (!Array.isArray(list)) return;
    for (const node of list) {
      if (!node || node.isLeaf === true || node.key == null || node.key === '') continue;
      const hasChildren = hasSidebarLazyChildren(node.children);
      if (hasChildren) {
        keys.push(node.key);
        walk(node.children as Array<Pick<SidebarTreeNode, 'key' | 'type' | 'isLeaf' | 'children'>>);
        continue;
      }
      if (includeUnloaded && shouldLoadSidebarNodeOnExpand(node)) {
        keys.push(node.key);
      }
    }
  };
  walk(nodes);
  return keys;
};

/**
 * isSidebarTreeNodeExpandable 判断节点是否可被「展开选中 / 收起选中」作为根处理。
 */
export const isSidebarTreeNodeExpandable = (
  node: Pick<SidebarTreeNode, 'type' | 'isLeaf' | 'children'> | null | undefined,
): boolean => {
  if (!node || node.isLeaf === true) return false;
  return hasSidebarLazyChildren(node.children) || shouldLoadSidebarNodeOnExpand(node);
};

/**
 * collectSidebarSubtreeKeys 收集若干根节点自身及其已加载子孙 key。
 */
export const collectSidebarSubtreeKeys = (
  nodes: Array<Pick<SidebarTreeNode, 'key' | 'children'> | null | undefined> | null | undefined,
): Key[] => {
  const keys: Key[] = [];
  const walk = (
    list: Array<Pick<SidebarTreeNode, 'key' | 'children'> | null | undefined> | null | undefined,
  ) => {
    if (!Array.isArray(list)) return;
    for (const node of list) {
      if (!node || node.key == null || node.key === '') continue;
      keys.push(node.key);
      if (Array.isArray(node.children) && node.children.length > 0) {
        walk(node.children as Array<Pick<SidebarTreeNode, 'key' | 'children'>>);
      }
    }
  };
  walk(nodes);
  return keys;
};

/**
 * flattenSidebarTreeKeysInExpandedOrder 按当前展开状态，展平可见树节点顺序（供 Shift 连续选）。
 */
export const flattenSidebarTreeKeysInExpandedOrder = (
  nodes: Array<Pick<SidebarTreeNode, 'key' | 'children'> | null | undefined> | null | undefined,
  expandedKeys: Iterable<Key>,
): Key[] => {
  const expanded = new Set(Array.from(expandedKeys || []).map((key) => String(key)));
  const keys: Key[] = [];
  const walk = (
    list: Array<Pick<SidebarTreeNode, 'key' | 'children'> | null | undefined> | null | undefined,
  ) => {
    if (!Array.isArray(list)) return;
    for (const node of list) {
      if (!node || node.key == null || node.key === '') continue;
      keys.push(node.key);
      if (
        Array.isArray(node.children)
        && node.children.length > 0
        && expanded.has(String(node.key))
      ) {
        walk(node.children as Array<Pick<SidebarTreeNode, 'key' | 'children'>>);
      }
    }
  };
  walk(nodes);
  return keys;
};

export const resolveSidebarTableNameForCopy = (
  node: Pick<SidebarTreeNode, 'title' | 'dataRef'> | null | undefined,
): string => {
  const objectName = String(
    node?.dataRef?.tableName
      || node?.dataRef?.viewName
      || node?.dataRef?.sequenceName
      || node?.dataRef?.packageName
      || node?.dataRef?.eventName
      || node?.title
      || '',
  ).trim();
  if (!objectName) return '';
  if (String(objectName).includes('.')) return objectName;
  const schemaName = String(node?.dataRef?.schemaName || '').trim();
  if (schemaName) return `${schemaName}.${objectName}`;
  const dbName = String(node?.dataRef?.dbName || '').trim();
  if (dbName) return `${dbName}.${objectName}`;
  return objectName;
};

type SidebarTableSortPreference = 'name' | 'frequency';

type SidebarTableEntryForSort = {
  tableName: string;
  schemaName?: string;
  displayName: string;
  rowCount?: number;
};

export const isSidebarTablePinned = (
  pinnedKeys: string[],
  connectionId: string,
  dbName: string,
  tableName: string,
  schemaName = '',
): boolean => {
  const key = buildSidebarTablePinKey(connectionId, dbName, tableName, schemaName);
  return !!key && pinnedKeys.includes(key);
};

export const sortSidebarTableEntries = <T extends SidebarTableEntryForSort>(
  entries: T[],
  options: {
    connectionId: string;
    dbName: string;
    sortBy: SidebarTableSortPreference;
    tableAccessCount?: Record<string, number>;
    pinnedSidebarTables?: string[];
  },
): T[] => {
  const pinnedKeys = options.pinnedSidebarTables || [];
  const accessCount = options.tableAccessCount || {};
  const compareByName = (a: T, b: T) => a.displayName.toLowerCase().localeCompare(b.displayName.toLowerCase());
  const compareWithinPinnedGroup = (a: T, b: T) => {
    if (options.sortBy === 'frequency') {
      const keyA = `${options.connectionId}-${options.dbName}-${a.tableName}`;
      const keyB = `${options.connectionId}-${options.dbName}-${b.tableName}`;
      const countA = accessCount[keyA] || 0;
      const countB = accessCount[keyB] || 0;
      if (countA !== countB) {
        return countB - countA;
      }
    }
    return compareByName(a, b);
  };

  return [...entries].sort((a, b) => {
    const pinnedA = isSidebarTablePinned(pinnedKeys, options.connectionId, options.dbName, a.tableName, a.schemaName || '');
    const pinnedB = isSidebarTablePinned(pinnedKeys, options.connectionId, options.dbName, b.tableName, b.schemaName || '');
    if (pinnedA !== pinnedB) {
      return pinnedA ? -1 : 1;
    }
    return compareWithinPinnedGroup(a, b);
  });
};

export const buildV2SidebarTableSectionedChildren = (
  parentKey: string,
  tableNodes: SidebarTreeNode[],
  translate: SidebarV2Translate = translateSidebarV2Current,
): SidebarTreeNode[] => {
  const pinnedTables = tableNodes.filter((node) => node?.dataRef?.pinnedSidebarTable);
  if (pinnedTables.length === 0) return tableNodes;

  const regularTables = tableNodes.filter((node) => !node?.dataRef?.pinnedSidebarTable);
  const buildSectionNode = (kind: 'pinned' | 'all', title: string): SidebarTreeNode => ({
    title,
    key: `${parentKey}-v2-${kind}-tables-section`,
    type: 'v2-table-section',
    isLeaf: true,
    selectable: false,
    dataRef: {
      sectionKind: kind,
    },
  });

  return [
    buildSectionNode('pinned', translate('table_overview.section.pinned')),
    ...pinnedTables,
    buildSectionNode('all', translate('table_overview.section.all')),
    ...regularTables,
  ];
};

export const buildSidebarTableChildrenForUi = (
  parentKey: string,
  tableNodes: SidebarTreeNode[],
  translate: SidebarV2Translate = translateSidebarV2Current,
): SidebarTreeNode[] => buildV2SidebarTableSectionedChildren(parentKey, tableNodes, translate);

export const formatSidebarRowCount = (count: number): string => {
  if (!Number.isFinite(count) || count < 0) return '';
  if (count >= 1_000_000) return `≈${(count / 1_000_000).toFixed(1)}M`;
  if (count >= 1_000) return `≈${(count / 1_000).toFixed(1)}K`;
  return `≈${Math.round(count)}`;
};

export interface V2RailConnectionGroup {
  id: string;
  name: string;
  connections: SavedConnection[];
  isUngrouped?: boolean;
  rootToken: string;
}

export const buildV2RailConnectionGroups = (
  connections: SavedConnection[],
  connectionTags: ConnectionTag[],
  sidebarRootOrder: string[] = [],
): V2RailConnectionGroup[] => {
  const connectionById = new Map(connections.map((conn) => [conn.id, conn]));
  const groupedConnectionIds = new Set<string>();
  const tagGroups = new Map<string, V2RailConnectionGroup>();

  connectionTags.forEach((tag) => {
    const tagConnections: SavedConnection[] = [];
    tag.connectionIds.forEach((connectionId) => {
      const conn = connectionById.get(connectionId);
      if (!conn || groupedConnectionIds.has(conn.id)) return;
      groupedConnectionIds.add(conn.id);
      tagConnections.push(conn);
    });
    if (tagConnections.length === 0) return;
    tagGroups.set(tag.id, {
      id: tag.id,
      name: tag.name || t('connection.sidebar.group.untitled'),
      connections: tagConnections,
      rootToken: buildSidebarRootTagToken(tag.id),
    });
  });

  const ungroupedConnectionMap = new Map(
    connections
      .filter((conn) => !groupedConnectionIds.has(conn.id))
      .map((conn) => [conn.id, conn]),
  );
  const orderedRootTokens = resolveSidebarRootOrderTokens(
    sidebarRootOrder,
    connectionTags,
    connections,
  );
  const groups: V2RailConnectionGroup[] = [];

  orderedRootTokens.forEach((token) => {
    if (token.startsWith('tag:')) {
      const tagId = token.slice('tag:'.length);
      const group = tagGroups.get(tagId);
      if (!group) return;
      groups.push(group);
      tagGroups.delete(tagId);
      return;
    }
    if (token.startsWith('connection:')) {
      const connectionId = token.slice('connection:'.length);
      const conn = ungroupedConnectionMap.get(connectionId);
      if (!conn) return;
      groups.push({
        id: connectionId,
        name: conn.name,
        connections: [conn],
        isUngrouped: true,
        rootToken: buildSidebarRootConnectionToken(connectionId),
      });
      ungroupedConnectionMap.delete(connectionId);
    }
  });

  tagGroups.forEach((group) => {
    groups.push(group);
  });
  ungroupedConnectionMap.forEach((conn) => {
    groups.push({
      id: conn.id,
      name: conn.name,
      connections: [conn],
      isUngrouped: true,
      rootToken: buildSidebarRootConnectionToken(conn.id),
    });
  });

  return groups;
};

export const getV2RailConnectionGroupBadgeText = (name: unknown, fallback = t('connection.sidebar.group.badge')): string => {
  const trimmed = String(name ?? '').trim();
  if (!trimmed) return fallback;
  const cjkParts = trimmed.match(/[\u4e00-\u9fa5]/g);
  if (cjkParts && cjkParts.length > 0) {
    return cjkParts.slice(0, 1).join('');
  }
  const latinTokens = trimmed.match(/[a-z0-9]+/gi) || [];
  if (latinTokens.length >= 2) {
    const firstToken = latinTokens[0] || '';
    const secondToken = latinTokens[1] || '';
    return `${firstToken[0] || ''}${secondToken[0] || ''}`.toUpperCase();
  }
  if (latinTokens.length === 1) {
    const token = latinTokens[0] || '';
    const alphaPrefix = token.match(/^[a-z]+/i)?.[0] || '';
    if (alphaPrefix) {
      return alphaPrefix.slice(0, 2).toUpperCase();
    }
    const trailingDigits = token.match(/(\d{2,})$/)?.[1];
    if (trailingDigits) {
      return trailingDigits.slice(-2).toUpperCase();
    }
    return token.slice(0, 2).toUpperCase();
  }
  return trimmed.slice(0, 2);
};

export type V2ExplorerFilter = 'all' | 'tables' | 'views' | 'sequences' | 'routines' | 'packages' | 'events';

export const buildV2ExplorerFilterOptions = (
  translate: SidebarV2Translate = translateSidebarV2Current,
): Array<{ key: V2ExplorerFilter; label: string }> => [
  { key: 'all', label: translate('sidebar.command_search.object_kind.all') },
  { key: 'tables', label: translate('sidebar.command_search.object_kind.tables') },
  { key: 'views', label: translate('sidebar.command_search.object_kind.views') },
  { key: 'sequences', label: translate('sidebar.command_search.object_kind.sequences') },
  { key: 'routines', label: translate('sidebar.command_search.object_kind.routines') },
  { key: 'packages', label: translate('sidebar.command_search.object_kind.packages') },
  { key: 'events', label: translate('sidebar.command_search.object_kind.events') },
];

export const V2_EXPLORER_FILTER_OPTIONS: Array<{ key: V2ExplorerFilter; label: string }> = buildV2ExplorerFilterOptions(translateSidebarV2ZhCN);

const V2_EXPLORER_FILTER_GROUP_KEYS: Record<Exclude<V2ExplorerFilter, 'all'>, string[]> = {
  tables: ['tables'],
  views: ['views', 'materializedViews'],
  sequences: ['sequences'],
  routines: ['routines'],
  packages: ['packages'],
  events: ['events'],
};

const V2_TREE_HORIZONTAL_SCROLL_MAX_WIDTH = 2600;
const V2_TREE_HORIZONTAL_SCROLL_BASE_WIDTH = 88;
const V2_TREE_HORIZONTAL_SCROLL_INDENT_WIDTH = 24;
const V2_TREE_HORIZONTAL_SCROLL_AVG_CHAR_WIDTH = 8;
const V2_TREE_HORIZONTAL_SCROLL_VIEWPORT_BUFFER = 48;
/** 内容比视口宽过这个余量才打开横向滚动。 */
const V2_TREE_HORIZONTAL_SCROLL_ENTER_SLACK = 8;
/** 已经打开后，要再窄这么多才关掉，避免纵向滚动条带来的几像素宽度抖动来回翻转。 */
const V2_TREE_HORIZONTAL_SCROLL_EXIT_SLACK = 24;
export const V2_TREE_HORIZONTAL_SCROLL_BOTTOM_RESERVE = 32;
/** Compact virtual-row height for the object explorer tree (IDE-dense). */
export const V2_TREE_ITEM_HEIGHT = 18;

export const estimateV2TreeHorizontalScrollWidth = (
  nodes: SidebarTreeNode[],
  viewportWidth: number,
  previousScrollWidth?: number,
): number | undefined => {
  const safeViewportWidth = Math.max(0, Math.ceil(viewportWidth || 0));
  let estimatedContentWidth = safeViewportWidth;

  const visit = (items: SidebarTreeNode[], depth: number) => {
    items.forEach((node) => {
      const title = String(node?.title || '');
      const metaText = node?.dataRef?.groupKey === 'tables' && Array.isArray(node.children)
        ? String(node.children.length)
        : '';
      const nodeWidth = V2_TREE_HORIZONTAL_SCROLL_BASE_WIDTH
        + (depth * V2_TREE_HORIZONTAL_SCROLL_INDENT_WIDTH)
        + ((title.length + metaText.length) * V2_TREE_HORIZONTAL_SCROLL_AVG_CHAR_WIDTH);
      estimatedContentWidth = Math.max(estimatedContentWidth, nodeWidth);
      if (node.children?.length) {
        visit(node.children, depth + 1);
      }
    });
  };
  visit(nodes, 0);

  const overflow = estimatedContentWidth - safeViewportWidth;
  const keepOpen = typeof previousScrollWidth === 'number'
    && previousScrollWidth > safeViewportWidth
    && overflow > V2_TREE_HORIZONTAL_SCROLL_ENTER_SLACK - V2_TREE_HORIZONTAL_SCROLL_EXIT_SLACK;
  if (overflow <= V2_TREE_HORIZONTAL_SCROLL_ENTER_SLACK && !keepOpen) {
    return undefined;
  }
  const scrollWidth = Math.min(
    V2_TREE_HORIZONTAL_SCROLL_MAX_WIDTH,
    Math.max(safeViewportWidth + V2_TREE_HORIZONTAL_SCROLL_VIEWPORT_BUFFER, Math.ceil(estimatedContentWidth)),
  );
  return scrollWidth;
};

export const filterV2ExplorerTreeByKind = (
  nodes: SidebarTreeNode[],
  filter: V2ExplorerFilter,
): SidebarTreeNode[] => {
  if (filter === 'all') return nodes;
  const allowedGroupKeys = new Set(V2_EXPLORER_FILTER_GROUP_KEYS[filter]);
  const objectTypeMatches = (node: SidebarTreeNode): boolean => {
    if (filter === 'tables') return node.type === 'table';
    if (filter === 'views') return node.type === 'view' || node.type === 'materialized-view';
    if (filter === 'sequences') return node.type === 'sequence';
    if (filter === 'routines') return node.type === 'routine';
    if (filter === 'packages') return node.type === 'package';
    if (filter === 'events') return node.type === 'db-event';
    return false;
  };

  const visit = (node: SidebarTreeNode): SidebarTreeNode | null => {
    if (node.type === 'external-sql-root') {
      return null;
    }
    const groupKey = String(node?.dataRef?.groupKey || '');
    if (node.type === 'object-group') {
      if (allowedGroupKeys.has(groupKey)) {
        return node;
      }
      if (groupKey === 'schema') {
        const schemaChildren = (node.children || []).map(visit).filter(Boolean) as SidebarTreeNode[];
        return schemaChildren.length > 0 ? { ...node, children: schemaChildren, isLeaf: false } : null;
      }
      return null;
    }
    if (objectTypeMatches(node)) {
      return node;
    }
    if (node.type === 'database') {
      const filteredChildren = (node.children || []).map(visit).filter(Boolean) as SidebarTreeNode[];
      return filteredChildren.length > 0 ? { ...node, children: filteredChildren, isLeaf: false } : null;
    }
    return null;
  };

  return nodes.map(visit).filter(Boolean) as SidebarTreeNode[];
};

export type V2CommandSearchItem =
  | {
      key: string;
      kind: 'node';
      title: string;
      meta: string;
      icon: ReactNode;
      node: SidebarTreeNode;
    }
  | {
      key: string;
      kind: 'action';
      title: string;
      meta: string;
      shortcut?: string;
      icon: ReactNode;
      onRun: () => void;
    }
  | {
      key: string;
      kind: 'recent';
      title: string;
      meta: string;
      icon: ReactNode;
      sql: string;
      connectionId?: string;
      dbName?: string;
    };

export interface V2CommandSearchTreeIndexEntry {
  item: Extract<V2CommandSearchItem, { kind: 'node' }>;
  normalizedSearchText: string;
  normalizedObjectText: string;
  objectNode: boolean;
}

export type V2CommandSearchMode = 'default' | 'object';

export interface V2CommandSearchQuery {
  mode: V2CommandSearchMode;
  rawValue: string;
  keyword: string;
  normalizedKeyword: string;
}

export const parseV2CommandSearchQuery = (value: unknown): V2CommandSearchQuery => {
  const rawValue = String(value ?? '');
  const trimmedValue = rawValue.trim();
  const firstChar = trimmedValue.charAt(0);

  if (firstChar === '@' || firstChar === '＠') {
    const keyword = trimmedValue.slice(1).trim();
    return {
      mode: 'object',
      rawValue,
      keyword,
      normalizedKeyword: keyword.toLowerCase(),
    };
  }

  return {
    mode: 'default',
    rawValue,
    keyword: trimmedValue,
    normalizedKeyword: trimmedValue.toLowerCase(),
  };
};

const isV2CommandSearchObjectNode = (node: SidebarTreeNode): boolean => {
  return node.type === 'table'
    || node.type === 'view'
    || node.type === 'materialized-view'
    || node.type === 'sequence'
    || node.type === 'package';
};

export const V2_COMMAND_SEARCH_INITIAL_TREE_LIMIT = 24;
export const V2_COMMAND_SEARCH_MAX_TREE_RESULTS = 120;

/**
 * 收集命令搜索可命中的库/模式限定名，支持 `库名.对象` 与 `模式.对象` 输入。
 */
const collectV2CommandSearchQualifiedNames = (
  node: Pick<SidebarTreeNode, 'title' | 'dataRef'>,
): string[] => {
  const dataRef = node.dataRef || {};
  const rawObjectName = String(
    dataRef.tableName
      || dataRef.viewName
      || dataRef.sequenceName
      || dataRef.packageName
      || dataRef.eventName
      || dataRef.routineName
      || dataRef.triggerName
      || node.title
      || '',
  ).trim();
  if (!rawObjectName) return [];

  const bareObjectName = rawObjectName.includes('.')
    ? rawObjectName.slice(rawObjectName.lastIndexOf('.') + 1).trim()
    : rawObjectName;
  const schemaName = String(dataRef.schemaName || '').trim();
  const dbName = String(dataRef.dbName || '').trim();
  const names = new Set<string>();

  const copyQualifiedName = resolveSidebarTableNameForCopy(node);
  if (copyQualifiedName) names.add(copyQualifiedName);
  if (rawObjectName.includes('.')) names.add(rawObjectName);
  if (schemaName && bareObjectName) names.add(`${schemaName}.${bareObjectName}`);
  if (dbName && bareObjectName) names.add(`${dbName}.${bareObjectName}`);

  return Array.from(names);
};

export const buildV2CommandSearchTreeIndex = (
  items: V2CommandSearchItem[],
): V2CommandSearchTreeIndexEntry[] => {
  return items.flatMap((item) => {
    if (item.kind !== 'node') {
      return [];
    }
    const dataRef = item.node.dataRef || {};
    const normalizedTitle = String(item.title || '').toLowerCase();
    const normalizedPrimaryObjectText = String(
      dataRef.tableName || dataRef.viewName || dataRef.sequenceName || dataRef.packageName || item.title || '',
    ).toLowerCase();
    const qualifiedNames = collectV2CommandSearchQualifiedNames(item.node);
    const normalizedQualifiedText = qualifiedNames.join(' ').toLowerCase();

    return [{
      item,
      normalizedSearchText: [
        item.title,
        item.meta,
        dataRef.tableName,
        dataRef.viewName,
        dataRef.sequenceName,
        dataRef.packageName,
        dataRef.schemaName,
        dataRef.dbName,
        dataRef.name,
        dataRef.config?.host,
        ...qualifiedNames,
      ].filter(Boolean).join(' ').toLowerCase(),
      normalizedObjectText: `${normalizedPrimaryObjectText} ${normalizedTitle} ${normalizedQualifiedText}`.trim(),
      objectNode: isV2CommandSearchObjectNode(item.node),
    }];
  });
};

export const filterV2CommandSearchTreeItems = (
  items: V2CommandSearchItem[] | V2CommandSearchTreeIndexEntry[],
  query: V2CommandSearchQuery,
): V2CommandSearchItem[] => {
  const index = items.length > 0 && 'item' in items[0]
    ? items as V2CommandSearchTreeIndexEntry[]
    : buildV2CommandSearchTreeIndex(items as V2CommandSearchItem[]);
  const normalizedKeyword = query.normalizedKeyword;
  const objectMode = query.mode === 'object';
  const result: V2CommandSearchItem[] = [];
  const maxResults = normalizedKeyword
    ? V2_COMMAND_SEARCH_MAX_TREE_RESULTS
    : V2_COMMAND_SEARCH_INITIAL_TREE_LIMIT;

  for (const entry of index) {
    if (objectMode && !entry.objectNode) {
      continue;
    }
    if (!normalizedKeyword) {
      result.push(entry.item);
    } else if (objectMode ? entry.normalizedObjectText.includes(normalizedKeyword) : entry.normalizedSearchText.includes(normalizedKeyword)) {
      result.push(entry.item);
    }
    if (result.length >= maxResults) {
      break;
    }
  }

  return result;
};

export interface V2CommandSearchEnterState {
  key: string;
  isComposing?: boolean;
  keyCode?: number;
  activeItemCount: number;
}

export const shouldRunV2CommandSearchEnter = ({
  key,
  isComposing,
  keyCode,
  activeItemCount,
}: V2CommandSearchEnterState): boolean => {
  if (key !== 'Enter') return false;
  if (isComposing || keyCode === 229) return false;
  return activeItemCount > 0;
};

export interface V2CommandSearchPersistentFilterState {
  commandSearchValue: string;
  persistedFilter: string;
  enabled: boolean;
  isOpen: boolean;
}

export const resolveV2CommandSearchPersistentFilter = ({
  commandSearchValue,
  persistedFilter,
  enabled,
  isOpen,
}: V2CommandSearchPersistentFilterState): string => {
  if (!enabled) return '';
  if (!isOpen) return String(persistedFilter ?? '').trim();
  return String(commandSearchValue ?? '').trim();
};

export interface V2CommandSearchGlobalKeyState {
  key: string;
  isOpen: boolean;
}

export const shouldCloseV2CommandSearchOnGlobalKey = ({
  key,
  isOpen,
}: V2CommandSearchGlobalKeyState): boolean => {
  if (!isOpen) return false;
  const normalizedKey = String(key || '').toLowerCase();
  return normalizedKey === 'escape' || normalizedKey === 'esc';
};

export const isSidebarTreeKeyForConnection = (
  key: unknown,
  connectionId: string,
): boolean => {
  const keyText = String(key ?? '').trim();
  const connId = String(connectionId || '').trim();
  if (!keyText || !connId) return false;
  return keyText === connId || keyText.startsWith(`${connId}-`);
};

export const resolveSidebarConnectionIdFromKey = (
  key: unknown,
  connectionIds: string[],
): string => {
  const keyText = String(key ?? '').trim();
  if (!keyText) return '';

  const sortedIds = Array.from(new Set(connectionIds.filter(Boolean)))
    .sort((a, b) => b.length - a.length);
  return sortedIds.find((id) => keyText === id || keyText.startsWith(`${id}-`)) || '';
};

export const resolveSidebarNodeConnectionId = (
  node: { key?: unknown; dataRef?: Record<string, unknown> } | null | undefined,
  connectionIds: string[],
): string => {
  const directId = String(node?.dataRef?.id || node?.dataRef?.connectionId || '').trim();
  if (directId && connectionIds.includes(directId)) return directId;
  return resolveSidebarConnectionIdFromKey(node?.key, connectionIds);
};

export type SidebarScrollContextCrumbs = {
  connectionId: string;
  connectionName: string;
  dbName: string;
  showConnection: boolean;
  showDatabase: boolean;
};

const findSidebarTreeNodeByKey = (
  nodes: Array<Pick<SidebarTreeNode, 'key' | 'type' | 'title' | 'dataRef' | 'children'> | null | undefined> | null | undefined,
  targetKey: string,
): Pick<SidebarTreeNode, 'key' | 'type' | 'title' | 'dataRef' | 'children'> | null => {
  if (!Array.isArray(nodes) || !targetKey) return null;
  for (const node of nodes) {
    if (!node) continue;
    if (String(node.key || '').trim() === targetKey) return node;
    const found = findSidebarTreeNodeByKey(node.children as typeof nodes, targetKey);
    if (found) return found;
  }
  return null;
};

export const collectVisibleSidebarTreeNodeKeys = (
  treeRoot: HTMLElement | null | undefined,
): string[] => {
  if (!treeRoot) return [];
  const holder = treeRoot.querySelector('.ant-tree-list-holder') as HTMLElement | null;
  const viewport = holder || treeRoot;
  const viewportRect = viewport.getBoundingClientRect();
  if (viewportRect.height <= 0) return [];

  const visible: Array<{ key: string; top: number }> = [];
  const treenodes = treeRoot.querySelectorAll('.ant-tree-treenode');
  treenodes.forEach((node) => {
    const el = node as HTMLElement;
    const rect = el.getBoundingClientRect();
    if (rect.bottom <= viewportRect.top + 1 || rect.top >= viewportRect.bottom - 1) {
      return;
    }
    const keyEl = el.querySelector('[data-sidebar-node-key]') as HTMLElement | null;
    const key = String(keyEl?.getAttribute('data-sidebar-node-key') || '').trim();
    if (!key) return;
    visible.push({ key, top: rect.top });
  });

  visible.sort((a, b) => a.top - b.top);
  return visible.map((item) => item.key);
};

export const resolveSidebarNodeDatabaseName = (
  node: Pick<SidebarTreeNode, 'type' | 'title' | 'dataRef'> | null | undefined,
): string => {
  if (!node) return '';
  if (node.type === 'connection' || node.type === 'tag') return '';
  if (node.type === 'redis-db') {
    const redisDB = node.dataRef?.redisDB;
    return redisDB == null || redisDB === '' ? '' : `db${redisDB}`;
  }
  if (node.type === 'database') {
    return String(node.dataRef?.dbName || node.title || '').trim();
  }
  return String(node.dataRef?.dbName || '').trim();
};

/**
 * resolveSidebarScrollContextCrumbs 根据当前视口可见节点，计算需要悬浮补全的连接/库面包屑。
 * 仅当对应层级节点本身不在视口内时展示该级。
 * 若提供 preferredVisibleKey 且该节点仍在视口内，优先以其为锚点，避免顶边露出的其它连接污染路径。
 */
export const resolveSidebarScrollContextCrumbs = (input: {
  visibleNodeKeys: string[];
  treeData: Array<Pick<SidebarTreeNode, 'key' | 'type' | 'title' | 'dataRef' | 'children'> | null | undefined>;
  connectionIds: string[];
  connections: Array<{ id: string; name?: string }>;
  preferredVisibleKey?: string;
  fallbackConnectionId?: string;
  fallbackConnectionName?: string;
  fallbackDbName?: string;
}): SidebarScrollContextCrumbs | null => {
  const connectionIds = Array.isArray(input.connectionIds) ? input.connectionIds.filter(Boolean) : [];
  const visibleKeys = (input.visibleNodeKeys || []).map((key) => String(key || '').trim()).filter(Boolean);
  const visibleNodes = visibleKeys
    .map((key) => findSidebarTreeNodeByKey(input.treeData, key))
    .filter(Boolean) as Array<Pick<SidebarTreeNode, 'key' | 'type' | 'title' | 'dataRef' | 'children'>>;

  const preferredKey = String(input.preferredVisibleKey || '').trim();
  const preferredNode = preferredKey
    ? visibleNodes.find((node) => String(node.key || '').trim() === preferredKey) || null
    : null;
  const anchorNode = preferredNode || visibleNodes[0] || null;
  const connectionId = anchorNode
    ? resolveSidebarNodeConnectionId(anchorNode, connectionIds)
    : String(input.fallbackConnectionId || '').trim();
  if (!connectionId) {
    return null;
  }

  const connection = input.connections.find((item) => item.id === connectionId);
  const connectionName = String(connection?.name || '').trim()
    || String(input.fallbackConnectionName || '').trim()
    || connectionId;
  const dbName = resolveSidebarNodeDatabaseName(anchorNode)
    || (anchorNode ? '' : String(input.fallbackDbName || '').trim());

  const connectionVisible = visibleNodes.some((node) => (
    node.type === 'connection' && String(node.key || '').trim() === connectionId
  ));
  const databaseVisible = !!dbName && visibleNodes.some((node) => {
    const nodeConnectionId = resolveSidebarNodeConnectionId(node, connectionIds);
    const nodeDbName = resolveSidebarNodeDatabaseName(node);
    if (nodeConnectionId !== connectionId || nodeDbName !== dbName) return false;
    if (node.type === 'database') return true;
    // schema 分组仍在视口时，视为库层级上下文尚可见
    return node.type === 'object-group' && String(node.dataRef?.groupKey || '') === 'schema';
  });

  return {
    connectionId,
    connectionName,
    dbName,
    showConnection: !connectionVisible,
    showDatabase: !!dbName && !databaseVisible,
  };
};

export const normalizeSidebarTreeRelativeDropPosition = (
  absoluteDropPosition: number,
  nodePos: unknown,
): number => {
  const segments = String(nodePos || '').split('-');
  const tailIndex = Number(segments[segments.length - 1] || 0);
  return absoluteDropPosition - tailIndex;
};

export const resolveSidebarDropInsertBefore = (
  relativeDropPosition: number,
  metrics?: {
    clientY?: number;
    top?: number;
    height?: number;
  } | null,
): boolean => {
  if (relativeDropPosition < 0) return true;
  if (relativeDropPosition > 0) return false;
  const clientY = metrics?.clientY;
  const top = metrics?.top;
  const height = metrics?.height;
  if (
    typeof clientY !== 'number'
    || typeof top !== 'number'
    || typeof height !== 'number'
    || !Number.isFinite(clientY)
    || !Number.isFinite(top)
    || !Number.isFinite(height)
    || height <= 0
  ) {
    return false;
  }
  return clientY < (top + height / 2);
};

const resolveSidebarDropBaseElementFromDomEvent = (
  event: {
    clientX?: number;
    clientY?: number;
    target?: EventTarget | null;
  } | null | undefined,
): Element | null => {
  if (typeof document === 'undefined') return null;
  const fallbackTarget = event?.target && typeof (event.target as any).closest === 'function'
    ? (event.target as unknown as Element)
    : null;
  const pointTarget = (
    typeof event?.clientX === 'number'
    && typeof event?.clientY === 'number'
  )
    ? document.elementFromPoint(event.clientX, event.clientY)
    : null;
  const baseElement = pointTarget || fallbackTarget;
  if (!baseElement || typeof baseElement.closest !== 'function') return null;
  return baseElement;
};

export const resolveSidebarDropNodeFromDomEvent = (
  event: {
    clientX?: number;
    clientY?: number;
    target?: EventTarget | null;
  } | null | undefined,
): { key: string; type: string } | null => {
  const baseElement = resolveSidebarDropBaseElementFromDomEvent(event);
  if (!baseElement) return null;
  const marker = baseElement.closest('[data-sidebar-node-key]') as HTMLElement | null;
  if (!marker) return null;
  const key = String(marker.getAttribute('data-sidebar-node-key') || '').trim();
  const type = String(marker.getAttribute('data-sidebar-node-type') || '').trim();
  if (!key || !type) return null;
  return { key, type };
};

export const resolveSidebarDropTargetMetricsFromDomEvent = (
  event: {
    clientX?: number;
    clientY?: number;
    target?: EventTarget | null;
  } | null | undefined,
): { top: number; height: number } | null => {
  const baseElement = resolveSidebarDropBaseElementFromDomEvent(event);
  if (!baseElement) return null;
  const treeNode = baseElement.closest('.ant-tree-treenode') as HTMLElement | null;
  if (!treeNode || typeof treeNode.getBoundingClientRect !== 'function') return null;
  const rect = treeNode.getBoundingClientRect();
  if (!Number.isFinite(rect.top) || !Number.isFinite(rect.height) || rect.height <= 0) {
    return null;
  }
  return {
    top: rect.top,
    height: rect.height,
  };
};

export const resolveSidebarTagDropInsertBefore = (options: {
  currentTagOrder: string[];
  dragTagId: string;
  dropTagId: string;
  relativeDropPosition: number;
  fallbackInsertBefore: boolean;
  metrics?: {
    clientY?: number;
    top?: number;
    height?: number;
  } | null;
}): boolean => {
  const {
    currentTagOrder,
    dragTagId,
    dropTagId,
    relativeDropPosition,
    fallbackInsertBefore,
    metrics,
  } = options;

  if (relativeDropPosition !== 0) {
    return fallbackInsertBefore;
  }

  const clientY = metrics?.clientY;
  const top = metrics?.top;
  const height = metrics?.height;
  if (
    typeof clientY !== 'number'
    || typeof top !== 'number'
    || typeof height !== 'number'
    || !Number.isFinite(clientY)
    || !Number.isFinite(top)
    || !Number.isFinite(height)
    || height <= 0
  ) {
    return fallbackInsertBefore;
  }

  const ratio = (clientY - top) / height;
  if (ratio < 0.35) return true;
  if (ratio > 0.65) return false;

  const dragIndex = currentTagOrder.indexOf(dragTagId);
  const dropIndex = currentTagOrder.indexOf(dropTagId);
  if (dragIndex === -1 || dropIndex === -1 || dragIndex === dropIndex) {
    return fallbackInsertBefore;
  }
  return dragIndex > dropIndex;
};

export const shouldSkipSidebarSelectWhileDragging = (
  isTreeDragging: boolean,
  info: { selected?: boolean } | null | undefined,
): boolean => isTreeDragging || !info?.selected;

export const shouldSkipSidebarLoadOnExpandWhileDragging = (
  isTreeDragging: boolean,
  info: { expanded?: boolean; node?: Pick<SidebarTreeNode, 'type' | 'children' | 'isLeaf'> | null } | null | undefined,
): boolean => {
  if (isTreeDragging) return true;
  if (!info?.expanded) return true;
  return !shouldLoadSidebarNodeOnExpand(info.node);
};

export const resolveV2ActiveConnectionId = ({
  activeContextConnectionId,
  activeTabConnectionId,
  selectedKeys,
  connectionIds,
  fallbackConnectionId,
}: {
  activeContextConnectionId?: unknown;
  activeTabConnectionId?: unknown;
  selectedKeys: unknown[];
  connectionIds: string[];
  fallbackConnectionId?: unknown;
}): string => {
  const connectionIdSet = new Set(connectionIds);
  const normalizeDirectId = (value: unknown): string => {
    const text = String(value || '').trim();
    return text && connectionIdSet.has(text) ? text : '';
  };
  const selectedConnectionId = selectedKeys
    .map((key) => resolveSidebarConnectionIdFromKey(key, connectionIds))
    .find(Boolean) || '';

  return normalizeDirectId(activeContextConnectionId)
    || selectedConnectionId
    || normalizeDirectId(fallbackConnectionId)
    || normalizeDirectId(activeTabConnectionId)
    || '';
};

export const resolveSidebarDatabaseTreePruneKeys = ({
  treeData,
  expandedKeys,
  selectedKeys,
  activeDatabaseKey,
  touchedAtByDatabaseKey,
  maxLoadedDatabases,
}: {
  treeData: SidebarTreeNode[];
  expandedKeys: React.Key[];
  selectedKeys: React.Key[];
  activeDatabaseKey?: string;
  touchedAtByDatabaseKey?: Record<string, number>;
  maxLoadedDatabases: number;
}): string[] => {
  if (!Number.isFinite(maxLoadedDatabases) || maxLoadedDatabases <= 0) {
    return [];
  }

  const loadedDatabaseKeys: string[] = [];
  const visit = (nodes: SidebarTreeNode[]) => {
    nodes.forEach((node) => {
      if (node.type === 'database' && Array.isArray(node.children) && node.children.length > 0) {
        loadedDatabaseKeys.push(String(node.key || '').trim());
        return;
      }
      if (node.children?.length) {
        visit(node.children);
      }
    });
  };
  visit(treeData);

  if (loadedDatabaseKeys.length <= maxLoadedDatabases) {
    return [];
  }

  const expandedKeySet = new Set(expandedKeys.map((key) => String(key || '').trim()).filter(Boolean));
  const selectedKeySet = new Set(selectedKeys.map((key) => String(key || '').trim()).filter(Boolean));
  const protectedDatabaseKeys = new Set<string>();
  if (activeDatabaseKey) {
    protectedDatabaseKeys.add(String(activeDatabaseKey).trim());
  }

  const candidates = loadedDatabaseKeys
    .filter((key) => key && !expandedKeySet.has(key) && !selectedKeySet.has(key) && !protectedDatabaseKeys.has(key))
    .sort((left, right) => {
      const leftTouchedAt = Number(touchedAtByDatabaseKey?.[left] || 0);
      const rightTouchedAt = Number(touchedAtByDatabaseKey?.[right] || 0);
      if (leftTouchedAt !== rightTouchedAt) {
        return leftTouchedAt - rightTouchedAt;
      }
      return left.localeCompare(right);
    });

  const pruneCount = loadedDatabaseKeys.length - maxLoadedDatabases;
  return candidates.slice(0, pruneCount);
};

export const shouldClearSidebarActiveContextOnEmptySelect = (): boolean => false;
