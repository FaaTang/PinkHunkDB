import SidebarConnectionRail from './sidebar/SidebarConnectionRail';
import SidebarSearchPanel, { type SidebarSearchPanelProps } from './sidebar/SidebarSearchPanel';
import {
  getMetadataDialect,
  shouldHideSchemaPrefix,
  splitQualifiedName,
} from './sidebar/sidebarMetadataLoaders';
import {
  useSidebarBatchExport,
} from './sidebar/useSidebarBatchExport';
import { SidebarBatchExportModals } from './sidebar/SidebarBatchExportModals';
import { SidebarEntityModals } from './sidebar/SidebarEntityModals';
import { renderSidebarV2TreeTitle } from './sidebar/SidebarTreeTitle';
import {
  useSidebarV2ContextMenu,
} from './sidebar/useSidebarV2ContextMenu';
import {
  useSidebarObjectActions,
  type SidebarMessagePublishTarget,
} from './sidebar/useSidebarObjectActions';
import { useSidebarSearchModel } from './sidebar/useSidebarSearchModel';
import { useSidebarV2ActionHandlers } from './sidebar/useSidebarV2ActionHandlers';
import { useSidebarCommandSearchRunner } from './sidebar/useSidebarCommandSearchRunner';
import { useSidebarTitleRender } from './sidebar/useSidebarTitleRender';
import {
  normalizeDriverType,
  useSidebarTreeLoaders,
} from './sidebar/useSidebarTreeLoaders';
export { formatSidebarDriverAgentUpdateWarning } from './sidebar/useSidebarTreeLoaders';
import {
  ExternalSQLFileModal,
  SQLFileExecutionModal,
  useSidebarExternalSqlWorkflow,
} from './sidebar/SidebarExternalSqlWorkflow';
export {
  buildSQLFileExecutionFooter,
  SQLFileExecutionProgressContent,
} from './sidebar/SidebarExternalSqlWorkflow';
export type {
  SQLFileExecutionProgressState,
  SQLFileExecutionStatus,
} from './sidebar/SidebarExternalSqlWorkflow';
import {
  V2_RAIL_UNGROUPED_CONNECTION_GROUP_ID,
  formatSidebarRowCount,
  hasSidebarLazyChildren,
  shouldClearSidebarActiveContextOnEmptySelect,
  shouldLoadSidebarNodeOnExpand,
  getV2RailConnectionGroupBadgeText,
  buildSidebarSelectedDisplayLabels,
  isEditableShortcutTarget,
  isSidebarTreeCopyShortcutKeyboardEvent,
  isSidebarTreeClearSelectionKeyboardEvent,
  isSidebarShortcutOverlayTarget,
  isSidebarTreeDdlShortcutNode,
  isSidebarTreeDesignShortcutNode,
  isSidebarTreeNewQueryShortcutNode,
  resolveSidebarNodeDisplayLabel,
  resolveSidebarObjectNameForContext,
  resolveSidebarTreeSelectState,
  isSidebarTablesObjectGroup,
  isSidebarTreeDoubleClickGesture,
  shouldToggleSidebarTreeNodeOnDoubleClick,
  shouldHandleSidebarTreeCopyShortcut,
  shouldHandleSidebarTreeShortcut,
  type V2ExplorerFilter,
} from './sidebar/sidebarHelpers';
// 重新导出，保持外部测试文件的 `from './Sidebar'` 兼容
export {
  V2_RAIL_UNGROUPED_CONNECTION_GROUP_ID,
  formatSidebarRowCount,
  hasSidebarLazyChildren,
  shouldClearSidebarActiveContextOnEmptySelect,
  shouldLoadSidebarNodeOnExpand,
  getV2RailConnectionGroupBadgeText,
  isV2SidebarObjectNode,
  resolveV2ObjectGroupTitle,
  resolveSidebarTableNameForCopy,
  parseV2CommandSearchQuery,
  buildSidebarSelectedDisplayLabels,
  isEditableShortcutTarget,
  isSidebarTreeCopyShortcutKeyboardEvent,
  isSidebarTreeClearSelectionKeyboardEvent,
  isSidebarShortcutOverlayTarget,
  isSidebarTreeDdlShortcutNode,
  isSidebarTreeDesignShortcutNode,
  isSidebarTreeNewQueryShortcutNode,
  isSidebarTreeMultiSelectMouseEvent,
  isSidebarTreeRangeSelectMouseEvent,
  resolveSidebarNodeDisplayLabel,
  resolveSidebarObjectNameForContext,
  resolveSidebarTreeSelectState,
  isSidebarTablesObjectGroup,
  isSidebarTreeDoubleClickGesture,
  shouldToggleSidebarTreeNodeOnDoubleClick,
  shouldHandleSidebarTreeCopyShortcut,
  shouldHandleSidebarTreeShortcut,
} from './sidebar/sidebarHelpers';
import SidebarDdlModal from './sidebar/SidebarDdlModal';
import {
  buildNewQueryTabFromSidebarNode,
  fetchTableDdlFromSidebarNode,
} from './sidebar/sidebarShortcutActions';
import React, { useEffect, useState, useMemo, useRef, useCallback, useDeferredValue } from 'react';
import { createPortal } from 'react-dom';
import { Tree, message, Dropdown, MenuProps, Input, Button, Form, Popover, Tooltip } from 'antd';
import Modal from './common/ResizableDraggableModal';
	import {
	  DatabaseOutlined,
	  TableOutlined,
	  ConsoleSqlOutlined,
  HddOutlined,
  FolderOutlined,
  FolderOpenOutlined,
  FileTextOutlined,
  CopyOutlined,
  ExportOutlined,
  FolderAddOutlined,
  SaveOutlined,
  EditOutlined,
  SearchOutlined,
  KeyOutlined,
  ThunderboltOutlined,
  UnorderedListOutlined,
  FunctionOutlined,
  LinkOutlined,
  FileAddOutlined,
  PlusOutlined,
  ReloadOutlined,
  SendOutlined,
  DeleteOutlined,
  DisconnectOutlined,
  CheckSquareOutlined,
  FilterOutlined,
  DashboardOutlined,
  WarningOutlined,
  MoreOutlined,
  ToolOutlined,
  SettingOutlined,
  NodeExpandOutlined,
  NodeCollapseOutlined,
  AimOutlined,
	} from '@ant-design/icons';
import {
    buildSidebarRootConnectionToken,
    buildSidebarRootTagToken,
    resolveSidebarRootOrderTokens,
    useStore,
} from '../store';
import { buildOverlayWorkbenchTheme } from '../utils/overlayWorkbenchTheme';
		import { SavedConnection, SavedQuery, ExternalSQLDirectory, ExternalSQLTreeEntry } from '../types';
import { getDbIcon } from './DatabaseIcons';
		import { ListSQLDirectory } from '../../wailsjs/go/app/App';
import { supportsTableTruncateAction } from './tableDataDangerActions';
  import { EventsOn } from '../../wailsjs/runtime/runtime';
  import { isMacLikePlatform, normalizeOpacityForPlatform } from '../utils/appearance';
import { useAutoFetchVisibility } from '../utils/autoFetchVisibility';
import { useResolvedDarkMode } from '../hooks/useResolvedDarkMode';
import FindInDatabaseModal from './FindInDatabaseModal';
import { buildRpcConnectionConfig } from '../utils/connectionRpcConfig';
import { resolveDataSourceType, getDataSourceCapabilities } from '../utils/dataSourceCapabilities';
import { isConnectionStructureEditRestricted } from '../utils/connectionReadOnly';
import { noAutoCapInputProps } from '../utils/inputAutoCap';
import { matchSidebarTreeMenuShortcut } from './sidebar/sidebarTreeMenuShortcuts';
import {
  resolveSidebarRuntimeDatabase,
} from '../utils/sidebarMetadata';
import {
    findSidebarNodePathByKey,
    findSidebarNodePathForLocate,
    doesSidebarSelectionMatchLocateTarget,
    findSidebarDatabasePathForLocate,
    normalizeSidebarLocateObjectRequest,
    normalizeSidebarLocateObjectRequestFromTab,
    resolveSidebarLocateTarget,
    type SidebarLocateTreeNodeLike,
} from '../utils/sidebarLocate';
import { resolveConnectionAccentColor, resolveConnectionIconType } from '../utils/connectionVisual';
import { buildJVMTabTitle } from '../utils/jvmRuntimePresentation';
import { buildJVMDiagnosticActionDescriptor, buildJVMMonitoringActionDescriptors } from '../utils/jvmSidebarActions';
import {
    buildBatchDatabaseExportWorkbenchTab,
    buildBatchTableExportWorkbenchTab,
} from '../utils/tableExportTab';
import { useExportProgressDialog } from './ExportProgressModal';
import { getShortcutDisplayLabel, getShortcutPlatform, isShortcutMatch, resolveShortcutBinding, resolveShortcutDisplay } from '../utils/shortcuts';
import { buildExternalSQLRootNode, type ExternalSQLTreeNode } from '../utils/externalSqlTree';
import { t } from '../i18n';
import {
  DEFAULT_MEMORY_SETTINGS,
  resolveEffectiveAppearanceValues,
  resolveMemoryPolicy,
  resolveSidebarDbCacheLimit,
} from '../utils/memoryPolicy';
import MessagePublishModal from './MessagePublishModal';
import {
  SIDEBAR_CONTEXT_MENU_FALLBACK_HEIGHT,
  SIDEBAR_CONTEXT_MENU_FALLBACK_WIDTH,
  resolveSidebarContextMenuPosition,
  type SearchScope,
} from './sidebarCoreUtils';
export { resolveSidebarContextMenuPosition } from './sidebarCoreUtils';
export type { ExternalSQLFileModalMode, SearchScope } from './sidebarCoreUtils';
import {
  buildSidebarTableChildrenForUi,
  buildV2RailConnectionGroups,
  buildV2SidebarTableSectionedChildren,
  estimateV2TreeHorizontalScrollWidth,
  filterV2CommandSearchTreeItems,
  filterV2ExplorerTreeByKind,
  V2_TREE_ITEM_HEIGHT,
  isSidebarTablePinned,
  normalizeSidebarTreeRelativeDropPosition,
  resolveSidebarConnectionIdFromKey,
  resolveSidebarDropInsertBefore,
  resolveSidebarDropNodeFromDomEvent,
  resolveSidebarDropTargetMetricsFromDomEvent,
  resolveSidebarDatabaseTreePruneKeys,
  resolveSidebarNodeConnectionId,
  resolveSidebarTagDropInsertBefore,
  resolveV2ActiveConnectionId,
  resolveV2CommandSearchPersistentFilter,
  shouldSkipSidebarLoadOnExpandWhileDragging,
  shouldSkipSidebarSelectWhileDragging,
  shouldCloseV2CommandSearchOnGlobalKey,
  shouldRunV2CommandSearchEnter,
  sortSidebarTableEntries,
  collectSidebarExpandableKeys,
  collectSidebarSubtreeKeys,
  collectVisibleSidebarTreeNodeKeys,
  flattenSidebarTreeKeysInExpandedOrder,
  isSidebarTreeNodeExpandable,
  resolveSidebarScrollContextCrumbs,
  type SidebarConnectionState,
  type SidebarTreeNode as TreeNode,
  type V2CommandSearchItem,
} from './sidebarV2Utils';

export {
  buildSidebarTableChildrenForUi,
  buildV2RailConnectionGroups,
  buildV2SidebarTableSectionedChildren,
  estimateV2TreeHorizontalScrollWidth,
  filterV2CommandSearchTreeItems,
  filterV2ExplorerTreeByKind,
  isSidebarTablePinned,
  normalizeSidebarTreeRelativeDropPosition,
  resolveSidebarConnectionIdFromKey,
  resolveSidebarDropInsertBefore,
  resolveSidebarDropNodeFromDomEvent,
  resolveSidebarDropTargetMetricsFromDomEvent,
  resolveSidebarDatabaseTreePruneKeys,
  resolveSidebarNodeConnectionId,
  resolveSidebarTagDropInsertBefore,
  resolveV2ActiveConnectionId,
  resolveV2CommandSearchPersistentFilter,
  shouldSkipSidebarLoadOnExpandWhileDragging,
  shouldSkipSidebarSelectWhileDragging,
  shouldCloseV2CommandSearchOnGlobalKey,
  shouldRunV2CommandSearchEnter,
  sortSidebarTableEntries,
  collectSidebarExpandableKeys,
  collectSidebarSubtreeKeys,
  collectVisibleSidebarTreeNodeKeys,
  flattenSidebarTreeKeysInExpandedOrder,
  isSidebarTreeNodeExpandable,
  resolveSidebarScrollContextCrumbs,
};
export type { V2CommandSearchItem, V2RailConnectionGroup } from './sidebarV2Utils';

const { Search } = Input;
const SIDEBAR_LOCATE_LOAD_WAIT_INTERVAL_MS = 50;
const SIDEBAR_LOCATE_LOAD_WAIT_ATTEMPTS = 160;
const NORMAL_SIDEBAR_CACHED_DATABASE_TREE_LIMIT = 12;

// resolveV2ObjectGroupTitle 已迁移到 ./sidebar/sidebarHelpers

// shouldLoadSidebarNodeOnExpand 已迁移到 ./sidebar/sidebarHelpers

// resolveSidebarTableNameForCopy 已迁移到 ./sidebar/sidebarHelpers

const buildConnectionRootQueryTabTitle = () => t('query.new');

const buildConnectionRootRedisCommandTabTitle = (redisDbLabel = 'db0') =>
  t('sidebar.tab.redis_command', { database: redisDbLabel });

const buildConnectionRootRedisMonitorTabTitle = (redisDbLabel = 'db0') =>
  t('sidebar.tab.redis_monitor', { database: redisDbLabel });

const buildConnectionReloadSignature = (conn?: SavedConnection | null): string => {
  if (!conn) return '';
  return JSON.stringify({
    config: conn.config || {},
    includeDatabases: conn.includeDatabases || [],
    includeRedisDatabases: conn.includeRedisDatabases || [],
  });
};

const isConnectionTreeKey = (key: React.Key, connectionId: string): boolean => {
  const text = String(key);
  return text === connectionId || text.startsWith(`${connectionId}-`);
};

const isPostgresSchemaDialect = (dialect: string): boolean => (
  ['postgres', 'kingbase', 'highgo', 'vastbase', 'opengauss'].includes(normalizeDriverType(dialect))
);

const isSavedQueryUnmatchedForConnectionIds = (query: SavedQuery, connectionIds: Set<string>): boolean => (
  query.bindingStatus === 'orphan' || !connectionIds.has(query.connectionId)
);

export const buildAllSavedQueriesTreeNode = (
  savedQueries: SavedQuery[],
  connections: SavedConnection[],
): TreeNode | null => {
  if (savedQueries.length === 0) {
      return null;
  }

  const connectionIds = new Set(connections.map((conn) => conn.id));
  const unmatchedSavedQueries = savedQueries.filter((query) => isSavedQueryUnmatchedForConnectionIds(query, connectionIds));
  const unmatchedIds = new Set(unmatchedSavedQueries.map((query) => query.id));
  const createQueryNode = (query: SavedQuery): TreeNode => ({
      title: query.name || t('sidebar.tree.untitled_query'),
      key: `all-saved-query-${query.id}`,
      icon: <FileTextOutlined />,
      type: 'saved-query',
      dataRef: query,
      isLeaf: true,
  });
  const buildDatabaseGroups = (queries: SavedQuery[], keyPrefix: string): TreeNode[] => {
      const groupedByDatabase = new Map<string, SavedQuery[]>();
      queries.forEach((query) => {
          const dbName = String(query.dbName || '').trim() || t('sidebar.tree.default_database');
          groupedByDatabase.set(dbName, [...(groupedByDatabase.get(dbName) || []), query]);
      });
      return Array.from(groupedByDatabase.entries()).map(([dbName, items]) => ({
          title: dbName,
          key: `${keyPrefix}-db-${encodeURIComponent(dbName)}`,
          icon: <DatabaseOutlined />,
          type: 'saved-query-group',
          selectable: false,
          isLeaf: false,
          children: items.map(createQueryNode),
      }));
  };

  const groupedByConnection = new Map<string, SavedQuery[]>();
  savedQueries.forEach((query) => {
      if (unmatchedIds.has(query.id)) {
          return;
      }
      groupedByConnection.set(query.connectionId, [
          ...(groupedByConnection.get(query.connectionId) || []),
          query,
      ]);
  });

  const children: TreeNode[] = [];
  connections.forEach((conn) => {
      const connectionQueries = groupedByConnection.get(conn.id);
      if (!connectionQueries || connectionQueries.length === 0) {
          return;
      }
      const iconType = resolveConnectionIconType(conn);
      const iconColor = resolveConnectionAccentColor(conn);
      children.push({
          title: conn.name || conn.id,
          key: `all-saved-queries-connection-${conn.id}`,
          icon: getDbIcon(iconType, iconColor, 22),
          type: 'saved-query-group',
          selectable: false,
          isLeaf: false,
          children: buildDatabaseGroups(connectionQueries, `all-saved-queries-connection-${conn.id}`),
      });
  });

  if (unmatchedSavedQueries.length > 0) {
      const groupedByOriginalConnection = new Map<string, SavedQuery[]>();
      unmatchedSavedQueries.forEach((query) => {
          const originalConnectionId = String(query.originalConnectionId || query.connectionId || t('sidebar.tree.unknown_connection')).trim() || t('sidebar.tree.unknown_connection');
          groupedByOriginalConnection.set(originalConnectionId, [
              ...(groupedByOriginalConnection.get(originalConnectionId) || []),
              query,
          ]);
      });
      children.push({
          title: t('sidebar.tree.unmatched_saved_queries'),
          key: 'all-saved-queries-unmatched',
          icon: <WarningOutlined />,
          type: 'saved-query-group',
          selectable: false,
          isLeaf: false,
          children: Array.from(groupedByOriginalConnection.entries()).map(([connectionLabel, items]) => ({
              title: connectionLabel,
              key: `all-saved-queries-unmatched-${encodeURIComponent(connectionLabel)}`,
              icon: <FolderOpenOutlined />,
              type: 'saved-query-group',
              selectable: false,
              isLeaf: false,
              children: buildDatabaseGroups(items, `all-saved-queries-unmatched-${encodeURIComponent(connectionLabel)}`),
          })),
      });
  }

  return {
      title: t('sidebar.tree.all_saved_queries'),
      key: 'all-saved-queries',
      icon: <FolderOpenOutlined />,
      type: 'all-saved-queries',
      isLeaf: false,
      selectable: false,
      children,
  };
};

