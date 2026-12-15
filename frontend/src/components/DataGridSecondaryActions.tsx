import React from 'react';
import { Button, Popover, Tooltip } from 'antd';
import {
  AimOutlined,
  ConsoleSqlOutlined,
  EditOutlined,
  FileTextOutlined,
  LinkOutlined,
  TableOutlined,
} from '@ant-design/icons';
import { t as defaultTranslate, type I18nParams } from '../i18n';

type GridViewMode = 'table' | 'json' | 'text' | 'fields' | 'ddl' | 'er';

export type DataGridSecondaryActionsTranslate = (key: string, params?: I18nParams) => string;

export interface DataGridSecondaryActionsProps {
  canViewDdl: boolean;
  canOpenObjectDesigner: boolean;
  viewMode: GridViewMode;
  ddlLoading: boolean;
  showColumnComment: boolean;
  showColumnType: boolean;
  mergedDisplayCount: number;
  pendingChangeCount: number;
  resultViewSwitcher: React.ReactNode;
  columnInfoSettingContent: React.ReactNode;
  columnQuickFindContent: React.ReactNode;
  columnQuickFindOpen?: boolean;
  onColumnQuickFindOpenChange?: (open: boolean) => void;
  jumpColumnShortcutLabel?: string;
  pageFindContent: React.ReactNode;
  paginationContent: React.ReactNode;
  onViewModeChange: (nextMode: GridViewMode) => void;
  dataPanelOpen: boolean;
  isTableSurfaceActive: boolean;
  onToggleDataPanel: () => void;
  onOpenTableDdl: () => void;
  translate?: DataGridSecondaryActionsTranslate;
}

const DataGridSecondaryActions: React.FC<DataGridSecondaryActionsProps> = ({
  canViewDdl,
  canOpenObjectDesigner,
  viewMode,
  ddlLoading,
  showColumnComment,
  showColumnType,
  mergedDisplayCount,
  pendingChangeCount,
  resultViewSwitcher,
  columnInfoSettingContent,
  columnQuickFindContent,
  columnQuickFindOpen,
  onColumnQuickFindOpenChange,
  jumpColumnShortcutLabel,
  pageFindContent,
  paginationContent,
  onViewModeChange,
  dataPanelOpen,
  isTableSurfaceActive,
  onToggleDataPanel,
  onOpenTableDdl,
  translate = defaultTranslate,
}) => {
  const fieldsActionLabel = canOpenObjectDesigner
      ? translate('data_grid.secondary.object_design')
      : translate('data_grid.column_settings.field_info');
  const fieldsActionIcon = canOpenObjectDesigner ? <EditOutlined /> : <FileTextOutlined />;
  const jumpColumnLabel = translate('data_grid.secondary.jump_column');
  const normalizedJumpColumnShortcut = String(jumpColumnShortcutLabel || '').trim();
  const jumpColumnTooltip = !columnQuickFindOpen && normalizedJumpColumnShortcut && normalizedJumpColumnShortcut !== '-'
    ? `${jumpColumnLabel} (${normalizedJumpColumnShortcut})`
    : jumpColumnLabel;
  const viewTabItems: Array<{ key: GridViewMode; label: string; icon: React.ReactNode; disabled?: boolean }> = [
    { key: 'table', label: translate('data_grid.secondary.data_preview'), icon: <TableOutlined /> },
    { key: 'fields', label: fieldsActionLabel, icon: fieldsActionIcon },
    { key: 'ddl', label: translate('data_grid.secondary.view_ddl'), icon: <ConsoleSqlOutlined />, disabled: !canViewDdl },
    { key: 'er', label: translate('data_grid.secondary.er_diagram'), icon: <LinkOutlined /> },
  ];

  return (
    <div data-grid-secondary-actions="true" className="gn-v2-data-grid-statusbar">
      <div className="gn-v2-data-grid-status-main">
        <div className="gn-v2-data-grid-view-tabs">
          {viewTabItems.map((item) => (
            <Button
              data-grid-ddl-action={item.key === 'ddl' && canViewDdl ? 'true' : undefined}
              key={item.key}
              size="small"
              type={viewMode === item.key || (item.key === 'table' && (viewMode === 'json' || viewMode === 'text')) ? 'primary' : 'text'}
              icon={item.icon}
              disabled={item.disabled}
              loading={item.key === 'ddl' && ddlLoading}
              onClick={() => {
                if (item.key === 'table') {
                  onViewModeChange('table');
                  return;
                }
                onViewModeChange(item.key);
              }}
            >
              {item.label}
            </Button>
          ))}
        </div>
        <div className="gn-v2-toolbar-divider" />
        {resultViewSwitcher}
        <Popover trigger="click" placement="topRight" content={columnInfoSettingContent}>
          <Button
            data-grid-column-display-action="true"
            size="small"
            type={showColumnComment || showColumnType ? 'primary' : 'text'}
            icon={<FileTextOutlined />}
          >
            {translate('data_grid.secondary.column_display')}
          </Button>
        </Popover>
        <Popover
          trigger="click"
          placement="topRight"
          open={columnQuickFindOpen}
          onOpenChange={onColumnQuickFindOpenChange}
          afterOpenChange={(open) => {
            if (!open) {
              return;
            }
            window.requestAnimationFrame(() => {
              const popover = document.querySelector(
                '[data-grid-column-quick-find-popover="true"]',
              );
              const input = popover?.querySelector('input') as HTMLInputElement | null;
              if (!input) {
                return;
              }
              input.focus();
              input.select();
            });
          }}
          content={(
            <div data-grid-column-quick-find-popover="true" style={{ padding: 4 }}>
              {columnQuickFindContent}
            </div>
          )}
        >
          <Tooltip title={jumpColumnTooltip}>
            <Button
              data-grid-column-quick-find-action="true"
              size="small"
              type={columnQuickFindOpen ? 'primary' : 'text'}
              icon={<AimOutlined />}
            >
              {jumpColumnLabel}
            </Button>
          </Tooltip>
        </Popover>
        {pageFindContent}
        <div className="gn-v2-data-grid-status-center">
          <span className="gn-v2-data-grid-live">{translate('data_grid.secondary.live')}</span>
          <span>{translate('data_grid.secondary.row_count', { count: mergedDisplayCount })}</span>
          <span>{translate('data_grid.secondary.pending_changes', { count: pendingChangeCount })}</span>
        </div>
      </div>
      <div className="gn-v2-data-grid-status-right">
        {paginationContent}
      </div>
    </div>
  );
};

export default DataGridSecondaryActions;
