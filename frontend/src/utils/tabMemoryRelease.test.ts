import { beforeEach, describe, expect, it, vi } from "vitest";

const dispatchReleaseMock = vi.fn();

vi.mock("./queryTabResults", () => ({
  dispatchReleaseTabQueryResults: (...args: unknown[]) => dispatchReleaseMock(...args),
}));

describe("tabMemoryRelease", () => {
  beforeEach(() => {
    vi.resetModules();
    dispatchReleaseMock.mockReset();
  });

  it("releases closed tab results and clears snapshots for each closed tab", async () => {
    const clearForTabs = vi.fn();
    const clearAll = vi.fn();
    const resetShared = vi.fn();
    const {
      registerQueryEditorSharedMetadataReset,
      registerViewerFilterSnapshotClearers,
      releaseClosedTabMemory,
    } = await import("./tabMemoryRelease");

    registerQueryEditorSharedMetadataReset(resetShared);
    registerViewerFilterSnapshotClearers({
      clearForTabs,
      clearAll,
    });

    releaseClosedTabMemory({
      closedTabIds: ["tab-a", "tab-b", "tab-a"],
      remainingTabs: [{ id: "tab-c", type: "query" }],
    });

    expect(dispatchReleaseMock).toHaveBeenCalledWith(["tab-a", "tab-b"]);
    expect(clearForTabs).toHaveBeenCalledWith(["tab-a", "tab-b"]);
    expect(clearAll).not.toHaveBeenCalled();
    expect(resetShared).not.toHaveBeenCalled();
  });

  it("resets shared query metadata when no query tabs remain", async () => {
    const clearForTabs = vi.fn();
    const clearAll = vi.fn();
    const resetShared = vi.fn();
    const {
      registerQueryEditorSharedMetadataReset,
      registerViewerFilterSnapshotClearers,
      releaseClosedTabMemory,
    } = await import("./tabMemoryRelease");

    registerQueryEditorSharedMetadataReset(resetShared);
    registerViewerFilterSnapshotClearers({
      clearForTabs,
      clearAll,
    });

    releaseClosedTabMemory({
      closedTabIds: ["tab-a"],
      remainingTabs: [{ id: "tab-b", type: "table" }],
    });

    expect(resetShared).toHaveBeenCalledTimes(1);
  });

  it("clears everything on releaseAll", async () => {
    const clearForTabs = vi.fn();
    const clearAll = vi.fn();
    const resetShared = vi.fn();
    const {
      registerQueryEditorSharedMetadataReset,
      registerViewerFilterSnapshotClearers,
      releaseClosedTabMemory,
    } = await import("./tabMemoryRelease");

    registerQueryEditorSharedMetadataReset(resetShared);
    registerViewerFilterSnapshotClearers({
      clearForTabs,
      clearAll,
    });

    releaseClosedTabMemory({
      closedTabIds: ["tab-a", "tab-b"],
      remainingTabs: [],
      releaseAll: true,
    });

    expect(dispatchReleaseMock).toHaveBeenCalledWith(["tab-a", "tab-b"]);
    expect(clearForTabs).toHaveBeenCalledWith(["tab-a", "tab-b"]);
    expect(clearAll).toHaveBeenCalledTimes(1);
    expect(resetShared).toHaveBeenCalledTimes(1);
  });
});
