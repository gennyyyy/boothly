import { useBoothStore } from '../store/boothStore.ts'

/**
 * Global storage failure banner. The in-memory session keeps working; only saving is
 * affected, so the copy promises nothing more than that.
 */
export function StorageBanner() {
  const storageError = useBoothStore((state) => state.storageError)
  const setStorageError = useBoothStore((state) => state.setStorageError)

  if (!storageError) return null

  return (
    <div role="alert" className="border-b border-danger-line bg-danger-surface text-danger">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-2 px-4 py-2 text-sm sm:px-6">
        <p className="min-w-0 flex-1 break-words">
          <strong className="font-semibold">Can’t save on this device.</strong>{' '}
          Your work stays in this tab only. <span className="opacity-80">({storageError})</span>
        </p>
        <button
          type="button"
          onClick={() => setStorageError(null)}
          className="min-h-11 rounded-full border border-danger-line px-3 text-xs font-semibold hover:bg-raised"
        >
          Dismiss
        </button>
      </div>
    </div>
  )
}
