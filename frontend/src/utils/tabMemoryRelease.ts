import { dispatchReleaseTabQueryResults } from "./queryTabResults";

type TabLike = {
  id?: string;
  type?: string;
};

let resetSharedQueryEditorMetadataFn: (() => void) | null = null;
let clearViewerFilterSnapshotsFn: ((tabIds: string[]) => void) | null = null;
let clearAllViewerFilterSnapshotsFn: (() => void) | null = null;

export const registerQueryEditorSharedMetadataReset = (fn: () => void): void => {
  resetSharedQueryEditorMetadataFn = fn;
};

export const registerViewerFilterSnapshotClearers = (options: {
  clearForTabs: (tabIds: string[]) => void;
  clearAll: () => void;
}): void => {
  clearViewerFilterSnapshotsFn = options.clearForTabs;
  clearAllViewerFilterSnapshotsFn = options.clearAll;
};

const normalizeTabIds = (tabIds: Iterable<string>): string[] => [
  ...new Set(
    [...tabIds]
      .map((id) => String(id || "").trim())
      .filter(Boolean),
  ),
];

const remainingHasQueryEditor = (remainingTabs: TabLike[]): boolean =>
  remainingTabs.some((tab) => String(tab?.type || "").trim() === "query");

/**
 * 关闭标签前主动释放前端大块资源，便于 GC 尽快回收。
 * WebView2 仍可能不把 Working Set 立刻还给 OS，但至少会清掉结果集与共享补全缓存。
 */
export const releaseClosedTabMemory = (options: {
  closedTabIds: string[];
  remainingTabs: TabLike[];
  releaseAll?: boolean;
}): void => {
  const closedTabIds = normalizeTabIds(options.closedTabIds);
  if (closedTabIds.length === 0 && !options.releaseAll) {
    return;
  }

  if (closedTabIds.length > 0) {
    dispatchReleaseTabQueryResults(closedTabIds);
    clearViewerFilterSnapshotsFn?.(closedTabIds);
  }

  if (options.releaseAll) {
    clearAllViewerFilterSnapshotsFn?.();
    resetSharedQueryEditorMetadataFn?.();
    return;
  }

  if (!remainingHasQueryEditor(options.remainingTabs)) {
    resetSharedQueryEditorMetadataFn?.();
  }
};