const Sidebar: React.FC<{
  onCreateConnection?: () => void;
  onEditConnection?: (conn: SavedConnection) => void;
  onOpenTools?: () => void;
  onOpenSettings?: () => void;
  onToggleLogPanel?: () => void;
  sqlLogCount?: number;
  onFocusCommandSearch?: () => void;
}> = React.memo(({
  onCreateConnection,
  onEditConnection,
  onOpenTools,
  onOpenSettings,
  onToggleLogPanel,
  sqlLogCount = 0,
  onFocusCommandSearch,
}) => {
  const connections = useStore(state => state.connections);
  const savedQueries = useStore(state => state.savedQueries);
  const externalSQLDirectories = useStore(state => state.externalSQLDirectories);
  const saveQuery = useStore(state => state.saveQuery);
  const deleteQuery = useStore(state => state.deleteQuery);
  const saveExternalSQLDirectory = useStore(state => state.saveExternalSQLDirectory);
  const deleteExternalSQLDirectory = useStore(state => state.deleteExternalSQLDirectory);
  const addConnection = useStore(state => state.addConnection);
  const addTab = useStore(state => state.addTab);
  const updateQueryTabDraft = useStore(state => state.updateQueryTabDraft);
  const tabs = useStore(state => state.tabs);
  const activeTabId = useStore(state => state.activeTabId);
  const setActiveContext = useStore(state => state.setActiveContext);
  const removeConnection = useStore(state => state.removeConnection);
  const connectionTags = useStore(state => state.connectionTags);
  const sidebarRootOrder = useStore(state => state.sidebarRootOrder);
  const addConnectionTag = useStore(state => state.addConnectionTag);
  const updateConnectionTag = useStore(state => state.updateConnectionTag);
  const removeConnectionTag = useStore(state => state.removeConnectionTag);
  const moveConnectionToTag = useStore(state => state.moveConnectionToTag);
  const reorderConnections = useStore(state => state.reorderConnections);
  const reorderTags = useStore(state => state.reorderTags);
  const reorderSidebarRoot = useStore(state => state.reorderSidebarRoot);
  const closeTabsByConnection = useStore(state => state.closeTabsByConnection);
  const closeTabsByDatabase = useStore(state => state.closeTabsByDatabase);
  const appearance = useStore(state => state.appearance);
  const memorySettings = useStore(state => state.memorySettings) ?? DEFAULT_MEMORY_SETTINGS;
  const activeContext = useStore(state => state.activeContext);
  const tableAccessCount = useStore(state => state.tableAccessCount);
  const tableSortPreference = useStore(state => state.tableSortPreference);
  const pinnedSidebarTables = useStore(state => state.pinnedSidebarTables);
  const recordTableAccess = useStore(state => state.recordTableAccess);
  const setTableSortPreference = useStore(state => state.setTableSortPreference);
  const setSidebarTablePinned = useStore(state => state.setSidebarTablePinned);
  const addSqlLog = useStore(state => state.addSqlLog);
  const sqlLogs = useStore(state => state.sqlLogs) || [];
  const shortcutOptions = useStore(state => state.shortcutOptions);
  const languagePreference = useStore(state => state.languagePreference);
  const setAppearance = useStore(state => state.setAppearance);
  void languagePreference;
  const darkMode = useResolvedDarkMode();
  const resolvedAppearance = resolveEffectiveAppearanceValues(memorySettings, appearance);
  const opacity = normalizeOpacityForPlatform(resolvedAppearance.opacity);
  const { exportProgressModal, runExportWithProgress } = useExportProgressDialog();
  const disableLocalBackdropFilter = isMacLikePlatform();
  const autoFetchVisible = useAutoFetchVisibility();
  const activeShortcutPlatform = getShortcutPlatform(isMacLikePlatform());
  const openSettingsShortcutBinding = resolveShortcutBinding(shortcutOptions, 'openSettings', activeShortcutPlatform);
  const openSettingsShortcutLabel = openSettingsShortcutBinding.enabled && openSettingsShortcutBinding.combo
      ? getShortcutDisplayLabel(openSettingsShortcutBinding.combo, activeShortcutPlatform)
      : '';
  const focusSidebarSearchShortcut = resolveShortcutDisplay(shortcutOptions, 'focusSidebarSearch', activeShortcutPlatform);
  const focusSidebarSearchShortcutTokens = focusSidebarSearchShortcut === '-'
      ? []
      : focusSidebarSearchShortcut.match(/Ctrl|Alt|Shift|Esc|Space|[⌘⌃⌥⇧↵↑↓←→]|[^+]/g) ?? [];
  const memoryPolicy = useMemo(
    () => resolveMemoryPolicy(memorySettings, appearance),
    [appearance, memorySettings],
  );  const sidebarDbCacheLimit = resolveSidebarDbCacheLimit(memoryPolicy);
  const [treeData, setTreeData] = useState<TreeNode[]>([]);
  const activeTab = useMemo(() => tabs.find(tab => tab.id === activeTabId) || null, [tabs, activeTabId]);

  // Background Helper (Duplicate logic for now, ideally shared)
  const getBg = (darkHex: string) => {
      if (!darkMode) return `rgba(255, 255, 255, ${opacity})`;
      const hex = darkHex.replace('#', '');
      const r = parseInt(hex.substring(0, 2), 16);
      const g = parseInt(hex.substring(2, 4), 16);
      const b = parseInt(hex.substring(4, 6), 16);
      return `rgba(${r}, ${g}, ${b}, ${opacity})`;
  };
  const bgMain = getBg('#141414');
  const overlayTheme = useMemo(
      () => buildOverlayWorkbenchTheme(darkMode, { disableBackdropFilter: disableLocalBackdropFilter }),
      [darkMode, disableLocalBackdropFilter],
  );
  const modalPanelStyle = useMemo(() => ({
      background: overlayTheme.shellBg,
      border: overlayTheme.shellBorder,
      boxShadow: overlayTheme.shellShadow,
      backdropFilter: overlayTheme.shellBackdropFilter,
  }), [overlayTheme]);
  const modalSectionStyle = useMemo(() => ({
      padding: 14,
      borderRadius: 14,
      border: overlayTheme.sectionBorder,
      background: overlayTheme.sectionBg,
  }), [overlayTheme]);
  const modalScrollSectionStyle = useMemo(() => ({
      maxHeight: 400,
      overflow: 'auto' as const,
      border: overlayTheme.sectionBorder,
      borderRadius: 14,
      padding: 12,
      background: overlayTheme.sectionBg,
  }), [overlayTheme]);
  const modalHintTextStyle = useMemo(() => ({
      color: overlayTheme.mutedText,
      fontSize: 12,
      lineHeight: 1.6,
  }), [overlayTheme]);
  const renderSidebarModalTitle = (icon: React.ReactNode, title: string, description: string) => (
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
          <div style={{ width: 34, height: 34, borderRadius: 12, display: 'grid', placeItems: 'center', background: overlayTheme.iconBg, color: overlayTheme.iconColor, flexShrink: 0 }}>
              {icon}
          </div>
          <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 16, fontWeight: 700, color: overlayTheme.titleText }}>{title}</div>
              <div style={{ marginTop: 4, color: overlayTheme.mutedText, fontSize: 12, lineHeight: 1.6 }}>{description}</div>
          </div>
      </div>
  );
  const sidebarSearchMode = appearance.sidebarSearchMode ?? 'command';
  const sidebarRailShowLabels = appearance.sidebarRailShowLabels ?? true;
  const v2UseLegacySidebarFilter = sidebarSearchMode === 'filter';
  const v2CommandSearchPersistentFilterEnabled = appearance.commandSearchPersistentFilterEnabled === true;
  const v2PersistedSidebarFilter = appearance.sidebarPersistedFilter ?? '';
  const [searchValue, setSearchValue] = useState(v2PersistedSidebarFilter);
  const deferredSearchValue = useDeferredValue(searchValue);
  const [searchScopes, setSearchScopes] = useState<SearchScope[]>(['smart']);
  // 资源树固定展示全部对象类型，不再提供 All/Tables 等筛选 Tab
  const v2ExplorerFilter: V2ExplorerFilter = 'all';
  const [isSearchScopePopoverOpen, setIsSearchScopePopoverOpen] = useState(false);
  const searchInputRef = useRef<any>(null);
  const commandSearchInputRef = useRef<any>(null);
  const [isV2CommandSearchOpen, setIsV2CommandSearchOpen] = useState(false);
  const [v2CommandSearchValue, setV2CommandSearchValue] = useState('');
  const [v2CommandActiveIndex, setV2CommandActiveIndex] = useState(0);
  const [expandedKeys, setExpandedKeys] = useState<React.Key[]>([]);
  const [autoExpandParent, setAutoExpandParent] = useState(true);
  const [loadedKeys, setLoadedKeys] = useState<React.Key[]>([]);
  const [selectedKeys, setSelectedKeys] = useState<React.Key[]>([]);
  const [viewportVisibleKeys, setViewportVisibleKeys] = useState<string[]>([]);
  const selectedKeysRef = useRef<React.Key[]>([]);
  const selectedNodesRef = useRef<any[]>([]);
  const selectionAnchorKeyRef = useRef<React.Key | null>(null);
  const visibleTreeDataRef = useRef<TreeNode[]>([]);
  const viewportVisibleKeysRafRef = useRef(0);
  const sidebarTreeCopyHotkeyArmedAtRef = useRef(0);
  const sidebarDdlRequestSeqRef = useRef(0);
  const [sidebarDdlModalState, setSidebarDdlModalState] = useState({
    open: false,
    tableName: '',
    ddlText: '',
    ddlLoading: false,
  });
  const loadingNodesRef = useRef<Set<string>>(new Set());
  const databaseTreeTouchedAtRef = useRef<Record<string, number>>({});
  const pruneLoadedDatabaseTreesRef = useRef<() => void>(() => {});
  const treeClickGestureRef = useRef<{ key: string; at: number }>({ key: '', at: 0 });
  const treeExpandToggleGuardRef = useRef<{ key: string; at: number }>({ key: '', at: 0 });
  const pendingTreeScrollKeyRef = useRef('');
  const pendingTreeScrollAttemptRef = useRef(0);
  const pendingTreeScrollTimerRef = useRef<number | null>(null);
  const expandedKeysRef = useRef<React.Key[]>([]);
  const treeDragSelectSuppressUntilRef = useRef(0);
  const treeDragSelectionSnapshotRef = useRef<{
      selectedKeys: React.Key[];
      selectedNodes: any[];
      activeContext: { connectionId: string; dbName: string; tableName?: string } | null;
  }>({
      selectedKeys: [],
      selectedNodes: [],
      activeContext: null,
  });
  const connectionReloadSignaturesRef = useRef<Record<string, string>>({});
  const connectionIds = useMemo(() => connections.map((conn) => conn.id), [connections]);
  const connectionIdSet = useMemo(() => new Set(connectionIds), [connectionIds]);
  const unmatchedSavedQueries = useMemo(
      () => savedQueries.filter((query) => isSavedQueryUnmatchedForConnectionIds(query, connectionIdSet)),
      [connectionIdSet, savedQueries],
  );
  const allSavedQueriesNode = useMemo<TreeNode | null>(() => {
      return buildAllSavedQueriesTreeNode(savedQueries, connections);
  }, [connections, savedQueries]);
  const snapshotTreeSelectionBeforeDrag = useCallback(() => {
      treeDragSelectionSnapshotRef.current = {
          selectedKeys: [...selectedKeys],
          selectedNodes: [...selectedNodesRef.current],
          activeContext: activeContext ? { ...activeContext } : null,
      };
  }, [activeContext, selectedKeys]);

  const restoreTreeSelectionAfterDrag = useCallback(() => {
      const snapshot = treeDragSelectionSnapshotRef.current;
      treeDragSelectSuppressUntilRef.current = Date.now() + 1000;
      setSelectedKeys(snapshot.selectedKeys);
      selectedKeysRef.current = snapshot.selectedKeys;
      selectedNodesRef.current = snapshot.selectedNodes;
      setActiveContext(snapshot.activeContext);
  }, [setActiveContext]);

  const openV2CommandSearch = useCallback(() => {
      pruneLoadedDatabaseTreesRef.current();
      setIsV2CommandSearchOpen(true);
      setV2CommandActiveIndex(0);
  }, []);

  const commitV2CommandSearchPersistentFilter = useCallback((value = v2CommandSearchValue) => {
      if (!v2CommandSearchPersistentFilterEnabled) {
          return;
      }
      const nextFilter = value.trim();
      setSearchValue(nextFilter);
      if (nextFilter !== v2PersistedSidebarFilter) {
          setAppearance({ sidebarPersistedFilter: nextFilter });
      }
  }, [setAppearance, v2CommandSearchPersistentFilterEnabled, v2CommandSearchValue, v2PersistedSidebarFilter]);

  const closeV2CommandSearch = useCallback(() => {
      commitV2CommandSearchPersistentFilter();
      setIsV2CommandSearchOpen(false);
      setV2CommandSearchValue('');
      setV2CommandActiveIndex(0);
  }, [commitV2CommandSearchPersistentFilter]);

  useEffect(() => {
      setSearchValue(v2PersistedSidebarFilter);
  }, [v2PersistedSidebarFilter]);

  useEffect(() => {
      if (!v2UseLegacySidebarFilter) {
          return;
      }
      const nextFilter = searchValue.trim();
      if (nextFilter !== v2PersistedSidebarFilter) {
          setAppearance({ sidebarPersistedFilter: nextFilter });
      }
  }, [searchValue, setAppearance, v2PersistedSidebarFilter, v2UseLegacySidebarFilter]);

  const handleV2CommandSearchValueChange = useCallback((value: string) => {
      setV2CommandSearchValue(value);
  }, []);

  useEffect(() => {
      if (!v2CommandSearchPersistentFilterEnabled) {
          return;
      }
      if (!isV2CommandSearchOpen) {
          return;
      }
      const nextFilter = resolveV2CommandSearchPersistentFilter({
          commandSearchValue: v2CommandSearchValue,
          persistedFilter: v2PersistedSidebarFilter,
          enabled: v2CommandSearchPersistentFilterEnabled,
          isOpen: isV2CommandSearchOpen,
      });
      setSearchValue(nextFilter);
      const timer = window.setTimeout(() => {
          setAppearance({ sidebarPersistedFilter: nextFilter });
      }, 160);
      return () => window.clearTimeout(timer);
  }, [isV2CommandSearchOpen, setAppearance, v2CommandSearchPersistentFilterEnabled, v2CommandSearchValue, v2PersistedSidebarFilter]);

  const toggleV2CommandSearchPersistentFilter = useCallback((enabled: boolean) => {
      const nextFilter = enabled ? v2CommandSearchValue.trim() : '';
      setSearchValue(nextFilter);
      setAppearance({
          commandSearchPersistentFilterEnabled: enabled,
          sidebarPersistedFilter: nextFilter,
      });
      message.success(
          enabled
              ? t('sidebar.message.sidebar_filter_sync_enabled')
              : t('sidebar.message.sidebar_filter_sync_disabled'),
      );
  }, [setAppearance, v2CommandSearchValue]);

  const resetV2SidebarFilter = useCallback(() => {
      setSearchValue('');
      setAppearance({
          commandSearchPersistentFilterEnabled: false,
          sidebarPersistedFilter: '',
      });
      message.success(t('sidebar.message.sidebar_filter_reset'));
  }, [setAppearance]);
  
  // Virtual Scroll State
  const [treeHeight, setTreeHeight] = useState(500);
  const [treeViewportWidth, setTreeViewportWidth] = useState(0);
  const treeContainerRef = useRef<HTMLDivElement>(null);
  const treeRef = useRef<any>(null);

  useEffect(() => {
      selectedKeysRef.current = selectedKeys;
  }, [selectedKeys]);

  useEffect(() => {
      expandedKeysRef.current = expandedKeys;
  }, [expandedKeys]);

  const focusSidebarTreeContainer = useCallback(() => {
      treeContainerRef.current?.focus?.();
  }, []);

  const markSidebarTreeInteraction = useCallback((options?: { focus?: boolean }) => {
      sidebarTreeCopyHotkeyArmedAtRef.current = Date.now();
      if (options?.focus === false) {
          return;
      }
      const root = treeContainerRef.current;
      // 已在树内聚焦时不要重复 focus，避免打断双击手势（WebView 下尤为明显）
      if (root && typeof document !== 'undefined' && root.contains(document.activeElement)) {
          return;
      }
      focusSidebarTreeContainer();
  }, [focusSidebarTreeContainer]);
  const treeDataRef = useRef<TreeNode[]>([]);
  const externalSQLDirectoryTreesRef = useRef<Record<string, ExternalSQLTreeEntry[]>>({});
  const findTreeNodeByKeyRef = useRef<(nodes: TreeNode[], targetKey: React.Key) => TreeNode | null>(() => null);
  const expandConnectionFromRailRef = useRef<(connectionId: string) => void>(() => {});
  useEffect(() => {
      treeDataRef.current = treeData;
  }, [treeData]);

  useEffect(() => {
      if (!treeContainerRef.current) return;
      const resizeObserver = new ResizeObserver(entries => {
          for (let entry of entries) {
              const nextHeight = Math.round(entry.contentRect.height);
              const nextWidth = Math.round(entry.contentRect.width);
              setTreeHeight((prev) => (prev === nextHeight ? prev : nextHeight));
              setTreeViewportWidth((prev) => (prev === nextWidth ? prev : nextWidth));
          }
      });
      resizeObserver.observe(treeContainerRef.current);
      return () => resizeObserver.disconnect();
  }, []);

  useEffect(() => {
      const handleFocusSidebarSearch = () => {
          if (!v2UseLegacySidebarFilter) {
              openV2CommandSearch();
              return;
          }
          const inputEl = searchInputRef.current?.input as HTMLInputElement | undefined;
          if (!inputEl) {
              return;
          }
          inputEl.focus();
          inputEl.select();
      };
      window.addEventListener('PinkHunkDB:focus-sidebar-search', handleFocusSidebarSearch as EventListener);
      return () => {
          window.removeEventListener('PinkHunkDB:focus-sidebar-search', handleFocusSidebarSearch as EventListener);
      };
  }, [openV2CommandSearch, v2UseLegacySidebarFilter]);

  useEffect(() => {
      if (!isV2CommandSearchOpen) return;
      const timer = window.setTimeout(() => {
          const inputEl = commandSearchInputRef.current?.input as HTMLInputElement | undefined;
          inputEl?.focus();
          inputEl?.select();
      }, 0);
      return () => window.clearTimeout(timer);
  }, [isV2CommandSearchOpen]);

  useEffect(() => {
      if (!isV2CommandSearchOpen) return;
      const handleV2CommandSearchGlobalKeyDown = (event: KeyboardEvent) => {
          if (!shouldCloseV2CommandSearchOnGlobalKey({ key: event.key, isOpen: isV2CommandSearchOpen })) {
              return;
          }
          event.preventDefault();
          event.stopPropagation();
          closeV2CommandSearch();
      };
      window.addEventListener('keydown', handleV2CommandSearchGlobalKeyDown, true);
      return () => window.removeEventListener('keydown', handleV2CommandSearchGlobalKeyDown, true);
  }, [closeV2CommandSearch, isV2CommandSearchOpen]);
  
  // Connection Status State: key -> 'loading' | 'success' | 'error'
  const [connectionStates, setConnectionStates] = useState<Record<string, SidebarConnectionState>>({});
  const [isTreeDragging, setIsTreeDragging] = useState(false);

  // Create Database Modal
  const [isCreateDbModalOpen, setIsCreateDbModalOpen] = useState(false);
  const [createDbForm] = Form.useForm();
  const [targetConnection, setTargetConnection] = useState<any>(null);
  const [isCreateSchemaModalOpen, setIsCreateSchemaModalOpen] = useState(false);
  const [createSchemaForm] = Form.useForm();
  const [createSchemaTarget, setCreateSchemaTarget] = useState<any>(null);
  const [isRenameSchemaModalOpen, setIsRenameSchemaModalOpen] = useState(false);
  const [renameSchemaForm] = Form.useForm();
  const [renameSchemaTarget, setRenameSchemaTarget] = useState<any>(null);
  const [isRenameDbModalOpen, setIsRenameDbModalOpen] = useState(false);
  const [renameDbForm] = Form.useForm();
  const [renameDbTarget, setRenameDbTarget] = useState<any>(null);
  const [isRenameTableModalOpen, setIsRenameTableModalOpen] = useState(false);
  const [renameTableForm] = Form.useForm();
  const [renameTableTarget, setRenameTableTarget] = useState<any>(null);
  const [messagePublishTarget, setMessagePublishTarget] = useState<SidebarMessagePublishTarget | null>(null);
  const [isRenameViewModalOpen, setIsRenameViewModalOpen] = useState(false);
  const [renameViewForm] = Form.useForm();
  const [renameViewTarget, setRenameViewTarget] = useState<any>(null);
  const [isRenameSavedQueryModalOpen, setIsRenameSavedQueryModalOpen] = useState(false);
  const [renameSavedQueryForm] = Form.useForm();
  const [renameSavedQueryTarget, setRenameSavedQueryTarget] = useState<SavedQuery | null>(null);
  // Connection Tag Modals
  const [isCreateTagModalOpen, setIsCreateTagModalOpen] = useState(false);
  const [createTagForm] = Form.useForm();

  const {
      isBatchModalOpen,
      setIsBatchModalOpen,
      batchTables,
      checkedTableKeys,
      setCheckedTableKeys,
      selectedConnection,
      selectedDatabase,
      availableDatabases,
      batchFilterKeyword,
      setBatchFilterKeyword,
      batchFilterType,
      setBatchFilterType,
      batchSelectionScope,
      setBatchSelectionScope,
      filteredBatchObjects,
      groupedBatchObjects,
      selectionScopeTargetKeys,
      isBatchDbModalOpen,
      setIsBatchDbModalOpen,
      batchDatabases,
      checkedDbKeys,
      setCheckedDbKeys,
      selectedDbConnection,
      handleExportDatabaseSQL,
      handleExportSchemaSQL,
      openBatchOperationModal,
      openBatchTableExportWorkbench,
      handleConnectionChange,
      handleDatabaseChange,
      handleBatchExport,
      handleBatchClear,
      handleCheckAll,
      handleInvertSelection,
      openBatchDatabaseModal,
      openBatchDatabaseExportWorkbench,
      handleDbConnectionChange,
      handleBatchDbExport,
      handleCheckAllDb,
      handleInvertSelectionDb,
  } = useSidebarBatchExport({
      connections,
      selectedNodesRef,
      addTab,
      addSqlLog,
  });
  // Find in Database Modal
  const [findInDbContext, setFindInDbContext] = useState<{ open: boolean; connectionId: string; dbName: string }>({ open: false, connectionId: '', dbName: '' });

  useEffect(() => {
      if (!autoFetchVisible) {
          return;
      }

      expandedKeys.forEach(key => {
          const node = findTreeNodeByKey(treeData, key);
          if (node && node.type === 'database') {
              loadTables(node);
          }
      });
  }, [autoFetchVisible, savedQueries]);

  useEffect(() => {
    const previousSignatures = connectionReloadSignaturesRef.current;
    const nextSignatures: Record<string, string> = {};
    const staleConnectionIds = new Set<string>();

    connections.forEach((conn) => {
      const signature = buildConnectionReloadSignature(conn);
      nextSignatures[conn.id] = signature;
      if (previousSignatures[conn.id] && previousSignatures[conn.id] !== signature) {
        staleConnectionIds.add(conn.id);
      }
    });
    connectionReloadSignaturesRef.current = nextSignatures;

    if (staleConnectionIds.size > 0) {
      const staleIds = Array.from(staleConnectionIds);
      setLoadedKeys((prev) =>
        prev.filter((key) => !staleIds.some((id) => isConnectionTreeKey(key, id))),
      );
      setExpandedKeys((prev) =>
        prev.filter((key) => !staleIds.some((id) => isConnectionTreeKey(key, id))),
      );
      setConnectionStates((prev) => {
        const next = { ...prev };
        staleIds.forEach((id) => {
          Object.keys(next).forEach((key) => {
            if (isConnectionTreeKey(key, id)) {
              delete next[key];
            }
          });
        });
        return next;
      });
      staleIds.forEach((id) => {
        Array.from(loadingNodesRef.current).forEach((key) => {
          if (key === `dbs-${id}` || key.startsWith(`tables-${id}-`)) {
            loadingNodesRef.current.delete(key);
          }
        });
      });
    }

    setTreeData((prev) => {
      const prevMap = new Map<string, TreeNode>();

      // We need to recursively extract connections from old tag structures
      // so if a user expands a connection that was tagged, the state remains
      const recurseCollect = (nodes: TreeNode[]) => {
          nodes.forEach((node) => {
            if (node.type === 'tag') {
               if (node.children) recurseCollect(node.children);
            } else if (node.type === 'connection') {
               prevMap.set(String(node.key), node);
            }
          });
      };
      recurseCollect(prev);

      const buildConnectionNode = (conn: SavedConnection): TreeNode => {
        const existing = prevMap.get(conn.id);
        const iconType = resolveConnectionIconType(conn);
        const iconColor = resolveConnectionAccentColor(conn);
        const preserveChildren = existing && !staleConnectionIds.has(conn.id);
        return {
          title: conn.name,
          key: conn.id,
          icon: getDbIcon(iconType, iconColor, 22),
          type: 'connection',
          dataRef: conn,
          isLeaf: false,
          children: preserveChildren ? existing.children : undefined,
        } as TreeNode;
      };

      const taggedConnIds = new Set<string>();
      const tagNodesById = new Map<string, TreeNode>();
      connectionTags.forEach((tag) => {
        tag.connectionIds.forEach(id => taggedConnIds.add(id));
        tagNodesById.set(tag.id, {
          title: tag.name,
          key: `tag-${tag.id}`,
          icon: (
            <span
              className="gn-v2-tree-folder-icon"
              data-sidebar-tree-folder-icon="true"
            >
              <FolderOutlined />
            </span>
          ),
          type: 'tag',
          dataRef: tag,
          isLeaf: false,
          children: tag.connectionIds
            .map(cid => connections.find(c => c.id === cid))
            .filter(Boolean)
            .map(conn => buildConnectionNode(conn!)),
        } as TreeNode);
      });

      const ungroupedNodesById = new Map<string, TreeNode>();
      connections
        .filter(c => !taggedConnIds.has(c.id))
        .forEach((conn) => {
          ungroupedNodesById.set(conn.id, buildConnectionNode(conn));
        });

      const orderedRootTokens = resolveSidebarRootOrderTokens(
        sidebarRootOrder,
        connectionTags,
        connections,
      );
      const orderedNodes: TreeNode[] = [];
      orderedRootTokens.forEach((token) => {
        if (token.startsWith('tag:')) {
          const tagNode = tagNodesById.get(token.slice('tag:'.length));
          if (!tagNode) return;
          orderedNodes.push(tagNode);
          tagNodesById.delete(token.slice('tag:'.length));
          return;
        }
        if (token.startsWith('connection:')) {
          const connectionNode = ungroupedNodesById.get(token.slice('connection:'.length));
          if (!connectionNode) return;
          orderedNodes.push(connectionNode);
          ungroupedNodesById.delete(token.slice('connection:'.length));
        }
      });

      orderedNodes.push(...Array.from(tagNodesById.values()));
      orderedNodes.push(...Array.from(ungroupedNodesById.values()));
      if (allSavedQueriesNode) {
        orderedNodes.push(allSavedQueriesNode);
      }
      const externalSQLRootNode = prev.find((node) => node.type === 'external-sql-root');
      return externalSQLRootNode ? [...orderedNodes, externalSQLRootNode] : orderedNodes;
    });
  }, [connections, connectionTags, sidebarRootOrder, allSavedQueriesNode]);

  const handleDuplicateConnection = async (conn: SavedConnection) => {
    if (!conn?.id) return;

    const backendApp = (window as any).go?.app?.App;
    if (typeof backendApp?.DuplicateConnection !== 'function') {
      message.error(t('connection.sidebar.duplicate.backendUnavailable'));
      return;
    }

    try {
      const duplicatedConnection = await backendApp.DuplicateConnection(conn.id);
      if (!duplicatedConnection) {
        throw new Error(t('connection.sidebar.duplicate.noResult'));
      }
      addConnection(duplicatedConnection);
      message.success(t('connection.sidebar.duplicate.success', {
        name: duplicatedConnection.name,
      }));
    } catch (error: any) {
      message.error(error?.message || t('connection.sidebar.duplicate.failureFallback'));
    }
  };
  const updateTreeData = (list: TreeNode[], key: React.Key, children: TreeNode[] | undefined): TreeNode[] => {
    return list.map(node => {
      if (node.key === key) {
        return { ...node, children };
      }
      if (node.children) {
        return { ...node, children: updateTreeData(node.children, key, children) };
      }
      return node;
    });
  };

  const findTreeNodeByKey = (nodes: TreeNode[], targetKey: React.Key): TreeNode | null => {
    for (const node of nodes) {
      if (node.key === targetKey) {
        return node;
      }
      if (node.children) {
        const child = findTreeNodeByKey(node.children, targetKey);
        if (child) {
          return child;
        }
      }
    }
    return null;
  };

  findTreeNodeByKeyRef.current = findTreeNodeByKey;

  const replaceTreeNodeChildren = (key: React.Key, children: TreeNode[] | undefined): TreeNode[] => {
      const nextTreeData = updateTreeData(treeDataRef.current, key, children);
      treeDataRef.current = nextTreeData;
      setTreeData(nextTreeData);
      return nextTreeData;
  };

  const clearTreeNodeChildrenByKeys = useCallback((keysToClear: string[]) => {
      const keysToClearSet = new Set(keysToClear.map((key) => String(key || '').trim()).filter(Boolean));
      if (keysToClearSet.size === 0) {
          return;
      }

      const clearChildren = (nodes: TreeNode[]): TreeNode[] => (
          nodes.map((node) => {
              const nodeKey = String(node.key || '').trim();
              if (keysToClearSet.has(nodeKey)) {
                  return { ...node, children: undefined };
              }
              if (node.children?.length) {
                  return { ...node, children: clearChildren(node.children) };
              }
              return node;
          })
      );

      setTreeData((prev) => {
          const nextTreeData = clearChildren(prev);
          treeDataRef.current = nextTreeData;
          return nextTreeData;
      });
      setLoadedKeys((prev) => prev.filter((key) => !keysToClearSet.has(String(key))));
      keysToClearSet.forEach((key) => {
          delete databaseTreeTouchedAtRef.current[key];
      });
  }, []);

  const pruneLoadedDatabaseTrees = useCallback(() => {
      const activeDatabaseKey = activeContext?.connectionId && activeContext?.dbName
          ? `${activeContext.connectionId}-${activeContext.dbName}`
          : '';
      const keysToClear = resolveSidebarDatabaseTreePruneKeys({
          treeData: treeDataRef.current,
          expandedKeys,
          selectedKeys,
          activeDatabaseKey,
          touchedAtByDatabaseKey: databaseTreeTouchedAtRef.current,
          maxLoadedDatabases: sidebarDbCacheLimit,
      });
      if (keysToClear.length === 0) {
          return;
      }
      clearTreeNodeChildrenByKeys(keysToClear);
  }, [activeContext?.connectionId, activeContext?.dbName, clearTreeNodeChildrenByKeys, expandedKeys, selectedKeys, sidebarDbCacheLimit]);
  pruneLoadedDatabaseTreesRef.current = pruneLoadedDatabaseTrees;

  useEffect(() => {
      if (!memoryPolicy.effectiveLowMemoryMode) {
          return;
      }
      const idleMinutes = memorySettings.advanced.sidebarIdleReleaseMinutes;
      if (!Number.isFinite(idleMinutes) || idleMinutes <= 0) {
          return;
      }

      let idleTimer: ReturnType<typeof setTimeout> | null = null;
      const releaseIdleSidebarTrees = () => {
          const protectedKeys = new Set<string>();
          if (activeContext?.connectionId) {
              protectedKeys.add(activeContext.connectionId);
          }
          if (activeContext?.connectionId && activeContext?.dbName) {
              protectedKeys.add(`${activeContext.connectionId}-${activeContext.dbName}`);
          }
          setExpandedKeys((prev) => prev.filter((key) => protectedKeys.has(String(key))));
          pruneLoadedDatabaseTreesRef.current();
      };
      const resetIdleTimer = () => {
          if (idleTimer) {
              clearTimeout(idleTimer);
          }
          idleTimer = setTimeout(releaseIdleSidebarTrees, idleMinutes * 60 * 1000);
      };

      resetIdleTimer();
      const activityEvents: Array<keyof WindowEventMap> = ['mousemove', 'keydown', 'mousedown', 'wheel', 'touchstart'];
      activityEvents.forEach((eventName) => {
          window.addEventListener(eventName, resetIdleTimer, { passive: true });
      });
      return () => {
          if (idleTimer) {
              clearTimeout(idleTimer);
          }
          activityEvents.forEach((eventName) => {
              window.removeEventListener(eventName, resetIdleTimer);
          });
      };
  }, [
      activeContext?.connectionId,
      activeContext?.dbName,
      memoryPolicy.effectiveLowMemoryMode,
      memorySettings.advanced.sidebarIdleReleaseMinutes,
  ]);

  useEffect(() => {
      if (!memoryPolicy.effectiveLowMemoryMode) {
          return;
      }
      pruneLoadedDatabaseTreesRef.current();
  }, [memoryPolicy.effectiveLowMemoryMode, sidebarDbCacheLimit]);

  const mergeExpandedTreeKeys = (requiredKeys: React.Key[]) => {
      setExpandedKeys(prev => {
          const merged = [...prev];
          requiredKeys.forEach(key => {
              if (!merged.includes(key)) merged.push(key);
          });
          return merged;
      });
      setAutoExpandParent(true);
  };

  const isSidebarTreeKeyInViewport = (targetKey: string): boolean => {
      const root = treeContainerRef.current;
      if (!root || !targetKey) return false;
      const selectedNodes = root.querySelectorAll('.ant-tree-treenode-selected');
      for (const node of Array.from(selectedNodes)) {
          const keyEl = (node as HTMLElement).querySelector('[data-sidebar-node-key]') as HTMLElement | null;
          if (String(keyEl?.getAttribute('data-sidebar-node-key') || '').trim() !== targetKey) {
              continue;
          }
          const holder = root.querySelector('.ant-tree-list-holder') as HTMLElement | null;
          const viewport = holder || root;
          const viewportRect = viewport.getBoundingClientRect();
          const nodeRect = (node as HTMLElement).getBoundingClientRect();
          return nodeRect.bottom > viewportRect.top + 1 && nodeRect.top < viewportRect.bottom - 1;
      }
      return false;
  };

  const flushPendingSidebarTreeScroll = useCallback(() => {
      if (typeof window === 'undefined') return;
      if (pendingTreeScrollTimerRef.current !== null) {
          window.clearTimeout(pendingTreeScrollTimerRef.current);
          pendingTreeScrollTimerRef.current = null;
      }
      const targetKey = pendingTreeScrollKeyRef.current;
      if (!targetKey) return;

      const nodeInTree = findTreeNodeByKeyRef.current(visibleTreeDataRef.current, targetKey)
          || findTreeNodeByKeyRef.current(treeDataRef.current, targetKey);
      if (!nodeInTree) {
          if (pendingTreeScrollAttemptRef.current < 40) {
              pendingTreeScrollAttemptRef.current += 1;
              pendingTreeScrollTimerRef.current = window.setTimeout(() => {
                  pendingTreeScrollTimerRef.current = null;
                  flushPendingSidebarTreeScroll();
              }, 50);
          }
          return;
      }

      // expand 后的虚拟列表往往要一两帧才有目标 key；强制 align=top，避免 auto 在“尚未挂载”时误判已可见。
      treeRef.current?.scrollTo?.({ key: targetKey, align: 'top' });

      const runAfterFrame = typeof window.requestAnimationFrame === 'function'
          ? window.requestAnimationFrame.bind(window)
          : (callback: FrameRequestCallback) => window.setTimeout(() => callback(Date.now()), 0);

      runAfterFrame(() => {
          if (pendingTreeScrollKeyRef.current !== targetKey) return;
          if (isSidebarTreeKeyInViewport(targetKey)) {
              pendingTreeScrollKeyRef.current = '';
              pendingTreeScrollAttemptRef.current = 0;
              return;
          }
          const selectedNodes = treeContainerRef.current?.querySelectorAll('.ant-tree-treenode-selected');
          if (selectedNodes) {
              for (const node of Array.from(selectedNodes)) {
                  const keyEl = (node as HTMLElement).querySelector('[data-sidebar-node-key]') as HTMLElement | null;
                  if (String(keyEl?.getAttribute('data-sidebar-node-key') || '').trim() !== targetKey) {
                      continue;
                  }
                  (node as HTMLElement).scrollIntoView?.({ block: 'center', inline: 'nearest' });
                  break;
              }
          }
          if (isSidebarTreeKeyInViewport(targetKey)) {
              pendingTreeScrollKeyRef.current = '';
              pendingTreeScrollAttemptRef.current = 0;
              return;
          }
          if (pendingTreeScrollAttemptRef.current < 40) {
              pendingTreeScrollAttemptRef.current += 1;
              pendingTreeScrollTimerRef.current = window.setTimeout(() => {
                  pendingTreeScrollTimerRef.current = null;
                  flushPendingSidebarTreeScroll();
              }, 50);
          }
      });
  }, []);

  const scrollSidebarTreeToKey = (key: React.Key) => {
      const targetKey = String(key ?? '').trim();
      if (!targetKey) return;
      pendingTreeScrollKeyRef.current = targetKey;
      pendingTreeScrollAttemptRef.current = 0;
      const runAfterFrame = typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function'
          ? window.requestAnimationFrame.bind(window)
          : (callback: FrameRequestCallback) => window.setTimeout(() => callback(Date.now()), 0);
      runAfterFrame(() => {
          runAfterFrame(() => {
              flushPendingSidebarTreeScroll();
          });
      });
  };

  const decorateExternalSQLTreeNode = (node: ExternalSQLTreeNode): TreeNode => {
    const icon = (() => {
      switch (node.type) {
        case 'external-sql-root':
          return <FolderOpenOutlined />;
        case 'external-sql-directory':
          return <HddOutlined />;
        case 'external-sql-folder':
          return <FolderOutlined />;
        default:
          return <FileTextOutlined />;
      }
    })();

    return {
      ...node,
      icon,
      children: node.children?.map((child) => decorateExternalSQLTreeNode(child)),
    };
  };

  const buildExternalSQLRootTreeNode = useCallback((
      directories: ExternalSQLDirectory[] = externalSQLDirectories,
      directoryTrees: Record<string, ExternalSQLTreeEntry[]> = externalSQLDirectoryTreesRef.current,
  ): TreeNode => decorateExternalSQLTreeNode(buildExternalSQLRootNode({
      directories,
      directoryTrees,
  })), [externalSQLDirectories]);

  const refreshGlobalExternalSQLRootNode = useCallback(async (
      showSuccess = false,
      directoriesOverride?: ExternalSQLDirectory[],
  ) => {
      const targetDirectories = directoriesOverride || externalSQLDirectories;
      const directoryTrees: Record<string, ExternalSQLTreeEntry[]> = {};
      await Promise.all(targetDirectories.map(async (directory) => {
          const directoryRes = await ListSQLDirectory(directory.path);
          if (!directoryRes.success) {
              message.warning({
                  key: `external-sql-${directory.id}`,
                  content: t('sidebar.message.external_sql_directory_read_failed', {
                      name: directory.name,
                      error: directoryRes.message,
                  }),
              });
              directoryTrees[directory.id] = [];
              return;
          }
          directoryTrees[directory.id] = Array.isArray(directoryRes.data)
              ? directoryRes.data as ExternalSQLTreeEntry[]
              : [];
      }));
      externalSQLDirectoryTreesRef.current = directoryTrees;
      const rootNode = buildExternalSQLRootTreeNode(targetDirectories, directoryTrees);
      setTreeData((prev) => {
          const withoutExternalRoot = prev.filter((node) => node.type !== 'external-sql-root');
          const nextTreeData = [...withoutExternalRoot, rootNode];
          treeDataRef.current = nextTreeData;
          return nextTreeData;
      });
      if (showSuccess) {
          message.success(t('sidebar.message.external_sql_directory_refreshed'));
      }
  }, [buildExternalSQLRootTreeNode, externalSQLDirectories]);

  useEffect(() => {
      void refreshGlobalExternalSQLRootNode(false);
  }, [refreshGlobalExternalSQLRootNode]);

  const {
      handleRunSQLFile,
      handleOpenSQLFileFromToolbar,
      openExternalSQLFile,
      openCreateExternalSQLFileModal,
      openRenameExternalSQLFileModal,
      openCreateExternalSQLDirectoryModal,
      openRenameExternalSQLDirectoryModal,
      handleDeleteExternalSQLFile,
      handleDeleteExternalSQLDirectory,
      handleAddExternalSQLDirectory,
      handleRemoveExternalSQLDirectory,
      handleRefreshExternalSQLDirectory,
      externalSQLFileModalProps,
      sqlFileExecutionModalProps,
  } = useSidebarExternalSqlWorkflow({
      connections,
      externalSQLDirectories,
      activeTab,
      connectionIds,
      selectedNodesRef,
      addTab,
      saveExternalSQLDirectory,
      deleteExternalSQLDirectory,
      refreshGlobalExternalSQLRootNode,
      setExpandedKeys,
      setAutoExpandParent,
      getActiveContext: () => useStore.getState().activeContext,
  });

  const getNodeDatabaseContext = (node: any): { connectionId: string; dbName: string; dbNodeKey: string } | null => {
    if (!node) return null;
    if (node.type === 'database') {
      return {
        connectionId: String(node?.dataRef?.id || '').trim(),
        dbName: String(node?.dataRef?.dbName || '').trim(),
        dbNodeKey: String(node.key || '').trim(),
      };
    }

    if (
      node.type === 'external-sql-root'
      || node.type === 'external-sql-directory'
      || node.type === 'external-sql-folder'
      || node.type === 'external-sql-file'
    ) {
      return {
        connectionId: String(node?.dataRef?.connectionId || '').trim(),
        dbName: String(node?.dataRef?.dbName || '').trim(),
        dbNodeKey: String(node?.dataRef?.dbNodeKey || '').trim(),
      };
    }

    return null;
  };

  const locateObjectInSidebarRef = useRef<(detail: unknown) => Promise<boolean>>(async () => false);

  const waitForSidebarLoadKey = async (loadKey: string): Promise<boolean> => {
      for (let attempt = 0; attempt < SIDEBAR_LOCATE_LOAD_WAIT_ATTEMPTS && loadingNodesRef.current.has(loadKey); attempt += 1) {
          await new Promise(resolve => window.setTimeout(resolve, SIDEBAR_LOCATE_LOAD_WAIT_INTERVAL_MS));
      }
      return !loadingNodesRef.current.has(loadKey);
  };

  const locateObjectInSidebar = async (detail: unknown): Promise<boolean> => {
      const silent = typeof detail === 'object'
          && detail !== null
          && 'silent' in detail
          && Boolean((detail as { silent?: boolean }).silent);
      const notifyWarning = (content: string) => {
          if (!silent) {
              message.warning(content);
          }
      };
      const notifyInfo = (content: string) => {
          if (!silent) {
              message.info(content);
          }
      };
      const request = normalizeSidebarLocateObjectRequest(detail);
      if (!request) {
          notifyWarning(t('sidebar.message.locate_current_table_unavailable'));
          return false;
      }

      if (request.objectGroup === 'externalSqlFiles') {
          await refreshGlobalExternalSQLRootNode(false);
          const target = resolveSidebarLocateTarget(request, { groupBySchema: false });
          const path = findSidebarNodePathForLocate(treeDataRef.current as SidebarLocateTreeNodeLike[], target);
          if (!path) {
              notifyWarning(t('sidebar.message.locate_external_sql_file_not_found', { path: request.filePath }));
              return false;
          }
          const targetKey = path[path.length - 1];
          const targetNode = findTreeNodeByKey(treeDataRef.current, targetKey);
          setSearchValue('');
          mergeExpandedTreeKeys(path.slice(0, -1));
          setSelectedKeys([targetKey]);
          selectedKeysRef.current = [targetKey];
          selectedNodesRef.current = targetNode ? [targetNode] : [];
          const connectionId = String(request.connectionId || activeContext?.connectionId || activeTab?.connectionId || '').trim();
          const dbName = String(request.dbName || activeContext?.dbName || activeTab?.dbName || '').trim();
          if (connectionId) {
              setActiveContext({ connectionId, dbName });
          }
          scrollSidebarTreeToKey(targetKey);
          return true;
      }

      if (request.objectGroup === 'database') {
          const conn = connections.find(item => item.id === request.connectionId);
          if (!conn) {
              notifyWarning(t('sidebar.message.locate_connection_not_found_for_object'));
              return false;
          }

          const target = resolveSidebarLocateTarget(request, { groupBySchema: false });
          if (doesSidebarSelectionMatchLocateTarget(
              selectedKeysRef.current,
              treeDataRef.current as SidebarLocateTreeNodeLike[],
              target,
          )) {
              setActiveContext({ connectionId: request.connectionId, dbName: request.dbName });
              return true;
          }
          const dbLoadKey = `dbs-${request.connectionId}`;
          let path = findSidebarDatabasePathForLocate(treeDataRef.current as SidebarLocateTreeNodeLike[], target);
          if (!path) {
              const connectionNode = findTreeNodeByKey(treeDataRef.current, target.connectionKey);
              if (!connectionNode) {
                  notifyWarning(t('sidebar.message.locate_connection_not_in_tree'));
                  return false;
              }
              if (loadingNodesRef.current.has(dbLoadKey)) {
                  const loaded = await waitForSidebarLoadKey(dbLoadKey);
                  if (!loaded) {
                      notifyInfo(t('sidebar.message.locate_database_loading', { database: request.dbName }));
                      return false;
                  }
              } else {
                  await loadDatabases(connectionNode);
              }
          }

          path = findSidebarDatabasePathForLocate(treeDataRef.current as SidebarLocateTreeNodeLike[], target);
          if (!path) {
              notifyWarning(t('sidebar.message.locate_database_not_found', { database: request.dbName }));
              return false;
          }

          const targetKey = path[path.length - 1];
          const targetNode = findTreeNodeByKey(treeDataRef.current, targetKey);
          setSearchValue('');
          mergeExpandedTreeKeys(path.slice(0, -1));
          setSelectedKeys([targetKey]);
          selectedKeysRef.current = [targetKey];
          selectedNodesRef.current = targetNode ? [targetNode] : [];
          setActiveContext({ connectionId: request.connectionId, dbName: request.dbName });
          scrollSidebarTreeToKey(targetKey);
          return true;
      }

      const conn = connections.find(item => item.id === request.connectionId);
      if (!conn) {
          notifyWarning(t('sidebar.message.locate_connection_not_found_for_object'));
          return false;
      }

      const target = resolveSidebarLocateTarget(request, {
          groupBySchema: shouldHideSchemaPrefix(conn),
      });
      const objectLabel = request.objectGroup === 'materializedViews'
          ? t('sidebar.locate.object.materialized_view')
          : request.objectGroup === 'views'
              ? t('sidebar.locate.object.view')
              : request.objectGroup === 'triggers'
                  ? t('sidebar.locate.object.trigger')
                  : request.objectGroup === 'routines'
                      ? t('sidebar.locate.object.routine')
                      : t('sidebar.locate.object.table');

      if (doesSidebarSelectionMatchLocateTarget(
          selectedKeysRef.current,
          treeDataRef.current as SidebarLocateTreeNodeLike[],
          target,
      )) {
          setActiveContext({
              connectionId: request.connectionId,
              dbName: request.dbName,
              ...(String(request.tableName || '').trim() ? { tableName: String(request.tableName).trim() } : {}),
          });
          // 选中已正确时仍强制滚入视口（虚拟树常见“已选中但滚飞了”）。
          const matchedPath = findSidebarNodePathForLocate(
              treeDataRef.current as SidebarLocateTreeNodeLike[],
              target,
          );
          const matchedKey = matchedPath?.[matchedPath.length - 1]
              || String(selectedKeysRef.current[0] || '').trim();
          if (matchedPath && matchedPath.length > 1) {
              mergeExpandedTreeKeys(matchedPath.slice(0, -1));
          }
          if (matchedKey) {
              setSelectedKeys([matchedKey]);
              selectedKeysRef.current = [matchedKey];
              scrollSidebarTreeToKey(matchedKey);
          }
          return true;
      }

      let path = findSidebarNodePathForLocate(treeDataRef.current as SidebarLocateTreeNodeLike[], target);
      const dbLoadKey = `dbs-${request.connectionId}`;
      const tableLoadKey = `tables-${request.connectionId}-${request.dbName}`;

      if (!path && !findSidebarDatabasePathForLocate(treeDataRef.current as SidebarLocateTreeNodeLike[], target)) {
          const connectionNode = findTreeNodeByKey(treeDataRef.current, target.connectionKey);
          if (!connectionNode) {
              notifyWarning(t('sidebar.message.locate_connection_not_in_tree'));
              return false;
          }
          if (loadingNodesRef.current.has(dbLoadKey)) {
              const loaded = await waitForSidebarLoadKey(dbLoadKey);
              if (!loaded) {
                  notifyInfo(t('sidebar.message.locate_database_loading', { database: request.dbName }));
                  return false;
              }
          } else {
              await loadDatabases(connectionNode);
          }
      }

      const dbPath = findSidebarDatabasePathForLocate(treeDataRef.current as SidebarLocateTreeNodeLike[], target);
      const dbNodeKey = dbPath?.[dbPath.length - 1] || '';
      const dbNode = dbNodeKey ? findTreeNodeByKey(treeDataRef.current, dbNodeKey) : null;
      if (!dbNode) {
          notifyWarning(t('sidebar.message.locate_database_not_found', { database: request.dbName }));
          return false;
      }

      path = findSidebarNodePathForLocate(treeDataRef.current as SidebarLocateTreeNodeLike[], target);
      if (!path) {
          if (loadingNodesRef.current.has(tableLoadKey)) {
              const loaded = await waitForSidebarLoadKey(tableLoadKey);
              if (!loaded) {
                  notifyInfo(t('sidebar.message.locate_object_loading', {
                      object: objectLabel,
                      database: request.dbName,
                  }));
                  return false;
              }
          } else {
              await loadTables(dbNode);
          }
          path = findSidebarNodePathForLocate(treeDataRef.current as SidebarLocateTreeNodeLike[], target);
      }

      if (!path) {
          notifyWarning(t('sidebar.message.locate_object_not_found', {
              object: objectLabel,
              name: request.tableName,
          }));
          return false;
      }

      const targetKey = path[path.length - 1];
      const targetNode = findTreeNodeByKey(treeDataRef.current, targetKey);
      setSearchValue('');
      mergeExpandedTreeKeys(path.slice(0, -1));
      setSelectedKeys([targetKey]);
      selectedKeysRef.current = [targetKey];
      selectedNodesRef.current = targetNode ? [targetNode] : [];
      setActiveContext({
          connectionId: request.connectionId,
          dbName: request.dbName,
          ...(String(request.tableName || '').trim() ? { tableName: String(request.tableName).trim() } : {}),
      });
      scrollSidebarTreeToKey(targetKey);
      return true;
  };

  useEffect(() => {
      locateObjectInSidebarRef.current = locateObjectInSidebar;
  });

  useEffect(() => {
      const handleLocateSidebarObject = (event: Event) => {
          void locateObjectInSidebarRef.current((event as CustomEvent).detail);
      };
      window.addEventListener('gonavi:locate-sidebar-object', handleLocateSidebarObject as EventListener);
      return () => {
          window.removeEventListener('gonavi:locate-sidebar-object', handleLocateSidebarObject as EventListener);
      };
  }, []);

  useEffect(() => {
      const handleSidebarTablePinChanged = (event: Event) => {
          const detail = (event as CustomEvent).detail || {};
          const connectionId = String(detail.connectionId || '').trim();
          const dbName = String(detail.dbName || '').trim();
          if (!connectionId || !dbName) return;
          const dbNode = findTreeNodeByKeyRef.current(treeDataRef.current, `${connectionId}-${dbName}`);
          if (dbNode) {
              void loadTables(dbNode);
          }
      };
      window.addEventListener('gonavi:sidebar-table-pin-changed', handleSidebarTablePinChanged as EventListener);
      return () => {
          window.removeEventListener('gonavi:sidebar-table-pin-changed', handleSidebarTablePinChanged as EventListener);
      };
  }, []);

  const onLoadData = async ({ key, children, dataRef, type }: any) => {
    if (type === 'tag' || type === 'all-saved-queries' || type === 'saved-query-group' || type === 'unmatched-saved-queries') return;
    if (hasSidebarLazyChildren(children)) return;

    if (type === 'connection') {
        await loadDatabases({ key, dataRef });
    } else if (type === 'jvm-mode' || type === 'jvm-resource') {
        await loadJVMResources({ key, dataRef });
    } else if (type === 'database') {
        await loadTables({ key, dataRef });
    } else if (type === 'external-sql-root') {
        await refreshGlobalExternalSQLRootNode(false);
    } else if (type === 'table') {
        // Expand table to show object categories
        const conn = dataRef; 

        const folders: TreeNode[] = [
            {
                title: t('sidebar.table_folder.columns'),
                key: `${key}-columns`,
                icon: <UnorderedListOutlined />,
                type: 'folder-columns',
                isLeaf: true,
                dataRef: conn
            },
            {
                title: t('sidebar.table_folder.indexes'),
                key: `${key}-indexes`,
                icon: <KeyOutlined style={{ transform: 'rotate(45deg)' }} />,
                type: 'folder-indexes',
                isLeaf: true,
                dataRef: conn
            },
            {
                title: t('sidebar.table_folder.foreign_keys'),
                key: `${key}-fks`,
                icon: <LinkOutlined />,
                type: 'folder-fks',
                isLeaf: true,
                dataRef: conn
            },
            {
                title: t('sidebar.table_folder.triggers'),
                key: `${key}-triggers`,
                icon: <ThunderboltOutlined />,
                type: 'folder-triggers',
                isLeaf: true,
                dataRef: conn
            }
        ];
        
        replaceTreeNodeChildren(key, folders);
    }
  };

  const isStructureOnlyDbType = (connectionId: string): boolean => {
      const conn = connections.find(c => c.id === connectionId);
      if (!conn) return false;
      const dbType = resolveDataSourceType(conn.config);
      return dbType === 'elasticsearch' || dbType === 'mongodb' || dbType === 'redis' || dbType === 'iotdb';
  };

  const openDesign = (node: any, initialTab: string, readOnly: boolean = false) => {
      const { tableName, dbName, id } = node.dataRef;
      const conn = connections.find(c => c.id === id);
      const forceReadOnly = readOnly
          || isStructureOnlyDbType(id)
          || isConnectionStructureEditRestricted(conn?.config);
      addTab({
          id: `design-${id}-${dbName}-${tableName}`,
          title: forceReadOnly
              ? t('sidebar.tab.table_structure', { table: tableName })
              : t('sidebar.tab.design_table', { table: tableName }),
          type: 'design',
          connectionId: id,
          dbName: dbName,
          tableName: tableName,
          initialTab: initialTab,
          readOnly: forceReadOnly
      });
  };

  const openNewTableDesign = (node: any) => {
      const { dbName, id } = node.dataRef;
      const conn = connections.find(c => c.id === id);
      if (isStructureOnlyDbType(id) || isConnectionStructureEditRestricted(conn?.config)) {
          message.warning(t('sidebar.message.visual_new_table_unsupported'));
          return;
      }
      addTab({
          id: `new-table-${id}-${dbName}-${Date.now()}`,
          title: t('sidebar.tab.new_table', { database: dbName }),
          type: 'design',
          connectionId: id,
          dbName: dbName,
          tableName: '', // Empty tableName signals creation mode
          initialTab: 'columns',
          readOnly: false
      });
  };

  const openTablesObjectGroupOverview = (node: any) => {
      if (!isSidebarTablesObjectGroup(node)) return;
      const { id, dbName: gDbName, schemaName } = node.dataRef || {};
      if (!id || !gDbName) return;
      addTab({
          id: `table-overview-${id}-${gDbName}${schemaName ? `-${schemaName}` : ''}`,
          title: t('sidebar.tab.table_overview', {
              database: gDbName,
              schema: schemaName ? ` (${schemaName})` : '',
          }),
          type: 'table-overview' as any,
          connectionId: id,
          dbName: gDbName,
          schemaName,
      } as any);
  };

  const onSelect = (keys: React.Key[], info: any) => {
      if (info?.node?.type === 'v2-table-section') {
          return;
      }
      if (Date.now() < treeDragSelectSuppressUntilRef.current) {
          return;
      }
      if (isTreeDragging) {
          return;
      }
      const orderedKeys = flattenSidebarTreeKeysInExpandedOrder(
          visibleTreeDataRef.current.length > 0 ? visibleTreeDataRef.current : treeDataRef.current,
          expandedKeys,
      );
      const { keys: nextKeys, nodes: nextNodes, nextAnchorKey } = resolveSidebarTreeSelectState({
          keys,
          node: info?.node,
          selectedNodes: info?.selectedNodes || [],
          nativeEvent: info?.nativeEvent,
          previousKeys: selectedKeysRef.current,
          orderedKeys,
          anchorKey: selectionAnchorKeyRef.current,
          resolveNodeByKey: (key) => (
              findTreeNodeByKeyRef.current(visibleTreeDataRef.current, key)
              || findTreeNodeByKeyRef.current(treeDataRef.current, key)
          ),
      });
      setSelectedKeys(nextKeys);
      selectedKeysRef.current = nextKeys;
      selectedNodesRef.current = nextNodes;
      selectionAnchorKeyRef.current = nextAnchorKey;
      markSidebarTreeInteraction();

      const clickKey = String(info?.node?.key ?? '').trim();
      const clickAt = Date.now();
      const isDoubleClickSelect = isSidebarTreeDoubleClickGesture({
          previousKey: treeClickGestureRef.current.key,
          previousAt: treeClickGestureRef.current.at,
          currentKey: clickKey,
          currentAt: clickAt,
      });
      treeClickGestureRef.current = { key: clickKey, at: clickAt };
      if (isDoubleClickSelect && shouldToggleSidebarTreeNodeOnDoubleClick(info?.node)) {
          toggleSidebarTreeNodeExpanded(info.node);
          // 消费掉双击手势，避免第三次点击再次被识别为双击而立刻折叠
          treeClickGestureRef.current = { key: '', at: 0 };
          return;
      }

      if (nextKeys.length === 0) {
          if (false) {
              setActiveContext(null);
          }
          return;
      }
      if (shouldSkipSidebarSelectWhileDragging(isTreeDragging, info)) return;

      const { type, dataRef, key, title } = info.node;
      const nodeConnectionId = resolveSidebarNodeConnectionId(info.node, connectionIds);

      // Update active context
      if (type === 'connection') {
          setActiveContext({ connectionId: key, dbName: '' });
      } else if (type === 'database') {
          setActiveContext({ connectionId: nodeConnectionId || dataRef.id, dbName: dataRef.dbName });
      } else if (type === 'table' || type === 'view' || type === 'materialized-view' || type === 'sequence' || type === 'package' || type === 'db-trigger' || type === 'db-event' || type === 'routine') {
          const selectedObjectName = resolveSidebarObjectNameForContext(info.node);
          setActiveContext({
              connectionId: nodeConnectionId || dataRef.id,
              dbName: dataRef.dbName,
              ...(selectedObjectName ? { tableName: selectedObjectName } : {}),
          });
      } else if (type === 'jvm-mode' || type === 'jvm-resource' || type === 'jvm-diagnostic' || type === 'jvm-monitoring') {
          setActiveContext({ connectionId: nodeConnectionId || dataRef.id, dbName: '' });
      } else if (type === 'saved-query') {
          setActiveContext({ connectionId: dataRef.connectionId, dbName: dataRef.dbName });
      } else if (type === 'redis-db') {
          setActiveContext({ connectionId: dataRef.id, dbName: `db${dataRef.redisDB}` });
      }

      // 多选时不触发打开设计页等副作用
      if (nextKeys.length !== 1) {
          return;
      }

      if (type === 'folder-columns') openDesign(info.node, 'columns', false);
      else if (type === 'folder-indexes') openDesign(info.node, 'indexes', false);
      else if (type === 'folder-fks') openDesign(info.node, 'foreignKeys', false);
      else if (type === 'folder-triggers') openDesign(info.node, 'triggers', false);
  };

  const onExpand = (newExpandedKeys: React.Key[], info?: any) => {
    setExpandedKeys(newExpandedKeys);
    setAutoExpandParent(false);
    if (!shouldSkipSidebarLoadOnExpandWhileDragging(isTreeDragging, info)) {
        void onLoadData(info.node);
    }
  };

  const toggleSidebarTreeNodeExpanded = (node: any) => {
      const key = String(node?.key ?? '').trim();
      if (!key) return false;
      const now = Date.now();
      // onSelect 点击识别与原生 onDoubleClick 可能连续触发，短窗口内只切换一次，避免展开又立刻收起
      if (
          treeExpandToggleGuardRef.current.key === key
          && now - treeExpandToggleGuardRef.current.at < 80
      ) {
          return false;
      }
      treeExpandToggleGuardRef.current = { key, at: now };
      const isExpanded = expandedKeysRef.current.some((item) => String(item) === key);
      const nextExpandedKeys = isExpanded
          ? expandedKeysRef.current.filter((item) => String(item) !== key)
          : [...expandedKeysRef.current, (node.key ?? key) as React.Key];
      expandedKeysRef.current = nextExpandedKeys;
      setExpandedKeys(nextExpandedKeys);
      setAutoExpandParent(false);
      if (!isExpanded && shouldLoadSidebarNodeOnExpand(node)) {
          void onLoadData(node);
      }
      return true;
  };

  const onDoubleClick = (e: any, node: any) => {
      const { type, dataRef, key: nodeKey } = node;
      if (type === 'v2-table-section') {
          return;
      }
      const nodeConnectionId = resolveSidebarNodeConnectionId(node, connectionIds);
      if (type === 'connection') {
          setSelectedKeys([nodeKey]);
          selectedKeysRef.current = [nodeKey];
          selectedNodesRef.current = [node];
          selectionAnchorKeyRef.current = nodeKey;
          markSidebarTreeInteraction({ focus: false });
          setActiveContext({ connectionId: nodeKey, dbName: '' });
      } else if (type === 'database') {
          setSelectedKeys([nodeKey]);
          selectedKeysRef.current = [nodeKey];
          selectedNodesRef.current = [node];
          selectionAnchorKeyRef.current = nodeKey;
          markSidebarTreeInteraction({ focus: false });
          setActiveContext({ connectionId: nodeConnectionId || dataRef.id, dbName: dataRef.dbName });
      } else if (type === 'jvm-mode' || type === 'jvm-resource' || type === 'jvm-diagnostic' || type === 'jvm-monitoring') {
          setActiveContext({ connectionId: nodeConnectionId || dataRef.id, dbName: '' });
      } else if (type === 'table' || type === 'view' || type === 'materialized-view' || type === 'sequence' || type === 'package' || type === 'db-trigger' || type === 'db-event' || type === 'routine') {
          const selectedObjectName = resolveSidebarObjectNameForContext(node);
          setActiveContext({
              connectionId: nodeConnectionId || dataRef.id,
              dbName: dataRef.dbName,
              ...(selectedObjectName ? { tableName: selectedObjectName } : {}),
          });
      } else if (type === 'saved-query') setActiveContext({ connectionId: dataRef.connectionId, dbName: dataRef.dbName });
      else if (type === 'redis-db') setActiveContext({ connectionId: dataRef.id, dbName: `db${dataRef.redisDB}` });

      if (node.type === 'table') {
          const { tableName, dbName, id, schemaName } = node.dataRef;
          // 记录表访问
          recordTableAccess(id, dbName, tableName);
          setSelectedKeys([node.key]);
          selectedKeysRef.current = [node.key];
          selectedNodesRef.current = [node];
          scrollSidebarTreeToKey(node.key);
          addTab({
              id: node.key,
              title: tableName,
              type: 'table',
              connectionId: id,
              dbName,
              tableName,
              schemaName: String(schemaName || '').trim() || undefined,
              sidebarLocateKey: String(node.key || ''),
              objectType: 'table',
          });
          return;
      } else if (node.type === 'view' || node.type === 'materialized-view') {
          const { viewName, dbName, id, schemaName } = node.dataRef;
          setSelectedKeys([node.key]);
          selectedKeysRef.current = [node.key];
          selectedNodesRef.current = [node];
          scrollSidebarTreeToKey(node.key);
          addTab({
              id: node.key,
              title: viewName,
              type: 'table',
              connectionId: id,
              dbName,
              tableName: viewName,
              objectType: node.type === 'materialized-view' ? 'materialized-view' : 'view',
              schemaName,
              sidebarLocateKey: String(node.key || ''),
          });
          return;
      } else if (node.type === 'saved-query') {
          const q = node.dataRef;
          addTab({
              id: q.id,
              title: resolveSavedQueryDisplayName(q.name),
              type: 'query',
              connectionId: q.connectionId,
              dbName: q.dbName,
              query: q.sql,
              savedQueryId: q.id,
          });
          return;
      } else if (node.type === 'external-sql-file') {
          void openExternalSQLFile(node);
          return;
      } else if (node.type === 'redis-db') {
          const { id, redisDB } = node.dataRef;
          addTab({
              id: `redis-keys-${id}-db${redisDB}`,
              title: `db${redisDB}`,
              type: 'redis-keys',
              connectionId: id,
              redisDB: redisDB
          });
          return;
      } else if (node.type === 'db-trigger') {
          const { triggerName, triggerTableName, schemaName, dbName, id } = node.dataRef;
          addTab({
              id: `trigger-${node.key}`,
              title: t('sidebar.tab.trigger', { name: triggerName }),
              type: 'trigger',
              connectionId: id,
              dbName,
              triggerName,
              triggerTableName,
              schemaName,
              sidebarLocateKey: String(node.key || ''),
          });
          return;
      } else if (node.type === 'db-event') {
          openEventDefinition(node);
          return;
      } else if (node.type === 'routine') {
          const { routineName, routineType, dbName, id } = node.dataRef;
          const typeLabel = t(routineType === 'PROCEDURE' ? 'sidebar.object.procedure' : 'sidebar.object.function');
          addTab({
              id: `routine-def-${node.key}`,
              title: t('sidebar.tab.routine_definition', { type: typeLabel, name: routineName }),
              type: 'routine-def',
              connectionId: id,
              dbName,
              routineName,
              routineType
          });
          return;
      } else if (node.type === 'sequence') {
          openSequenceDefinition(node);
          return;
      } else if (node.type === 'package') {
          openPackageDefinition(node);
          return;
      } else if (node.type === 'jvm-mode') {
          const { providerMode, id } = node.dataRef;
          const conn = (connections.find((item) => item.id === id) || node.dataRef) as SavedConnection;
          openJVMOverviewTab(conn, providerMode);
          return;
      } else if (node.type === 'jvm-resource') {
          const { providerMode, resourcePath, resourceKind, id } = node.dataRef;
          const conn = (connections.find((item) => item.id === id) || node.dataRef) as SavedConnection;
          openJVMResourceTab(conn, providerMode, resourcePath, resourceKind);
          return;
      } else if (node.type === 'jvm-monitoring') {
          const { providerMode, id } = node.dataRef;
          const conn = (connections.find((item) => item.id === id) || node.dataRef) as SavedConnection;
          openJVMMonitoringTab(conn, providerMode);
          return;
      } else if (node.type === 'jvm-diagnostic') {
          const conn = (connections.find((item) => item.id === node.dataRef.id) || node.dataRef) as SavedConnection;
          openJVMDiagnosticTab(conn);
          return;
      }

      if (shouldToggleSidebarTreeNodeOnDoubleClick(node)) {
          toggleSidebarTreeNodeExpanded(node);
      }
  };
  

  const buildRuntimeConfig = (conn: any, overrideDatabase?: string, clearDatabase: boolean = false) => {
      return buildRpcConnectionConfig(conn.config, {
          database: resolveSidebarRuntimeDatabase(
              conn?.config?.type,
              conn?.config?.driver,
              conn?.config?.database,
              overrideDatabase,
              clearDatabase,
              conn?.config?.oceanBaseProtocol,
          ),
      });
  };

  const buildJVMRuntimeConfig = (conn: SavedConnection & { dbName?: string }, providerMode: string) => {
      const sourceJVM = conn.config.jvm || {};
      return buildRpcConnectionConfig(conn.config, {
          database: '',
          jvm: {
              ...sourceJVM,
              preferredMode: providerMode as 'jmx' | 'endpoint' | 'agent',
              allowedModes: [providerMode as 'jmx' | 'endpoint' | 'agent'],
          },
      });
  };

  const openJVMOverviewTab = (conn: SavedConnection, providerMode: string) => {
      addTab({
          id: `jvm-overview-${conn.id}-${providerMode}`,
          title: buildJVMTabTitle(conn.name, 'overview', providerMode),
          type: 'jvm-overview',
          connectionId: conn.id,
          providerMode: providerMode as 'jmx' | 'endpoint' | 'agent',
      });
  };

  const openJVMMonitoringTab = (conn: SavedConnection, providerMode: string) => {
      addTab({
          id: `jvm-monitoring-${conn.id}-${providerMode}`,
          title: buildJVMTabTitle(conn.name, 'monitoring', providerMode),
          type: 'jvm-monitoring',
          connectionId: conn.id,
          providerMode: providerMode as 'jmx' | 'endpoint' | 'agent',
      });
  };

  const buildJVMDiagnosticTreeNodes = (conn: SavedConnection): TreeNode[] => {
      const descriptor = buildJVMDiagnosticActionDescriptor(conn.id, conn.config.jvm?.diagnostic, t);
      if (!descriptor) {
          return [];
      }
      return [{
          title: descriptor.title,
          key: descriptor.key,
          icon: <DashboardOutlined />,
          type: 'jvm-diagnostic',
          dataRef: {
              ...conn,
              diagnosticTransport: descriptor.transport,
          },
          isLeaf: true,
      }];
  };

  const openJVMResourceTab = (conn: SavedConnection, providerMode: string, resourcePath: string, resourceKind?: string) => {
      const trimmedResourcePath = String(resourcePath || '').trim();
      addTab({
          id: `jvm-resource-${conn.id}-${providerMode}-${encodeURIComponent(trimmedResourcePath)}`,
          title: trimmedResourcePath
              ? `${buildJVMTabTitle(conn.name, 'resource', providerMode)} · ${trimmedResourcePath}`
              : buildJVMTabTitle(conn.name, 'resource', providerMode),
          type: 'jvm-resource',
          connectionId: conn.id,
          providerMode: providerMode as 'jmx' | 'endpoint' | 'agent',
          resourcePath: trimmedResourcePath,
          resourceKind,
      });
  };

  const openJVMDiagnosticTab = (conn: SavedConnection) => {
      const transport = conn.config.jvm?.diagnostic?.transport || 'agent-bridge';
      addTab({
          id: `jvm-diagnostic-${conn.id}`,
          title: buildJVMTabTitle(conn.name, 'diagnostic', transport),
          type: 'jvm-diagnostic',
          connectionId: conn.id,
      });
  };

  const getConnectionNodeRef = (connRef: any) => {
      const latestConn = connections.find(c => c.id === connRef.id);
      return { key: connRef.id, dataRef: latestConn || connRef };
  };

  const getDatabaseNodeRef = (connRef: any, dbName: string) => {
      const latestConn = connections.find(c => c.id === connRef.id);
      return {
          key: `${connRef.id}-${dbName}`,
          dataRef: { ...(latestConn || connRef), dbName }
      };
  };

  const extractObjectName = (fullName: string) => {
      return splitQualifiedName(String(fullName || '').trim()).objectName || String(fullName || '').trim();
  };


  const resolveSavedQueryDisplayName = (name: string | null | undefined) => {
      const rawName = String(name || '').trim();
      return rawName || t('query_editor.save_modal.unnamed');
  };

  const {
      loadDatabases,
      loadJVMResources,
      loadTables,
  } = useSidebarTreeLoaders({
      savedQueries,
      tableSortPreference,
      tableAccessCount,
      pinnedSidebarTables,
      loadingNodesRef,
      setConnectionStates,
      setLoadedKeys,
      replaceTreeNodeChildren,
      buildRuntimeConfig,
      buildJVMRuntimeConfig,
      buildJVMDiagnosticTreeNodes,
      resolveSavedQueryDisplayName,
      onDatabaseTreeLoaded: (databaseKey: string) => {
          databaseTreeTouchedAtRef.current[databaseKey] = Date.now();
          pruneLoadedDatabaseTrees();
      },
  });

  const {
      handleCopyStructure,
      handleCopyTableName,
      handleExport,
      openExportDialog,
      handleCopyTableAsInsert,
      openTableDdlInDesigner,
      openTableInERView,
      handleCreateDatabase,
      openCreateSchemaModal,
      handleCreateSchema,
      openRenameSchemaModal,
      handleRenameSchema,
      handleDeleteSchema,
      handleRenameDatabase,
      handleDeleteDatabase,
      handleRenameTable,
      handleDeleteTable,
      handleTableDataDangerAction,
      openViewDefinition,
      openEditView,
      openCreateView,
      openCreateStarRocksMaterializedView,
      openCreateStarRocksExternalCatalog,
      openCreateStarRocksRollup,
      handleDropView,
      handleRenameView,
      openRenameSavedQueryModal,
      handleRenameSavedQuery,
      isSavedQueryUnmatched,
      handleRebindSavedQuery,
      openRoutineDefinition,
      openEventDefinition,
      openSequenceDefinition,
      openPackageDefinition,
      openEditRoutine,
      openCreateRoutine,
      handleDropRoutine,
      resolveMessagePublishTarget,
      openMessagePublishModal,
      handleMessagePublishSuccess,
  } = useSidebarObjectActions({
      connections,
      connectionIds,
      connectionIdSet,
      tabs,
      treeDataRef,
      setTreeData,
      setExpandedKeys,
      setLoadedKeys,
      addTab,
      updateQueryTabDraft,
      saveQuery,
      addSqlLog,
      closeTabsByDatabase,
      createDbForm,
      targetConnection,
      setIsCreateDbModalOpen,
      createSchemaForm,
      createSchemaTarget,
      setCreateSchemaTarget,
      setIsCreateSchemaModalOpen,
      renameSchemaForm,
      renameSchemaTarget,
      setRenameSchemaTarget,
      setIsRenameSchemaModalOpen,
      renameDbForm,
      renameDbTarget,
      setRenameDbTarget,
      setIsRenameDbModalOpen,
      renameTableForm,
      renameTableTarget,
      setRenameTableTarget,
      setIsRenameTableModalOpen,
      renameViewForm,
      renameViewTarget,
      setRenameViewTarget,
      setIsRenameViewModalOpen,
      renameSavedQueryForm,
      renameSavedQueryTarget,
      setRenameSavedQueryTarget,
      setIsRenameSavedQueryModalOpen,
      setMessagePublishTarget,
      buildRuntimeConfig,
      getConnectionNodeRef,
      getDatabaseNodeRef,
      extractObjectName,
      isPostgresSchemaDialect,
      loadDatabases,
      loadTables,
      openDesign,
      onDoubleClick,
      runExportWithProgress,
  });



  const refreshV2TableContextMenuStatsRef = useRef<(node: any) => void>(() => {});

  const {
      getConnectionNodeForAction,
      toggleSidebarTablePinned,
      handleV2TableContextMenuAction,
      handleTableGroupSortAction,
      handleV2TableGroupContextMenuAction,
      handleV2DatabaseContextMenuAction,
      disconnectConnectionNode,
      deleteConnectionNode,
      handleV2ConnectionContextMenuAction,
      handleV2ConnectionGroupContextMenuAction,
  } = useSidebarV2ActionHandlers({
      connections,
      connectionTags,
      pinnedSidebarTables,
      loadingNodesRef,
      treeDataRef,
      selectedNodesRef,
      selectedKeysRef,
      selectionAnchorKeyRef,
      findTreeNodeByKeyRef,
      refreshV2TableContextMenuStatsRef,
      setConnectionStates,
      setExpandedKeys,
      setLoadedKeys,
      setSelectedKeys,
      setTargetConnection,
      setIsCreateDbModalOpen,
      setRenameDbTarget,
      setIsRenameDbModalOpen,
      setRenameTableTarget,
      setIsRenameTableModalOpen,
      setRenameViewTarget,
      setIsCreateTagModalOpen,
      renameDbForm,
      renameTableForm,
      createTagForm,
      addTab,
      closeTabsByDatabase,
      closeTabsByConnection,
      removeConnection,
      removeConnectionTag,
      moveConnectionToTag,
      setSidebarTablePinned,
      setTableSortPreference,
      replaceTreeNodeChildren,
      loadDatabases,
      loadTables,
      getDatabaseNodeRef,
      extractObjectName,
      openDesign,
      openNewTableDesign,
      openTablesObjectGroupOverview,
      onDoubleClick,
      openMessagePublishModal,
      openTableDdlInDesigner,
      openTableInERView,
      handleCopyTableName,
      handleCopyStructure,
      handleCopyTableAsInsert,
      openCreateStarRocksRollup,
      handleExport,
      openExportDialog,
      handleTableDataDangerAction,
      handleDeleteTable,
      openCreateSchemaModal,
      openCreateStarRocksMaterializedView,
      openCreateStarRocksExternalCatalog,
      handleExportDatabaseSQL,
      handleRunSQLFile,
      handleDeleteDatabase,
      onEditConnection,
      handleDuplicateConnection,
      buildConnectionRootQueryTabTitle,
      buildConnectionRootRedisCommandTabTitle,
      buildConnectionRootRedisMonitorTabTitle,
  });
  const {
      onSearch,
      searchScopeSummary,
      searchScopePopoverContent,
      displayTreeData,
      v2CommandSearchObjectMode,
      filteredCommandSearchTreeItems,
      filteredCommandSearchActionItems,
      filteredCommandSearchRecentItems,
      commandSearchFlatItems,
      flattenConnectionNodes,
      activeConnection,
      activeConnectionDisplayName,
      activeDatabaseDisplayName,
      activeObjectDisplayName,
      v2VisibleTreeData,
      v2TreeHorizontalScrollWidth,
      effectiveTreeHeight,
      v2TreeMetrics,
      activeConnectionObjectCount,
  } = useSidebarSearchModel({
      searchScopes,
      setSearchScopes,
      setSearchValue,
      deferredSearchValue,
      v2CommandSearchValue,
      setV2CommandActiveIndex,
      v2ExplorerFilter,
      treeData,
      treeViewportWidth,
      treeHeight,
      isV2CommandSearchOpen,
      connections,
      connectionIds,
      selectedKeys,
      selectedNodesRef,
      activeContext,
      activeTab,
      sqlLogs,
      shortcutOptions,
      activeShortcutPlatform,
      overlayTheme,
      darkMode,
      onCreateConnection,
      onToggleLogPanel,
      extractObjectName,
  });
  const legacyToolbarButtonColor = darkMode ? 'rgba(255,255,255,0.65)' : 'rgba(0,0,0,0.65)';
  const v2ToolbarStyle: React.CSSProperties = {
      padding: '6px 16px',
      display: 'grid',
      gridTemplateColumns: 'repeat(5, minmax(0, 1fr))',
      gap: 8,
      alignItems: 'center',
      justifyItems: 'center',
      borderTop: `1px solid ${darkMode ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)'}`,
      borderBottom: `1px solid ${darkMode ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)'}`,
      background: darkMode ? 'rgba(0,0,0,0.2)' : 'rgba(0,0,0,0.015)',
  };
  const v2ToolbarItemStyle: React.CSSProperties = {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      minWidth: 0,
  };
  const v2ToolbarDisabledWrapStyle: React.CSSProperties = {
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
  };

  const {
      contextMenu,
      setContextMenu,
      contextMenuPortalRef,
      buildRailConnectionStatus,
      openV2ConnectionContextMenu,
      getV2TreeMetaText,
      renderV2SidebarContextMenuContent,
      fetchV2TableContextMenuStats,
      refreshV2TableContextMenuStats,
  } = useSidebarV2ContextMenu({
      connections,
      connectionStates,
      connectionTags,
      activeShortcutPlatform,
      flattenConnectionNodes,
      v2TreeMetrics,
      tableSortPreference,
      pinnedSidebarTables,
      getConnectionNodeForAction,
      buildRuntimeConfig,
      extractObjectName,
      isPostgresSchemaDialect,
      loadTables,
      getDatabaseNodeRef,
      handleExportSchemaSQL,
      handleDeleteSchema,
      openRenameSchemaModal,
      resolveMessagePublishTarget,
      addSqlLog,
      handleV2TableContextMenuAction,
      handleV2TableGroupContextMenuAction,
      handleV2DatabaseContextMenuAction,
      handleV2ConnectionContextMenuAction,
      handleV2ConnectionGroupContextMenuAction,
  });
  refreshV2TableContextMenuStatsRef.current = refreshV2TableContextMenuStats;

  const renderV2TreeTitle = (node: any, hoverTitle: string, statusBadge: React.ReactNode) => renderSidebarV2TreeTitle({
      node,
      hoverTitle,
      statusBadge,
      getV2TreeMetaText,
      toggleSidebarTablePinned,
      snapshotTreeSelectionBeforeDrag,
      restoreTreeSelectionAfterDrag,
      treeDragSelectSuppressUntilRef,
      setIsTreeDragging,
  });

  const {
      selectConnectionFromRail,
      runCommandSearchItem,
      handleV2CommandSearchKeyDown,
  } = useSidebarCommandSearchRunner({
      activeContext,
      activeTab,
      addTab,
      closeV2CommandSearch,
      commandSearchFlatItems,
      connectionIds,
      findTreeNodeByKeyRef,
      locateObjectInSidebar,
      loadDatabases,
      mergeExpandedTreeKeys,
      onDoubleClick,
      scrollSidebarTreeToKey,
      selectedNodesRef,
      setActiveContext,
      setSelectedKeys,
      setV2CommandActiveIndex,
      treeDataRef,
      v2CommandActiveIndex,
  });
  expandConnectionFromRailRef.current = (connectionId: string) => {
      const conn = connections.find((item) => item.id === connectionId);
      if (conn) {
          selectConnectionFromRail(conn);
      }
  };

  const activeTabSidebarSyncKeyRef = useRef('');
  const activeTabSidebarLocateRetriedKeysRef = useRef<Set<string>>(new Set());
  const [activeTabSidebarLocateRetryToken, setActiveTabSidebarLocateRetryToken] = useState(0);
  useEffect(() => {
      if (!activeTab || connections.length === 0) {
          return;
      }

      const connectionId = String(activeTab.connectionId || '').trim();
      if (!connectionId) {
          return;
      }

      // Wait until the connection node exists, but claim syncKey before locate mutates treeData.
      // Otherwise locate → setTreeData → effect re-entry loops and antd Modal Portal blows up.
      if (!findTreeNodeByKey(treeData, connectionId)) {
          return;
      }

      const dbName = String(activeTab.dbName || '').trim();
      const syncKey = [
          activeTabId,
          connectionId,
          dbName,
          activeTab.type,
          activeTab.tableName || activeTab.viewName || '',
      ].join(':');
      if (activeTabSidebarSyncKeyRef.current === syncKey) {
          return;
      }

      const conn = connections.find((item) => item.id === connectionId);
      if (!conn) {
          return;
      }

      activeTabSidebarSyncKeyRef.current = syncKey;

      const locateRequest = normalizeSidebarLocateObjectRequestFromTab(activeTab, {
          dbType: conn.config?.type,
      });
      if (locateRequest) {
          void (async () => {
              const located = await locateObjectInSidebarRef.current({ ...locateRequest, silent: true });
              // 静默定位失败时放开 syncKey；若定位中 treeData 已变却被 syncKey 挡住，再补一次重试
              if (!located && activeTabSidebarSyncKeyRef.current === syncKey) {
                  activeTabSidebarSyncKeyRef.current = '';
                  if (!activeTabSidebarLocateRetriedKeysRef.current.has(syncKey)) {
                      activeTabSidebarLocateRetriedKeysRef.current.add(syncKey);
                      setActiveTabSidebarLocateRetryToken((token) => token + 1);
                  }
              }
          })();
          return;
      }

      selectConnectionFromRail(conn);
  }, [activeTab, activeTabId, activeTabSidebarLocateRetryToken, connections, selectConnectionFromRail, treeData]);

  const titleRender = useSidebarTitleRender({
      connectionStates,
      renderV2TreeTitle,
      handleAddExternalSQLDirectory,
      snapshotTreeSelectionBeforeDrag,
      restoreTreeSelectionAfterDrag,
      treeDragSelectSuppressUntilRef,
      setIsTreeDragging,
  });
  const handleDrop = (info: any) => {
      setIsTreeDragging(false);
      const dropPosition = normalizeSidebarTreeRelativeDropPosition(
          Number(info.dropPosition || 0),
          info?.node?.pos,
      );
      const domDropNode = resolveSidebarDropNodeFromDomEvent(info?.event);
      const dropTargetMetrics = resolveSidebarDropTargetMetricsFromDomEvent(info?.event);
      const insertBefore = resolveSidebarDropInsertBefore(dropPosition, dropTargetMetrics ? {
          clientY: info?.event?.clientY,
          top: dropTargetMetrics.top,
          height: dropTargetMetrics.height,
      } : null);

      const dragNode = info.dragNode;
      const dropNode = domDropNode && domDropNode.key === String(info?.node?.key || '')
          ? info.node
          : (domDropNode
              ? findTreeNodeByKeyRef.current(treeDataRef.current, domDropNode.key) || info.node
              : info.node);

      const getDropRootToken = (node: any): string => {
          if (!node) return '';
          if (node.type === 'tag') {
              return buildSidebarRootTagToken(String(node?.dataRef?.id || ''));
          }
          if (node.type === 'connection') {
              const groupedTagId = connectionTags.find((tag) =>
                  tag.connectionIds.includes(String(node.key)),
              )?.id || '';
              return groupedTagId
                  ? buildSidebarRootTagToken(groupedTagId)
                  : buildSidebarRootConnectionToken(String(node.key));
          }
          return '';
      };

      // Root tag or ungrouped connection reordering
      if (dragNode.type === 'tag') {
          if (dropNode.type === 'tag' || dropNode.type === 'connection') {
              const currentTagOrder = connectionTags.map(t => t.id);
              const dragTagId = dragNode.dataRef.id;
              const dropTagId = dropNode.type === 'tag'
                  ? dropNode.dataRef.id
                  : (connectionTags.find(t => t.connectionIds.includes(String(dropNode.key)))?.id || '');
              const dragRootToken = buildSidebarRootTagToken(String(dragTagId));
              const dropRootToken = getDropRootToken(dropNode);

              if (dropRootToken && dropRootToken !== dragRootToken) {
                  if (dropTagId) {
                      const resolvedInsertBefore = resolveSidebarTagDropInsertBefore({
                          currentTagOrder,
                          dragTagId,
                          dropTagId,
                          relativeDropPosition: dropPosition,
                          fallbackInsertBefore: insertBefore,
                          metrics: dropTargetMetrics ? {
                              clientY: info?.event?.clientY,
                              top: dropTargetMetrics.top,
                              height: dropTargetMetrics.height,
                          } : null,
                      });
                      reorderSidebarRoot(dragRootToken, dropRootToken, resolvedInsertBefore);
                  } else {
                      reorderSidebarRoot(dragRootToken, dropRootToken, insertBefore);
                  }
                  return;
              }

              const newOrder = currentTagOrder.filter(id => id !== dragTagId);
              let insertIndex = newOrder.length;
              if (dropTagId) {
                  const dropIndex = newOrder.indexOf(dropTagId);
                  const resolvedInsertBefore = resolveSidebarTagDropInsertBefore({
                      currentTagOrder,
                      dragTagId,
                      dropTagId,
                      relativeDropPosition: dropPosition,
                      fallbackInsertBefore: insertBefore,
                      metrics: dropTargetMetrics ? {
                          clientY: info?.event?.clientY,
                          top: dropTargetMetrics.top,
                          height: dropTargetMetrics.height,
                      } : null,
                  });

                  if (resolvedInsertBefore) {
                      insertIndex = dropIndex;
                  } else {
                      insertIndex = dropIndex + 1;
                  }
              } else {
                  // Dropped onto an ungrouped root connection, usually meaning moving to the end of tags
                  // Since tags are always displayed before ungrouped connections, just put it at the end
                  insertIndex = newOrder.length;
              }

              newOrder.splice(insertIndex, 0, dragTagId);
              reorderTags(newOrder);
          }
          return;
      }

      if (dragNode.type === 'connection') {
          const dragTagId = connectionTags.find((tag) =>
              tag.connectionIds.includes(String(dragNode.key)),
          )?.id || '';
          const dragIsUngroupedRoot = !dragTagId;
          const dropRootToken = getDropRootToken(dropNode);
          if (dragIsUngroupedRoot && dropNode.type === 'connection' && dropRootToken) {
              reorderSidebarRoot(
                  buildSidebarRootConnectionToken(String(dragNode.key)),
                  dropRootToken,
                  insertBefore,
              );
              return;
          }
      }

      // Connection moving to tag (any drop position on a tag node counts as "into")
      if (dragNode.type === 'connection' && dropNode.type === 'tag') {
          moveConnectionToTag(dragNode.key, dropNode.dataRef.id);
          return;
      }

      // Connection reordering against another connection
      if (dragNode.type === 'connection' && dropNode.type === 'connection') {
          const targetTag = connectionTags.find(t => t.connectionIds.includes(dropNode.key));
          reorderConnections(
              String(dragNode.key),
              String(dropNode.key),
              targetTag?.id || null,
              insertBefore,
          );
          return;
      }
  };

  const onRightClick = ({ event, node }: any) => {
      if (node?.type === 'v2-table-section') {
          event.preventDefault();
          event.stopPropagation();
          return;
      }
      if (node?.type === 'connection') {
          openV2ConnectionContextMenu(event, node);
          return;
      }
      if (node?.type === 'database') {
          const position = resolveSidebarContextMenuPosition(event.clientX, event.clientY);
          setContextMenu({
              x: position.x,
              y: position.y,
              sourceX: event.clientX,
              sourceY: event.clientY,
              items: [],
              kind: 'v2-database',
              node,
              rootClassName: 'gn-v2-table-context-menu-popup',
              overlayStyle: { width: 264, maxWidth: 'calc(100vw - 24px)' },
              maxHeight: position.maxHeight,
          });
          return;
      }
      if (
          node?.type === 'object-group'
          && node?.dataRef?.groupKey === 'schema'
          && isPostgresSchemaDialect(getMetadataDialect(node.dataRef as SavedConnection))
          && String(node?.dataRef?.schemaName || '').trim()
      ) {
          const position = resolveSidebarContextMenuPosition(event.clientX, event.clientY);
          setContextMenu({
              x: position.x,
              y: position.y,
              sourceX: event.clientX,
              sourceY: event.clientY,
              items: [],
              kind: 'v2-schema',
              node,
              rootClassName: 'gn-v2-table-context-menu-popup',
              overlayStyle: { width: 264, maxWidth: 'calc(100vw - 24px)' },
              maxHeight: position.maxHeight,
          });
          return;
      }
      if (node?.type === 'object-group' && node?.dataRef?.groupKey === 'tables') {
          const position = resolveSidebarContextMenuPosition(event.clientX, event.clientY);
          setContextMenu({
              x: position.x,
              y: position.y,
              sourceX: event.clientX,
              sourceY: event.clientY,
              items: [],
              kind: 'v2-table-group',
              node,
              rootClassName: 'gn-v2-table-context-menu-popup',
              overlayStyle: { width: 264, maxWidth: 'calc(100vw - 24px)' },
              maxHeight: position.maxHeight,
          });
          return;
      }
      if (node?.type === 'table') {
          const position = resolveSidebarContextMenuPosition(event.clientX, event.clientY);
          setContextMenu({
              x: position.x,
              y: position.y,
              sourceX: event.clientX,
              sourceY: event.clientY,
              items: [],
              kind: 'v2-table',
              node,
              rootClassName: 'gn-v2-table-context-menu-popup',
              overlayStyle: { width: 264, maxWidth: 'calc(100vw - 24px)' },
              maxHeight: position.maxHeight,
          });
          return;
      }
  };

  const v2RailObjectActionsLabel = t('sidebar.rail.object_actions');
  const v2RailSystemActionsLabel = t('sidebar.rail.system_actions');
  const v2NewGroupLabel = t('sidebar.action.new_group');
  const v2BatchTablesLabel = t('sidebar.action.batch_tables');
  const v2BatchDatabasesLabel = t('sidebar.action.batch_databases');
  const v2OpenExternalSqlFileLabel = t('sidebar.sql_file_exec.title');  const v2ToolsLabel = t('app.sidebar.tools');
  const v2SettingsLabel = t('app.sidebar.settings');
  const v2SettingsTooltipLabel = openSettingsShortcutLabel
      ? `${t('app.sidebar.settings')} (${openSettingsShortcutLabel})`
      : v2SettingsLabel;
  const v2RailExpandButtonLabelsLabel = t('sidebar.rail.toggle_labels.expand');
  const v2RailCollapseButtonLabelsLabel = t('sidebar.rail.toggle_labels.collapse');
  const v2ConnectionActionsLabel = t('sidebar.active_connection.actions');
  const v2ExpandAllLabel = t('sidebar.tree.expand_all');
  const v2CollapseAllLabel = t('sidebar.tree.collapse_all');
  const v2CommandSearchLabel = t('sidebar.command_search.label');
  const v2CommandSearchPlaceholder = t('sidebar.command_search.placeholder');

  const selectedExpandableNodes = useMemo(() => {
      const roots: TreeNode[] = [];
      const seen = new Set<string>();
      selectedKeys.forEach((key) => {
          const node = findTreeNodeByKey(v2VisibleTreeData, key)
              || findTreeNodeByKey(treeData, key);
          if (!node || !isSidebarTreeNodeExpandable(node)) return;
          const nodeKey = String(node.key);
          if (seen.has(nodeKey)) return;
          seen.add(nodeKey);
          roots.push(node);
      });
      return roots;
  }, [selectedKeys, treeData, v2VisibleTreeData]);

  const expandSidebarTreeNodes = useCallback((roots: TreeNode[]) => {
      if (roots.length === 0) return;
      const nextKeys = collectSidebarExpandableKeys(roots);
      if (nextKeys.length === 0) return;
      setExpandedKeys((prev) => {
          const merged = [...prev];
          nextKeys.forEach((key) => {
              if (!merged.some((item) => String(item) === String(key))) {
                  merged.push(key);
              }
          });
          return merged;
      });
      setAutoExpandParent(true);
      const loadExpandableNodes = (nodes: TreeNode[]) => {
          nodes.forEach((node) => {
              if (shouldLoadSidebarNodeOnExpand(node)) {
                  void onLoadData(node);
              }
              if (Array.isArray(node.children) && node.children.length > 0) {
                  loadExpandableNodes(node.children);
              }
          });
      };
      loadExpandableNodes(roots);
  }, []);

  const collapseSidebarTreeNodes = useCallback((roots: TreeNode[] | 'all') => {
      if (roots === 'all') {
          setExpandedKeys([]);
          setAutoExpandParent(false);
          return;
      }
      if (roots.length === 0) return;
      const removeKeySet = new Set(
          collectSidebarSubtreeKeys(roots).map((key) => String(key)),
      );
      setExpandedKeys((prev) => prev.filter((key) => !removeKeySet.has(String(key))));
      setAutoExpandParent(false);
  }, []);

  const expandAllSidebarTree = useCallback(() => {
      if (selectedExpandableNodes.length > 0) {
          expandSidebarTreeNodes(selectedExpandableNodes);
          return;
      }
      if (v2VisibleTreeData.length === 0) return;
      Modal.confirm({
          title: t('sidebar.tree.expand_all_confirm_title'),
          content: t('sidebar.tree.expand_all_confirm_content'),
          onOk: () => {
              expandSidebarTreeNodes(v2VisibleTreeData);
          },
      });
  }, [expandSidebarTreeNodes, selectedExpandableNodes, v2VisibleTreeData]);

  const collapseAllSidebarTree = useCallback(() => {
      if (selectedExpandableNodes.length > 0) {
          collapseSidebarTreeNodes(selectedExpandableNodes);
          return;
      }
      if (expandedKeys.length === 0) return;
      Modal.confirm({
          title: t('sidebar.tree.collapse_all_confirm_title'),
          content: t('sidebar.tree.collapse_all_confirm_content'),
          onOk: () => {
              collapseSidebarTreeNodes('all');
          },
      });
  }, [collapseSidebarTreeNodes, expandedKeys.length, selectedExpandableNodes]);

  const refreshViewportVisibleKeys = useCallback(() => {
      if (viewportVisibleKeysRafRef.current) {
          window.cancelAnimationFrame(viewportVisibleKeysRafRef.current);
      }
      viewportVisibleKeysRafRef.current = window.requestAnimationFrame(() => {
          viewportVisibleKeysRafRef.current = 0;
          const nextKeys = collectVisibleSidebarTreeNodeKeys(treeContainerRef.current);
          setViewportVisibleKeys((prev) => {
              if (prev.length === nextKeys.length && prev.every((key, index) => key === nextKeys[index])) {
                  return prev;
              }
              return nextKeys;
          });
      });
  }, []);

  useEffect(() => {
      const root = treeContainerRef.current;
      if (!root) return undefined;
      const holder = root.querySelector('.ant-tree-list-holder') as HTMLElement | null;
      refreshViewportVisibleKeys();
      if (!holder) return undefined;
      holder.addEventListener('scroll', refreshViewportVisibleKeys, { passive: true });
      const resizeObserver = typeof ResizeObserver !== 'undefined'
          ? new ResizeObserver(() => refreshViewportVisibleKeys())
          : null;
      resizeObserver?.observe(holder);
      return () => {
          holder.removeEventListener('scroll', refreshViewportVisibleKeys);
          resizeObserver?.disconnect();
          if (viewportVisibleKeysRafRef.current) {
              window.cancelAnimationFrame(viewportVisibleKeysRafRef.current);
              viewportVisibleKeysRafRef.current = 0;
          }
      };
  }, [effectiveTreeHeight, expandedKeys, refreshViewportVisibleKeys, v2VisibleTreeData]);

  const scrollContextCrumbs = useMemo(() => resolveSidebarScrollContextCrumbs({
      visibleNodeKeys: viewportVisibleKeys,
      treeData,
      connectionIds,
      connections,
      preferredVisibleKey: selectedKeys[0] ? String(selectedKeys[0]) : '',
      fallbackConnectionId: activeConnection?.id,
      fallbackConnectionName: activeConnectionDisplayName,
      fallbackDbName: activeDatabaseDisplayName,
  }), [
      activeConnection?.id,
      activeConnectionDisplayName,
      activeDatabaseDisplayName,
      connectionIds,
      connections,
      selectedKeys,
      treeData,
      viewportVisibleKeys,
  ]);

  const pathConnectionId = String(scrollContextCrumbs?.connectionId || activeConnection?.id || '').trim();
  const pathConnectionName = scrollContextCrumbs?.showConnection
      ? scrollContextCrumbs.connectionName
      : '';
  const pathDatabaseName = scrollContextCrumbs?.showDatabase
      ? scrollContextCrumbs.dbName
      : '';
  const pathLocateDbName = String(scrollContextCrumbs?.dbName || activeDatabaseDisplayName || '').trim();
  const pathObjectName = activeObjectDisplayName;
  const pathObjectLocateGroup = (() => {
      const selectedNode = selectedNodesRef.current?.[0]
          || (selectedKeys[0]
              ? findTreeNodeByKey(v2VisibleTreeData, selectedKeys[0])
                  || findTreeNodeByKey(treeData, selectedKeys[0])
              : null);
      const type = String(selectedNode?.type || '');
      if (type === 'view') return 'views';
      if (type === 'materialized-view') return 'materializedViews';
      if (type === 'db-trigger') return 'triggers';
      if (type === 'routine') return 'routines';
      if (type === 'sequence') return 'sequences';
      if (type === 'package') return 'packages';
      return 'tables';
  })();
  const pathRows = [
      pathConnectionName && pathConnectionId
          ? {
              key: 'connection',
              label: pathConnectionName,
              className: 'is-connection',
              locateKind: 'connection' as const,
              locateKey: pathConnectionId,
          }
          : null,
      pathDatabaseName && pathConnectionId
          ? {
              key: 'database',
              label: pathDatabaseName,
              className: 'is-database',
              locateKind: 'database' as const,
              locateDetail: {
                  connectionId: pathConnectionId,
                  dbName: pathDatabaseName,
                  tableName: '',
                  objectGroup: 'database' as const,
              },
          }
          : null,
      pathObjectName && pathConnectionId && pathLocateDbName
          ? {
              key: 'object',
              label: pathObjectName,
              className: 'is-object',
              locateKind: 'object' as const,
              locateDetail: {
                  connectionId: pathConnectionId,
                  dbName: pathLocateDbName,
                  tableName: pathObjectName,
                  objectGroup: pathObjectLocateGroup,
              },
          }
          : (pathObjectName
              ? {
                  key: 'object',
                  label: pathObjectName,
                  className: 'is-object',
                  locateKind: 'object' as const,
                  locateKey: selectedKeys[0] ? String(selectedKeys[0]) : '',
              }
              : null),
  ].filter(Boolean) as Array<{
      key: string;
      label: string;
      className: string;
      locateKind: 'connection' | 'database' | 'object';
      locateKey?: string;
      locateDetail?: {
          connectionId: string;
          dbName: string;
          tableName: string;
          objectGroup: string;
      };
  }>;
  const pathTitle = [pathConnectionName, pathDatabaseName, pathObjectName].filter(Boolean).join(' / ');
  const hasScrollOrSelectionPath = pathRows.length > 0;
  const v2LocatePathLevelLabel = t('sidebar.tree.locate_path_level');

  const locateSelectionPathRow = useCallback((row: {
      locateKind: 'connection' | 'database' | 'object';
      locateKey?: string;
      locateDetail?: {
          connectionId: string;
          dbName: string;
          tableName: string;
          objectGroup: string;
      };
  }) => {
      if (row.locateDetail) {
          void locateObjectInSidebarRef.current(row.locateDetail);
          return;
      }
      const targetKey = String(row.locateKey || '').trim();
      if (!targetKey) {
          message.warning(t('sidebar.message.locate_current_table_unavailable'));
          return;
      }
      const path = findSidebarNodePathByKey(treeDataRef.current as SidebarLocateTreeNodeLike[], targetKey);
      if (!path) {
          message.warning(t('sidebar.message.locate_connection_not_in_tree'));
          return;
      }
      const targetNode = findTreeNodeByKey(treeDataRef.current, targetKey);
      setSearchValue('');
      mergeExpandedTreeKeys(path.slice(0, -1));
      setSelectedKeys([targetKey]);
      selectedKeysRef.current = [targetKey];
      selectedNodesRef.current = targetNode ? [targetNode] : [];
      selectionAnchorKeyRef.current = targetKey;
      if (row.locateKind === 'connection') {
          setActiveContext({ connectionId: targetKey, dbName: '' });
      }
      scrollSidebarTreeToKey(targetKey);
  }, []);

  useEffect(() => {
      visibleTreeDataRef.current = v2VisibleTreeData;
  }, [displayTreeData, v2VisibleTreeData]);

  // expand / 过滤后的可见树更新后，继续 consummate 未完成的定位滚动。
  useEffect(() => {
      if (!pendingTreeScrollKeyRef.current) {
          return;
      }
      flushPendingSidebarTreeScroll();
  }, [expandedKeys, flushPendingSidebarTreeScroll, v2VisibleTreeData]);

  const getSidebarTreeSelectedCount = useCallback((): number => (
      Math.max(selectedKeysRef.current.length, selectedNodesRef.current.length)
  ), []);

  const resolveSelectedSidebarDisplayLabels = useCallback((): string[] => {
      const selectedNodesFromRef = selectedNodesRef.current;
      if (selectedNodesFromRef.length > 0) {
          const labelsFromRef = buildSidebarSelectedDisplayLabels(selectedNodesFromRef);
          if (labelsFromRef.length > 0) {
              return labelsFromRef;
          }
      }
      const selectedNodesFromKeys = selectedKeysRef.current
          .map((key) => findTreeNodeByKeyRef.current(visibleTreeDataRef.current, key)
              || findTreeNodeByKeyRef.current(treeDataRef.current, key))
          .filter(Boolean);
      return buildSidebarSelectedDisplayLabels(
          selectedNodesFromKeys.length > 0 ? selectedNodesFromKeys : selectedNodesFromRef,
      );
  }, []);

  const resolveSidebarTreeSingleSelectedNode = useCallback((): TreeNode | null => {
      if (selectedKeysRef.current.length !== 1) {
          return null;
      }
      const key = selectedKeysRef.current[0];
      // 优先使用点击时缓存的节点：全树 DFS 在「连接 ID + 库名」撞 key 时可能命中其他连接
      const selectedNodesFromRef = selectedNodesRef.current;
      if (
          selectedNodesFromRef.length === 1
          && selectedNodesFromRef[0]
          && String(selectedNodesFromRef[0].key) === String(key)
      ) {
          return selectedNodesFromRef[0];
      }
      const fromTree = findTreeNodeByKeyRef.current(visibleTreeDataRef.current, key)
          || findTreeNodeByKeyRef.current(treeDataRef.current, key);
      if (fromTree) {
          return fromTree;
      }
      if (selectedNodesFromRef.length === 1 && selectedNodesFromRef[0]) {
          return selectedNodesFromRef[0];
      }
      return null;
  }, []);

  const triggerSidebarTreeCopy = useCallback((): boolean => {
      const labels = resolveSelectedSidebarDisplayLabels();
      if (labels.length === 0) {
          return false;
      }
      void navigator.clipboard.writeText(labels.join('\n'))
          .then(() => {
              message.success(t('data_grid.message.copied_to_clipboard'));
          })
          .catch((error) => {
              console.error(error);
              message.error(String(error?.message || error));
          });
      return true;
  }, [resolveSelectedSidebarDisplayLabels]);

  const shouldSidebarTreeKeyboardShortcut = useCallback((eventTarget: EventTarget | null, options?: {
      requireSingleSelection?: boolean;
  }) => (
      shouldHandleSidebarTreeShortcut({
          selectedCount: getSidebarTreeSelectedCount(),
          treeContainer: treeContainerRef.current,
          activeElement: document.activeElement,
          eventTarget,
          lastTreeInteractionAt: sidebarTreeCopyHotkeyArmedAtRef.current,
          requireSingleSelection: options?.requireSingleSelection,
      })
  ), [getSidebarTreeSelectedCount]);

  const closeSidebarDdlModal = useCallback(() => {
      sidebarDdlRequestSeqRef.current += 1;
      setSidebarDdlModalState({
          open: false,
          tableName: '',
          ddlText: '',
          ddlLoading: false,
      });
  }, []);

  const copySidebarDdlToClipboard = useCallback(() => {
      const ddlText = sidebarDdlModalState.ddlText.trim();
      if (!ddlText) {
          return;
      }
      void navigator.clipboard.writeText(ddlText)
          .then(() => {
              message.success(t('data_grid.message.copied_to_clipboard'));
          })
          .catch((error) => {
              console.error(error);
              message.error(String(error?.message || error));
          });
  }, [sidebarDdlModalState.ddlText, t]);

  const openSidebarTableDdlModal = useCallback(async (node: TreeNode) => {
      const tableName = String(node.dataRef?.tableName || node.title || '').trim();
      const requestSeq = ++sidebarDdlRequestSeqRef.current;
      setSidebarDdlModalState({
          open: true,
          tableName,
          ddlText: '',
          ddlLoading: true,
      });
      const result = await fetchTableDdlFromSidebarNode(node);
      if (requestSeq !== sidebarDdlRequestSeqRef.current) {
          return;
      }
      if ('ddlText' in result) {
          setSidebarDdlModalState({
              open: true,
              tableName: result.tableName,
              ddlText: result.ddlText,
              ddlLoading: false,
          });
          return;
      }
      setSidebarDdlModalState((current) => ({
          ...current,
          ddlLoading: false,
      }));
      if (result.error === 'missing_context') {
          message.error(t('data_grid.message.ddl_missing_context'));
          return;
      }
      message.error(result.message || t('data_grid.message.ddl_load_failed'));
  }, [t]);

  const triggerSidebarTreeNewQueryShortcut = useCallback((): boolean => {
      const node = resolveSidebarTreeSingleSelectedNode();
      if (!node || !isSidebarTreeNewQueryShortcutNode(node)) {
          return false;
      }
      const tab = buildNewQueryTabFromSidebarNode(node, t);
      if (!tab) {
          return false;
      }
      addTab(tab);
      return true;
  }, [addTab, resolveSidebarTreeSingleSelectedNode, t]);

  const triggerSidebarTreeDdlShortcut = useCallback((): boolean => {
      const node = resolveSidebarTreeSingleSelectedNode();
      if (!node || !isSidebarTreeDdlShortcutNode(node)) {
          return false;
      }
      void openSidebarTableDdlModal(node);
      return true;
  }, [openSidebarTableDdlModal, resolveSidebarTreeSingleSelectedNode]);

  const triggerSidebarTreeDesignShortcut = useCallback((): boolean => {
      const node = resolveSidebarTreeSingleSelectedNode();
      if (!node || !isSidebarTreeDesignShortcutNode(node)) {
          return false;
      }
      openDesign(node, 'columns', false);
      return true;
  }, [openDesign, resolveSidebarTreeSingleSelectedNode]);

  const triggerSidebarTreeMenuShortcut = useCallback((event: KeyboardEvent): boolean => {
      const menuShortcut = matchSidebarTreeMenuShortcut(event);
      if (!menuShortcut) {
          return false;
      }
      if (!shouldSidebarTreeKeyboardShortcut(event.target, { requireSingleSelection: true })) {
          return false;
      }
      const node = resolveSidebarTreeSingleSelectedNode();
      if (!node) {
          return false;
      }
      const nodeType = String(node.type || '');
      const capabilities = getDataSourceCapabilities((node.dataRef as SavedConnection | undefined)?.config);

      switch (menuShortcut) {
          case 'open-data':
              if (nodeType === 'table' || nodeType === 'view' || nodeType === 'materialized-view') {
                  handleV2TableContextMenuAction(node, 'open-data');
                  return true;
              }
              return false;
          case 'open-new-tab':
              if (nodeType === 'table' || nodeType === 'view' || nodeType === 'materialized-view') {
                  handleV2TableContextMenuAction(node, 'open-new-tab');
                  return true;
              }
              return false;
          case 'rename':
              if (nodeType === 'table') {
                  handleV2TableContextMenuAction(node, 'rename-table');
                  return true;
              }
              if (nodeType === 'database' && capabilities.supportsRenameDatabase) {
                  handleV2DatabaseContextMenuAction(node, 'rename-db');
                  return true;
              }
              if (
                  nodeType === 'object-group'
                  && node?.dataRef?.groupKey === 'schema'
                  && isPostgresSchemaDialect(getMetadataDialect(node.dataRef as SavedConnection))
                  && String(node?.dataRef?.schemaName || '').trim()
              ) {
                  openRenameSchemaModal(node);
                  return true;
              }
              if (nodeType === 'connection') {
                  handleV2ConnectionContextMenuAction(node, 'edit');
                  return true;
              }
              return false;
          case 'delete':
              if (nodeType === 'table') {
                  handleV2TableContextMenuAction(node, 'drop-table');
                  return true;
              }
              if (nodeType === 'database' && capabilities.supportsDropDatabase) {
                  handleV2DatabaseContextMenuAction(node, 'drop-db');
                  return true;
              }
              if (
                  nodeType === 'object-group'
                  && node?.dataRef?.groupKey === 'schema'
                  && isPostgresSchemaDialect(getMetadataDialect(node.dataRef as SavedConnection))
                  && String(node?.dataRef?.schemaName || '').trim()
              ) {
                  handleDeleteSchema(node);
                  return true;
              }
              if (nodeType === 'connection') {
                  handleV2ConnectionContextMenuAction(node, 'delete');
                  return true;
              }
              return false;
          case 'create':
              if (nodeType === 'database') {
                  handleV2DatabaseContextMenuAction(node, 'new-table');
                  return true;
              }
              if (
                  nodeType === 'object-group'
                  && node?.dataRef?.groupKey === 'tables'
              ) {
                  handleV2TableGroupContextMenuAction(node, 'new-table');
                  return true;
              }
              if (nodeType === 'connection' && capabilities.supportsCreateDatabase) {
                  handleV2ConnectionContextMenuAction(node, 'new-db');
                  return true;
              }
              return false;
          case 'refresh':
              if (nodeType === 'database') {
                  handleV2DatabaseContextMenuAction(node, 'refresh');
                  return true;
              }
              if (
                  nodeType === 'object-group'
                  && node?.dataRef?.groupKey === 'schema'
                  && String(node?.dataRef?.schemaName || '').trim()
              ) {
                  void loadTables(getDatabaseNodeRef(node.dataRef, String(node.dataRef.dbName || '').trim()));
                  return true;
              }
              if (nodeType === 'connection') {
                  handleV2ConnectionContextMenuAction(node, 'refresh');
                  return true;
              }
              return false;
          default:
              return false;
      }
  }, [
      getDatabaseNodeRef,
      handleDeleteSchema,
      handleV2ConnectionContextMenuAction,
      handleV2DatabaseContextMenuAction,
      handleV2TableContextMenuAction,
      handleV2TableGroupContextMenuAction,
      loadTables,
      openRenameSchemaModal,
      resolveSidebarTreeSingleSelectedNode,
      shouldSidebarTreeKeyboardShortcut,
  ]);

  const handleSidebarTreeKeyboardShortcuts = useCallback((event: KeyboardEvent) => {
      if (!shouldSidebarTreeKeyboardShortcut(event.target, { requireSingleSelection: true })) {
          return false;
      }
      const sidebarNewQueryBinding = resolveShortcutBinding(shortcutOptions, 'sidebarNewQuery', activeShortcutPlatform);
      if (sidebarNewQueryBinding.enabled && isShortcutMatch(event, sidebarNewQueryBinding.combo)) {
          return triggerSidebarTreeNewQueryShortcut();
      }
      const sidebarDesignTableBinding = resolveShortcutBinding(shortcutOptions, 'sidebarDesignTable', activeShortcutPlatform);
      if (sidebarDesignTableBinding.enabled && isShortcutMatch(event, sidebarDesignTableBinding.combo)) {
          return triggerSidebarTreeDesignShortcut();
      }
      const sidebarViewTableDdlBinding = resolveShortcutBinding(shortcutOptions, 'sidebarViewTableDdl', activeShortcutPlatform);
      if (sidebarViewTableDdlBinding.enabled && isShortcutMatch(event, sidebarViewTableDdlBinding.combo)) {
          return triggerSidebarTreeDdlShortcut();
      }
      return triggerSidebarTreeMenuShortcut(event);
  }, [
      activeShortcutPlatform,
      shortcutOptions,
      shouldSidebarTreeKeyboardShortcut,
      triggerSidebarTreeDesignShortcut,
      triggerSidebarTreeDdlShortcut,
      triggerSidebarTreeMenuShortcut,
      triggerSidebarTreeNewQueryShortcut,
  ]);

  const clearSidebarTreeSelection = useCallback(() => {
      setSelectedKeys([]);
      selectedKeysRef.current = [];
      selectedNodesRef.current = [];
      selectionAnchorKeyRef.current = null;
      if (false) {
          setActiveContext(null);
      }
  }, [setActiveContext]);

  const shouldSkipSidebarTreeKeyboardShortcut = useCallback((event: Pick<KeyboardEvent, 'target'>, options?: {
      allowWithContextMenu?: boolean;
  }) => {
      if (isV2CommandSearchOpen) {
          return true;
      }
      if (contextMenu && !options?.allowWithContextMenu) {
          return true;
      }
      if (isEditableShortcutTarget(event.target)) {
          return true;
      }
      if (isSidebarShortcutOverlayTarget(event.target)) {
          return true;
      }
      return false;
  }, [contextMenu, isV2CommandSearchOpen]);

  const consumeSidebarTreeKeyboardEvent = useCallback((event: KeyboardEvent): boolean => {
      const allowWithContextMenu = !!matchSidebarTreeMenuShortcut(event)
          || isSidebarTreeCopyShortcutKeyboardEvent(event)
          || isSidebarTreeClearSelectionKeyboardEvent(event)
          || (() => {
              const sidebarNewQueryBinding = resolveShortcutBinding(shortcutOptions, 'sidebarNewQuery', activeShortcutPlatform);
              if (sidebarNewQueryBinding.enabled && isShortcutMatch(event, sidebarNewQueryBinding.combo)) return true;
              const sidebarDesignTableBinding = resolveShortcutBinding(shortcutOptions, 'sidebarDesignTable', activeShortcutPlatform);
              if (sidebarDesignTableBinding.enabled && isShortcutMatch(event, sidebarDesignTableBinding.combo)) return true;
              const sidebarViewTableDdlBinding = resolveShortcutBinding(shortcutOptions, 'sidebarViewTableDdl', activeShortcutPlatform);
              if (sidebarViewTableDdlBinding.enabled && isShortcutMatch(event, sidebarViewTableDdlBinding.combo)) return true;
              return false;
          })();
      if (shouldSkipSidebarTreeKeyboardShortcut(event, { allowWithContextMenu })) {
          return false;
      }
      if (!shouldSidebarTreeKeyboardShortcut(event.target)) {
          return false;
      }
      if (isSidebarTreeClearSelectionKeyboardEvent(event)) {
          if (getSidebarTreeSelectedCount() <= 0) {
              return false;
          }
          setContextMenu(null);
          clearSidebarTreeSelection();
          return true;
      }
      if (!isSidebarTreeCopyShortcutKeyboardEvent(event)) {
          if (!handleSidebarTreeKeyboardShortcuts(event)) {
              return false;
          }
          setContextMenu(null);
          return true;
      }
      const singleNode = resolveSidebarTreeSingleSelectedNode();
      if (singleNode?.type === 'table') {
          setContextMenu(null);
          void handleCopyTableName(singleNode);
          return true;
      }
      if (!triggerSidebarTreeCopy()) {
          return false;
      }
      setContextMenu(null);
      return true;
  }, [
      activeShortcutPlatform,
      clearSidebarTreeSelection,
      getSidebarTreeSelectedCount,
      handleCopyTableName,
      handleSidebarTreeKeyboardShortcuts,
      resolveSidebarTreeSingleSelectedNode,
      setContextMenu,
      shortcutOptions,
      shouldSidebarTreeKeyboardShortcut,
      shouldSkipSidebarTreeKeyboardShortcut,
      triggerSidebarTreeCopy,
  ]);

  const handleSidebarTreeKeyboardShortcut = useCallback((event: React.KeyboardEvent<HTMLDivElement>) => {
      if (!consumeSidebarTreeKeyboardEvent(event.nativeEvent)) {
          return;
      }
      event.preventDefault();
      event.stopPropagation();
  }, [consumeSidebarTreeKeyboardEvent]);

  useEffect(() => {
      const handleSidebarNewQueryEvent = (event?: Event) => {
          if (!triggerSidebarTreeNewQueryShortcut()) {
              return;
          }
          const detail = (event as CustomEvent<{ markHandled?: () => void }> | undefined)?.detail;
          if (typeof detail?.markHandled === 'function') {
              detail.markHandled();
          }
      };
      window.addEventListener('gonavi:sidebar-new-query', handleSidebarNewQueryEvent as EventListener);
      return () => {
          window.removeEventListener('gonavi:sidebar-new-query', handleSidebarNewQueryEvent as EventListener);
      };
  }, [triggerSidebarTreeNewQueryShortcut]);

  useEffect(() => {
      const handleSidebarViewTableDdlEvent = (event?: Event) => {
          if (!triggerSidebarTreeDdlShortcut()) {
              return;
          }
          const detail = (event as CustomEvent<{ markHandled?: () => void }> | undefined)?.detail;
          if (typeof detail?.markHandled === 'function') {
              detail.markHandled();
          }
      };
      window.addEventListener('gonavi:sidebar-view-table-ddl', handleSidebarViewTableDdlEvent as EventListener);
      return () => {
          window.removeEventListener('gonavi:sidebar-view-table-ddl', handleSidebarViewTableDdlEvent as EventListener);
      };
  }, [triggerSidebarTreeDdlShortcut]);

  useEffect(() => {
      const handleSidebarDesignTableEvent = (event?: Event) => {
          if (!triggerSidebarTreeDesignShortcut()) {
              return;
          }
          const detail = (event as CustomEvent<{ markHandled?: () => void }> | undefined)?.detail;
          if (typeof detail?.markHandled === 'function') {
              detail.markHandled();
          }
      };
      window.addEventListener('gonavi:sidebar-design-table', handleSidebarDesignTableEvent as EventListener);
      return () => {
          window.removeEventListener('gonavi:sidebar-design-table', handleSidebarDesignTableEvent as EventListener);
      };
  }, [triggerSidebarTreeDesignShortcut]);

  useEffect(() => {
      const onWindowKeyDown = (event: KeyboardEvent) => {
          if (!consumeSidebarTreeKeyboardEvent(event)) {
              return;
          }
          event.preventDefault();
          event.stopPropagation();
      };
      window.addEventListener('keydown', onWindowKeyDown, true);
      return () => {
          window.removeEventListener('keydown', onWindowKeyDown, true);
      };
  }, [consumeSidebarTreeKeyboardEvent]);

  const v2CommandSearchPanelProps: SidebarSearchPanelProps<V2CommandSearchItem> = {
    isOpen: isV2CommandSearchOpen,
    searchValue: v2CommandSearchValue,
    activeIndex: v2CommandActiveIndex,
    label: v2CommandSearchLabel,
    placeholder: v2CommandSearchPlaceholder,
    persistedFilter: v2PersistedSidebarFilter,
    persistentFilterEnabled: v2CommandSearchPersistentFilterEnabled,
    objectMode: v2CommandSearchObjectMode,
    flatItems: commandSearchFlatItems,
    sections: {
      goTo: filteredCommandSearchTreeItems,
      actions: filteredCommandSearchActionItems,
      recent: filteredCommandSearchRecentItems,
    },
    inputRef: commandSearchInputRef,
    handlers: {
      onSearchValueChange: handleV2CommandSearchValueChange,
      onKeyDown: handleV2CommandSearchKeyDown,
      onClose: closeV2CommandSearch,
      onItemSelect: (item: V2CommandSearchItem) => runCommandSearchItem(item),
      onItemHover: (key: string) => setV2CommandActiveIndex(commandSearchFlatItems.findIndex((entry) => entry.key === key)),
      onTogglePersistentFilter: toggleV2CommandSearchPersistentFilter,
      onResetFilter: resetV2SidebarFilter,
    },
  };

  // V2 Connection Rail 子组件 props（从原 renderV2ConnectionRail 抽出，保留所有原行为）
  const v2ConnectionRailProps = {
    showLabels: sidebarRailShowLabels,
    sqlLogCount,
    labels: {
      railSystemActions: v2RailSystemActionsLabel,
      railObjectActions: v2RailObjectActionsLabel,
      newGroup: v2NewGroupLabel,
      batchTables: v2BatchTablesLabel,
      batchDatabases: v2BatchDatabasesLabel,
      openExternalSqlFile: v2OpenExternalSqlFileLabel,      sqlExecutionLog: t('app.sidebar.sql_execution_log'),
      tools: v2ToolsLabel,
      settings: v2SettingsLabel,
      settingsTooltip: v2SettingsTooltipLabel,
      expandButtonLabels: v2RailExpandButtonLabelsLabel,
      collapseButtonLabels: v2RailCollapseButtonLabelsLabel,
    },
    handlers: {
      openCreateTagModal: () => { setRenameViewTarget(null); createTagForm.resetFields(); setIsCreateTagModalOpen(true); },
      openBatchTableExport: () => openBatchTableExportWorkbench(),
      openBatchDatabaseExport: () => openBatchDatabaseExportWorkbench(),
      openExternalSqlFile: handleOpenSQLFileFromToolbar,
      toggleLogPanel: onToggleLogPanel,
      openTools: onOpenTools ?? (() => {}),
      openSettings: onOpenSettings ?? (() => {}),
      toggleShowLabels: () => setAppearance({ sidebarRailShowLabels: !sidebarRailShowLabels }),
    },  };

  return (
    <div className={'gn-v2-sidebar-redesign'} style={{ display: 'flex', height: '100%', minHeight: 0 }}>
        {exportProgressModal}
        {<SidebarConnectionRail {...v2ConnectionRailProps} />}
        <div className={'gn-v2-object-explorer'} style={{ display: 'flex', flexDirection: 'column', height: '100%', minWidth: 0, flex: 1 }}>
        <div className="gn-v2-explorer-dock" aria-label={t('sidebar.command_search.object_kind.filter_aria')}>
            <div className="gn-v2-explorer-dock-tools">
                <div className="gn-v2-explorer-search">
                    {!v2UseLegacySidebarFilter ? (
                        <div className="gn-v2-explorer-command-row" data-v2-sidebar-search-mode="command">
                            <button
                                type="button"
                                className="gn-v2-explorer-command-trigger"
                                onClick={() => {
                                    openV2CommandSearch();
                                    onFocusCommandSearch?.();
                                }}
                                aria-label={v2CommandSearchLabel}
                            >
                                <SearchOutlined />
                                <span>{v2PersistedSidebarFilter || v2CommandSearchPlaceholder}</span>
                                {focusSidebarSearchShortcutTokens.length > 0 ? (
                                    <span className="gn-v2-search-shortcut" aria-hidden="true">
                                        {focusSidebarSearchShortcutTokens.map((token, index) => (
                                            <kbd key={`${token}-${index}`}>{token}</kbd>
                                        ))}
                                    </span>
                                ) : null}
                            </button>
                            <Tooltip title={v2PersistedSidebarFilter ? t('sidebar.command_search.reset_filter') : t('sidebar.command_search.no_synced_filter')}>
                                <button
                                    type="button"
                                    className="gn-v2-explorer-filter-action"
                                    aria-label={t('sidebar.command_search.reset_filter')}
                                    disabled={!v2PersistedSidebarFilter}
                                    onClick={resetV2SidebarFilter}
                                >
                                    <ReloadOutlined />
                                </button>
                            </Tooltip>
                        </div>
                    ) : (
                        <div className="gn-v2-explorer-legacy-filter-row" data-v2-sidebar-search-mode="filter">
                            <Input
                                {...noAutoCapInputProps}
                                ref={searchInputRef}
                                value={searchValue}
                                placeholder={t('sidebar.search.placeholder')}
                                onChange={onSearch}
                                size="small"
                                prefix={<SearchOutlined />}
                            />
                            <Tooltip title={searchValue ? t('sidebar.command_search.reset_filter') : t('sidebar.command_search.no_filter_content')}>
                                <button
                                    type="button"
                                    className="gn-v2-explorer-filter-action"
                                    aria-label={t('sidebar.command_search.reset_filter')}
                                    disabled={!searchValue}
                                    onClick={resetV2SidebarFilter}
                                >
                                    <ReloadOutlined />
                                </button>
                            </Tooltip>
                        </div>
                    )}
                </div>
                <div className="gn-v2-active-connection-header" data-object-count={activeConnectionObjectCount}>
                    <div className="gn-v2-active-connection-actions">
                        <Tooltip title={v2ExpandAllLabel}>
                            <Button
                                size="small"
                                type="text"
                                icon={<NodeExpandOutlined />}
                                aria-label={v2ExpandAllLabel}
                                data-sidebar-expand-all-action="true"
                                disabled={v2VisibleTreeData.length === 0}
                                onClick={expandAllSidebarTree}
                            />
                        </Tooltip>
                        <Tooltip title={v2CollapseAllLabel}>
                            <Button
                                size="small"
                                type="text"
                                icon={<NodeCollapseOutlined />}
                                aria-label={v2CollapseAllLabel}
                                data-sidebar-collapse-all-action="true"
                                disabled={expandedKeys.length === 0}
                                onClick={collapseAllSidebarTree}
                            />
                        </Tooltip>
                        {onCreateConnection && (
                            <Tooltip title={t('connection.new')}>
                                <Button
                                    size="small"
                                    type="text"
                                    icon={<PlusOutlined />}
                                    aria-label={t('connection.new')}
                                    data-gonavi-create-connection-action="true"
                                    onClick={onCreateConnection}
                                />
                            </Tooltip>
                        )}
                        <Tooltip title={v2ConnectionActionsLabel}>
                            <Button
                                size="small"
                                type="text"
                                icon={<MoreOutlined />}
                                aria-label={v2ConnectionActionsLabel}
                                disabled={!activeConnection}
                                onClick={(event) => {
                                    if (activeConnection) {
                                        openV2ConnectionContextMenu(event, activeConnection);
                                    }
                                }}
                            />
                        </Tooltip>
                    </div>
                </div>
            </div>
            <div className="gn-v2-selection-path-row">
                <div
                    className="gn-v2-selection-path is-tree"
                    data-sidebar-scroll-context={hasScrollOrSelectionPath ? 'true' : 'false'}
                    title={pathTitle || activeConnectionDisplayName}
                >
                    {(hasScrollOrSelectionPath
                        ? pathRows
                        : (activeConnection?.id
                            ? [{
                                key: 'connection',
                                label: activeConnectionDisplayName,
                                className: 'is-connection',
                                locateKind: 'connection' as const,
                                locateKey: activeConnection.id,
                            }]
                            : [{
                                key: 'connection',
                                label: activeConnectionDisplayName,
                                className: 'is-connection',
                                locateKind: 'connection' as const,
                            }])
                    ).map((row, index, rows) => (
                        <div
                            key={row.key}
                            className={[
                                'gn-v2-selection-path-line',
                                `depth-${index + 1}`,
                                row.className,
                                index === rows.length - 1 ? 'is-leaf' : '',
                            ].filter(Boolean).join(' ')}
                        >
                            <span className="gn-v2-selection-line-guide" aria-hidden="true">
                                <span className="gn-v2-selection-line-rail" />
                                <span className="gn-v2-selection-line-node" />
                            </span>
                            <span className={`gn-v2-selection-crumb ${row.className}`}>{row.label}</span>
                            {(row.locateDetail || row.locateKey) ? (
                                <Tooltip title={v2LocatePathLevelLabel}>
                                    <button
                                        type="button"
                                        className="gn-v2-selection-locate"
                                        aria-label={v2LocatePathLevelLabel}
                                        data-sidebar-path-locate={row.key}
                                        onClick={(event) => {
                                            event.preventDefault();
                                            event.stopPropagation();
                                            locateSelectionPathRow(row);
                                        }}
                                    >
                                        <AimOutlined />
                                    </button>
                                </Tooltip>
                            ) : null}
                        </div>
                    ))}
                </div>
            </div>
        </div>
        <div
            ref={treeContainerRef}
            className={`sidebar-tree-scroll-shell gn-v2-explorer-tree-shell`}
            tabIndex={-1}
            onMouseDown={(event) => {
                if ((event.target as HTMLElement | null)?.closest('.ant-tree')) {
                    // 只武装快捷键，不在 mousedown 抢焦点；否则从编辑器切过来时容易打断双击
                    markSidebarTreeInteraction({ focus: false });
                }
            }}
            onKeyDown={handleSidebarTreeKeyboardShortcut}
            style={{
                flex: 1,
                overflow: 'hidden',
                minHeight: 0,
                outline: 'none',
            }}
        >
            <div className="sidebar-tree-scroll-content">
                <Tree
                    ref={treeRef}
                    multiple
                    showIcon
                    draggable={{
                        icon: false,
                        nodeDraggable: (node: any) => node.type === 'connection' || node.type === 'tag'
                    }}
                    onDragStart={() => {
                        snapshotTreeSelectionBeforeDrag();
                        treeDragSelectSuppressUntilRef.current = Date.now() + 600;
                        setIsTreeDragging(true);
                    }}
                    onDragEnter={() => {
                        treeDragSelectSuppressUntilRef.current = Date.now() + 600;
                        setIsTreeDragging(true);
                    }}
                    onDragEnd={() => {
                        restoreTreeSelectionAfterDrag();
                        setIsTreeDragging(false);
                    }}
                    onDrop={handleDrop}
                    loadData={onLoadData}
                    treeData={v2VisibleTreeData}
                    onDoubleClick={onDoubleClick}
                    onSelect={onSelect}
                    titleRender={titleRender}
                    expandedKeys={expandedKeys}
                    onExpand={onExpand}
                    loadedKeys={loadedKeys}
                    onLoad={setLoadedKeys}
                    autoExpandParent={autoExpandParent}
                    selectedKeys={selectedKeys}
                    blockNode
                    height={effectiveTreeHeight}
                    itemHeight={V2_TREE_ITEM_HEIGHT}
                    scrollWidth={v2TreeHorizontalScrollWidth}
                    onRightClick={onRightClick}
                />
            </div>
        </div>
        </div>
        <SidebarSearchPanel {...v2CommandSearchPanelProps} />

        {contextMenu?.kind && typeof document !== 'undefined' && createPortal(
            <div
                ref={contextMenuPortalRef}
                className={`gn-v2-sidebar-context-menu-portal ${contextMenu.rootClassName || ''}`}
                style={{
                    position: 'fixed',
                    left: contextMenu.x,
                    top: contextMenu.y,
                    zIndex: 10000,
                    width: contextMenu.overlayStyle?.width ?? SIDEBAR_CONTEXT_MENU_FALLBACK_WIDTH,
                    maxWidth: contextMenu.overlayStyle?.maxWidth ?? 'calc(100vw - 24px)',
                    ['--gn-v2-context-menu-max-height' as any]: `${contextMenu.maxHeight ?? SIDEBAR_CONTEXT_MENU_FALLBACK_HEIGHT}px`,
                }}
                onMouseDown={(event) => event.stopPropagation()}
                onClick={(event) => event.stopPropagation()}
                onContextMenu={(event) => event.preventDefault()}
            >
                {renderV2SidebarContextMenuContent(contextMenu)}
            </div>,
            document.body,
        )}

        {contextMenu && !contextMenu.kind && (
            <Dropdown
                menu={{ items: contextMenu.items }}
                open={true}
                onOpenChange={(open) => { if (!open) setContextMenu(null); }}
                trigger={['contextMenu']}
                rootClassName={contextMenu.rootClassName}
                overlayStyle={contextMenu.overlayStyle}
            >
                <div style={{ position: 'fixed', left: contextMenu.x, top: contextMenu.y, width: 1, height: 1 }} />
            </Dropdown>
        )}

        <SidebarEntityModals
            connections={connections}
            connectionTags={connectionTags}
            modalPanelStyle={modalPanelStyle}
            modalSectionStyle={modalSectionStyle}
            modalScrollSectionStyle={modalScrollSectionStyle}
            renderSidebarModalTitle={renderSidebarModalTitle}
            isCreateTagModalOpen={isCreateTagModalOpen}
            setIsCreateTagModalOpen={setIsCreateTagModalOpen}
            createTagForm={createTagForm}
            renameViewTarget={renameViewTarget}
            updateConnectionTag={updateConnectionTag}
            addConnectionTag={addConnectionTag}
            moveConnectionToTag={moveConnectionToTag}
            isCreateDbModalOpen={isCreateDbModalOpen}
            setIsCreateDbModalOpen={setIsCreateDbModalOpen}
            createDbForm={createDbForm}
            handleCreateDatabase={handleCreateDatabase}
            isCreateSchemaModalOpen={isCreateSchemaModalOpen}
            setIsCreateSchemaModalOpen={setIsCreateSchemaModalOpen}
            createSchemaForm={createSchemaForm}
            createSchemaTarget={createSchemaTarget}
            setCreateSchemaTarget={setCreateSchemaTarget}
            handleCreateSchema={handleCreateSchema}
            isRenameSchemaModalOpen={isRenameSchemaModalOpen}
            setIsRenameSchemaModalOpen={setIsRenameSchemaModalOpen}
            renameSchemaForm={renameSchemaForm}
            renameSchemaTarget={renameSchemaTarget}
            setRenameSchemaTarget={setRenameSchemaTarget}
            handleRenameSchema={handleRenameSchema}
            isRenameDbModalOpen={isRenameDbModalOpen}
            setIsRenameDbModalOpen={setIsRenameDbModalOpen}
            renameDbForm={renameDbForm}
            renameDbTarget={renameDbTarget}
            setRenameDbTarget={setRenameDbTarget}
            handleRenameDatabase={handleRenameDatabase}
            isRenameTableModalOpen={isRenameTableModalOpen}
            setIsRenameTableModalOpen={setIsRenameTableModalOpen}
            renameTableForm={renameTableForm}
            renameTableTarget={renameTableTarget}
            setRenameTableTarget={setRenameTableTarget}
            handleRenameTable={handleRenameTable}
            isRenameViewModalOpen={isRenameViewModalOpen}
            setIsRenameViewModalOpen={setIsRenameViewModalOpen}
            renameViewForm={renameViewForm}
            setRenameViewTarget={setRenameViewTarget}
            handleRenameView={handleRenameView}
            isRenameSavedQueryModalOpen={isRenameSavedQueryModalOpen}
            setIsRenameSavedQueryModalOpen={setIsRenameSavedQueryModalOpen}
            renameSavedQueryForm={renameSavedQueryForm}
            renameSavedQueryTarget={renameSavedQueryTarget}
            setRenameSavedQueryTarget={setRenameSavedQueryTarget}
            handleRenameSavedQuery={handleRenameSavedQuery}
        />

        <ExternalSQLFileModal {...externalSQLFileModalProps} />

        <SidebarBatchExportModals
            connections={connections}
            modalPanelStyle={modalPanelStyle}
            modalSectionStyle={modalSectionStyle}
            modalScrollSectionStyle={modalScrollSectionStyle}
            modalHintTextStyle={modalHintTextStyle}
            darkMode={darkMode}
            tableModalTitle={renderSidebarModalTitle(
              <TableOutlined />,
              t('sidebar.modal.batch_tables.title'),
              t('sidebar.modal.batch_tables.description'),
            )}
            databaseModalTitle={renderSidebarModalTitle(
              <DatabaseOutlined />,
              t('sidebar.modal.batch_databases.title'),
              t('sidebar.modal.batch_databases.description'),
            )}
            isBatchModalOpen={isBatchModalOpen}
            setIsBatchModalOpen={setIsBatchModalOpen}
            selectedConnection={selectedConnection}
            selectedDatabase={selectedDatabase}
            availableDatabases={availableDatabases}
            batchTables={batchTables}
            checkedTableKeys={checkedTableKeys}
            setCheckedTableKeys={setCheckedTableKeys}
            batchFilterKeyword={batchFilterKeyword}
            setBatchFilterKeyword={setBatchFilterKeyword}
            batchFilterType={batchFilterType}
            setBatchFilterType={setBatchFilterType}
            batchSelectionScope={batchSelectionScope}
            setBatchSelectionScope={setBatchSelectionScope}
            filteredBatchObjects={filteredBatchObjects}
            groupedBatchObjects={groupedBatchObjects}
            selectionScopeTargetKeys={selectionScopeTargetKeys}
            handleConnectionChange={handleConnectionChange}
            handleDatabaseChange={handleDatabaseChange}
            handleBatchClear={handleBatchClear}
            handleBatchExport={handleBatchExport}
            handleCheckAll={handleCheckAll}
            handleInvertSelection={handleInvertSelection}
            isBatchDbModalOpen={isBatchDbModalOpen}
            setIsBatchDbModalOpen={setIsBatchDbModalOpen}
            selectedDbConnection={selectedDbConnection}
            batchDatabases={batchDatabases}
            checkedDbKeys={checkedDbKeys}
            setCheckedDbKeys={setCheckedDbKeys}
            handleDbConnectionChange={handleDbConnectionChange}
            handleBatchDbExport={handleBatchDbExport}
            handleCheckAllDb={handleCheckAllDb}
            handleInvertSelectionDb={handleInvertSelectionDb}
        />

        <SQLFileExecutionModal
            title={v2OpenExternalSqlFileLabel}
            modalPanelStyle={modalPanelStyle}
            {...sqlFileExecutionModalProps}
        />
        <FindInDatabaseModal
            open={findInDbContext.open}
            onClose={() => setFindInDbContext({ open: false, connectionId: '', dbName: '' })}
            connectionId={findInDbContext.connectionId}
            dbName={findInDbContext.dbName}
        />
        <MessagePublishModal
            open={Boolean(messagePublishTarget)}
            connection={messagePublishTarget?.connection || null}
            executionDbName={messagePublishTarget?.executionDbName || ''}
            defaultDestination={messagePublishTarget?.destination || ''}
            onCancel={() => setMessagePublishTarget(null)}
            onSuccess={handleMessagePublishSuccess}
        />
        <SidebarDdlModal
            open={sidebarDdlModalState.open}
            tableName={sidebarDdlModalState.tableName}
            ddlText={sidebarDdlModalState.ddlText}
            ddlLoading={sidebarDdlModalState.ddlLoading}
            darkMode={darkMode}
            onClose={closeSidebarDdlModal}
            onCopy={copySidebarDdlToClipboard}
            translate={t}
        />
    </div>
  );
});

export default Sidebar;
