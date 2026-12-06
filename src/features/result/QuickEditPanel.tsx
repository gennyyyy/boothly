/**
 * Quick edits after capture. Every change goes through store actions, so the designer
 * history (undo/redo) applies to background/frame/footer/date edits.
 */
import { useState } from 'react'
import { useBoothStore } from '../../store/boothStore.ts'
import type { LayoutType } from '../../types/design.ts'
import { BackgroundPanel } from '../designer/BackgroundPanel.tsx'
import { FramePanel } from '../designer/FramePanel.tsx'
import { SegmentedField, ToggleField } from '../designer/fields.tsx'
import { buttonClass, hintClass, inputClass, labelClass, sectionHeadingClass } from '../designer/ui.ts'
import { card } from '../camera/styles.ts'

const LAYOUT_OPTIONS: readonly { value: LayoutType; label: string }[] = [
  { value: 'vertical', label: 'Vertical strip' },
  { value: 'horizontal', label: 'Horizontal strip' },
  { value: 'grid-2x2', label: '2×2 grid' },
  { value: 'grid-2x3', label: '2×3 grid' },
  { value: 'polaroid', label: 'Polaroid' },
]

export function QuickEditPanel() {
  const design = useBoothStore((state) => state.design)
  const layout = useBoothStore((state) => state.layout)
  const photos = useBoothStore((state) => state.photos)
  const history = useBoothStore((state) => state.history)
  const updateDesign = useBoothStore((state) => state.updateDesign)
  const applyLayoutPreset = useBoothStore((state) => state.applyLayoutPreset)
  const setPhotoCount = useBoothStore((state) => state.setPhotoCount)
  const undo = useBoothStore((state) => state.undo)
  const redo = useBoothStore((state) => state.redo)

  // Footer text is committed on blur so typing is one undo step, not one per keystroke.
  // While not editing (`draft === null`) the field shows the store value, so undo/redo
  // and templates stay in sync without an effect.
  const [draft, setDraft] = useState<string | null>(null)
  const footerDraft = draft ?? design.footerText

  const commitFooter = (): void => {
    if (draft !== null && draft !== design.footerText) updateDesign({ footerText: draft })
    setDraft(null)
  }

  // Presets suggest a slot count; the captured photos outrank it, so rebuild the slots
  // to match them immediately after switching (photos map to slots in reading order).
  const changeLayout = (type: LayoutType): void => {
    applyLayoutPreset(type)
    setPhotoCount(photos.length)
  }

  return (
    <section className={`${card} space-y-4`} aria-labelledby="result-edit-heading">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="result-edit-heading" className="text-base font-semibold text-gray-900">
          Quick edits
        </h2>
        <div className="flex gap-2">
          <button
            type="button"
            className={buttonClass}
            onClick={undo}
            disabled={history.past.length === 0}
          >
            Undo
          </button>
          <button
            type="button"
            className={buttonClass}
            onClick={redo}
            disabled={history.future.length === 0}
          >
            Redo
          </button>
        </div>
      </div>

      <div className="space-y-1">
        <SegmentedField
          label="Layout"
          value={layout.type}
          options={LAYOUT_OPTIONS}
          onChange={changeLayout}
        />
        <p className={hintClass}>
          Switching layout rebuilds the slots to fit your {photos.length} captured photo
          {photos.length === 1 ? '' : 's'}.
        </p>
      </div>

      <div className="space-y-2">
        <h3 className={sectionHeadingClass}>Background</h3>
        <BackgroundPanel
          background={design.background}
          onChange={(background) => updateDesign({ background })}
        />
      </div>

      <div className="space-y-2">
        <h3 className={sectionHeadingClass}>Frame</h3>
        <FramePanel frame={design.frame} onChange={(frame) => updateDesign({ frame })} />
      </div>

      <div className="space-y-1">
        <label htmlFor="result-footer-text" className={labelClass}>
          Footer text
        </label>
        <input
          id="result-footer-text"
          type="text"
          className={`${inputClass} w-full`}
          maxLength={200}
          value={footerDraft}
          onChange={(event) => setDraft(event.currentTarget.value)}
          onBlur={commitFooter}
          onKeyDown={(event) => {
            if (event.key === 'Enter') event.currentTarget.blur()
          }}
        />
        <p className={hintClass}>
          {'{{brand}}'} is replaced with the app name when rendered. Leave empty for no footer.
        </p>
      </div>

      <ToggleField
        label="Date stamp"
        checked={design.dateStamp}
        onChange={(dateStamp) => updateDesign({ dateStamp })}
      />
    </section>
  )
}
