import { create } from 'zustand'
import { newId } from '../lib/id.ts'
import { LAYOUT_PRESETS, clampPhotoCount, suggestedPhotoCount, syncSlots } from '../lib/layouts.ts'
import { loadSettings, loadTemplates, saveSettings, saveTemplates } from '../lib/storage.ts'
import { STARTER_TEMPLATES } from '../templates/starterTemplates.ts'
import type {
  BoothSettings,
  CapturedPhoto,
  DesignElement,
  ElementBase,
  ImageProps,
  LayoutConfig,
  LayoutType,
  PhotoSlotProps,
  ShapeProps,
  StickerProps,
  StripDesign,
  Template,
  TextProps,
} from '../types/design.ts'

export type BoothStep = 'capture' | 'review'

export interface BoothState {
  settings: BoothSettings
  photos: CapturedPhoto[]
  cameraActive: boolean
  boothStep: BoothStep
  templateId: string | null
  layout: LayoutConfig
  design: StripDesign
  selectedElementId: string | null
  history: { past: StripDesign[]; future: StripDesign[] }
  templates: Template[]
  storageError: string | null
}

type PropsPatch = Partial<TextProps> & Partial<StickerProps> & Partial<ShapeProps> &
  Partial<ImageProps> & Partial<PhotoSlotProps>
export type ElementPatch = Partial<Omit<ElementBase, 'id'>> & { props?: PropsPatch }

export interface BoothActions {
  setSetting: <K extends keyof BoothSettings>(key: K, value: BoothSettings[K]) => void
  setBoothStep: (step: BoothStep) => void
  setCameraActive: (active: boolean) => void
  setPhotos: (photos: CapturedPhoto[]) => void
  retakeSlot: (index: number, photo: CapturedPhoto) => void
  applyTemplate: (template: Template) => void
  applyLayoutPreset: (type: LayoutType) => void
  setLayout: (patch: Partial<LayoutConfig>) => void
  setPhotoCount: (count: number) => void
  updateDesign: (patch: Partial<StripDesign>, history?: boolean) => void
  addElement: (element: DesignElement) => void
  updateElement: (id: string, patch: ElementPatch) => void
  removeElement: (id: string) => void
  duplicateElement: (id: string) => void
  reorderElement: (id: string, direction: 'up' | 'down') => void
  selectElement: (id: string | null) => void
  undo: () => void
  redo: () => void
  saveTemplate: (name: string) => Template
  deleteTemplate: (id: string) => void
  renameTemplate: (id: string, name: string) => void
  duplicateTemplate: (id: string) => void
  setStorageError: (message: string | null) => void
  loadInitial: () => void
}

const HISTORY_LIMIT = 50

const isPhotoSlot = (element: DesignElement): boolean => element.type === 'photoSlot'

/** A fresh store starts on the first starter (Minimal); the picker derives its selection from it. */
const DEFAULT_TEMPLATE = STARTER_TEMPLATES[0]

/** Derived, never hardcoded: keeps `photoCount === photoSlot count` true on first render. */
const DEFAULT_PHOTO_COUNT = DEFAULT_TEMPLATE.design.elements.filter(isPhotoSlot).length

const DEFAULT_SETTINGS: BoothSettings = {
  photoCount: DEFAULT_PHOTO_COUNT,
  countdownSeconds: 3,
  intervalSeconds: 2,
  mirrorPreview: true,
  filter: 'none',
  autoAdvance: true,
  soundEnabled: true,
  theme: 'light',
}

const withSnapshot = (
  history: BoothState['history'],
  design: StripDesign,
): BoothState['history'] => ({
  past: [...history.past, design].slice(-HISTORY_LIMIT),
  future: [],
})

const maxZIndex = (elements: DesignElement[]): number =>
  elements.reduce((max, element) => Math.max(max, element.zIndex), 0)

export const useBoothStore = create<BoothState & BoothActions>((set, get) => {
  const persistSettings = (settings: BoothSettings): void => {
    const result = saveSettings(settings)
    if (!result.ok) set({ storageError: result.error })
  }

  const persistTemplates = (templates: Template[]): void => {
    const result = saveTemplates(templates)
    if (!result.ok) set({ storageError: result.error })
  }

  // The photoCount → photoSlot invariant is enforced here and nowhere else.
  const changePhotoCount = (state: BoothState, count: number) => {
    const photoCount = clampPhotoCount(count)
    return {
      settings: { ...state.settings, photoCount },
      design: syncSlots(state.design, state.layout, photoCount),
      history: { past: [], future: [] },
    }
  }

  return {
    settings: DEFAULT_SETTINGS,
    photos: [],
    cameraActive: false,
    boothStep: 'capture',
    templateId: DEFAULT_TEMPLATE.id,
    layout: DEFAULT_TEMPLATE.layout,
    design: DEFAULT_TEMPLATE.design,
    selectedElementId: null,
    history: { past: [], future: [] },
    templates: [],
    storageError: null,

    setSetting: (key, value) => {
      if (key === 'photoCount') {
        get().setPhotoCount(Number(value))
        return
      }
      set((state) => {
        const settings: BoothSettings = { ...state.settings }
        settings[key] = value
        return { settings }
      })
      persistSettings(get().settings)
    },

    setBoothStep: (boothStep) => set({ boothStep }),
    setCameraActive: (cameraActive) => set({ cameraActive }),
    setPhotos: (photos) => set({ photos }),

    retakeSlot: (index, photo) =>
      set((state) => ({
        photos:
          index >= 0 && index < state.photos.length
            ? state.photos.map((existing, i) => (i === index ? photo : existing))
            : [...state.photos, photo],
      })),

    applyTemplate: (template) => {
      const slotCount = template.design.elements.filter(isPhotoSlot).length
      const photoCount = clampPhotoCount(slotCount || suggestedPhotoCount(template.layout))
      set((state) => ({
        templateId: template.id,
        layout: template.layout,
        settings: { ...state.settings, photoCount },
        // Keep the template's authored slot geometry; only regenerate when it is unusable.
        design:
          slotCount > 0 && slotCount <= 8
            ? template.design
            : syncSlots(template.design, template.layout, photoCount),
        selectedElementId: null,
        history: { past: [], future: [] },
      }))
      persistSettings(get().settings)
    },

    applyLayoutPreset: (type) => {
      const layout = LAYOUT_PRESETS[type]
      const photoCount = suggestedPhotoCount(layout)
      set((state) => ({
        layout,
        settings: { ...state.settings, photoCount },
        design: syncSlots(state.design, layout, photoCount),
        history: { past: [], future: [] },
      }))
      persistSettings(get().settings)
    },

    setLayout: (patch) => {
      set((state) => {
        const layout: LayoutConfig = { ...state.layout, ...patch }
        return {
          layout,
          design: syncSlots(state.design, layout, state.settings.photoCount),
          history: { past: [], future: [] },
        }
      })
    },

    setPhotoCount: (count) => {
      set((state) => changePhotoCount(state, count))
      persistSettings(get().settings)
    },

    updateDesign: (patch, history = true) =>
      set((state) => ({
        design: { ...state.design, ...patch },
        history: history ? withSnapshot(state.history, state.design) : state.history,
      })),

    addElement: (element) =>
      set((state) => ({
        design: { ...state.design, elements: [...state.design.elements, element] },
        selectedElementId: element.id,
        history: withSnapshot(state.history, state.design),
      })),

    updateElement: (id, patch) =>
      set((state) => ({
        design: {
          ...state.design,
          elements: state.design.elements.map((element) =>
            element.id === id
              ? ({ ...element, ...patch, props: { ...element.props, ...patch.props } } as DesignElement)
              : element,
          ),
        },
        history: withSnapshot(state.history, state.design),
      })),

    removeElement: (id) =>
      set((state) => ({
        design: {
          ...state.design,
          elements: state.design.elements.filter((element) => element.id !== id),
        },
        selectedElementId: state.selectedElementId === id ? null : state.selectedElementId,
        history: withSnapshot(state.history, state.design),
      })),

    duplicateElement: (id) =>
      set((state) => {
        const source = state.design.elements.find((element) => element.id === id)
        if (!source) return {}
        const copy: DesignElement = {
          ...source,
          id: newId(),
          x: source.x + 16,
          y: source.y + 16,
          zIndex: maxZIndex(state.design.elements) + 1,
        }
        return {
          design: { ...state.design, elements: [...state.design.elements, copy] },
          selectedElementId: copy.id,
          history: withSnapshot(state.history, state.design),
        }
      }),

    reorderElement: (id, direction) =>
      set((state) => {
        const ordered = [...state.design.elements].sort((a, b) => a.zIndex - b.zIndex)
        const index = ordered.findIndex((element) => element.id === id)
        const target = direction === 'up' ? index + 1 : index - 1
        if (index === -1 || target < 0 || target >= ordered.length) return {}

        const next = [...ordered]
        next[index] = ordered[target]
        next[target] = ordered[index]
        const zById = new Map(next.map((element, position) => [element.id, position]))
        return {
          design: {
            ...state.design,
            elements: state.design.elements.map((element) => ({
              ...element,
              zIndex: zById.get(element.id) ?? element.zIndex,
            })) as DesignElement[],
          },
          history: withSnapshot(state.history, state.design),
        }
      }),

    selectElement: (selectedElementId) => set({ selectedElementId }),

    undo: () =>
      set((state) => {
        const previous = state.history.past.at(-1)
        if (previous === undefined) return {}
        return {
          design: previous,
          history: {
            past: state.history.past.slice(0, -1),
            future: [state.design, ...state.history.future].slice(0, HISTORY_LIMIT),
          },
          selectedElementId: null,
        }
      }),

    redo: () =>
      set((state) => {
        const next = state.history.future[0]
        if (next === undefined) return {}
        return {
          design: next,
          history: {
            past: [...state.history.past, state.design].slice(-HISTORY_LIMIT),
            future: state.history.future.slice(1),
          },
          selectedElementId: null,
        }
      }),

    saveTemplate: (name) => {
      const template: Template = {
        id: newId(),
        name: name.trim() || 'Untitled',
        layout: get().layout,
        design: get().design,
        thumbnail: null,
        createdAt: new Date().toISOString(),
      }
      const templates = [...get().templates, template]
      set({ templates })
      persistTemplates(templates)
      return template
    },

    deleteTemplate: (id) => {
      const templates = get().templates.filter((template) => template.id !== id)
      set({ templates })
      persistTemplates(templates)
    },

    renameTemplate: (id, name) => {
      const templates = get().templates.map((template) =>
        template.id === id ? { ...template, name } : template,
      )
      set({ templates })
      persistTemplates(templates)
    },

    duplicateTemplate: (id) => {
      const source = get().templates.find((template) => template.id === id)
      if (!source) return
      const templates = [
        ...get().templates,
        {
          ...source,
          id: newId(),
          name: `${source.name} copy`,
          createdAt: new Date().toISOString(),
        },
      ]
      set({ templates })
      persistTemplates(templates)
    },

    setStorageError: (storageError) => set({ storageError }),

    loadInitial: () => {
      const settingsResult = loadSettings()
      const templatesResult = loadTemplates()
      const errors: string[] = []
      const patch: Partial<BoothState> = {}

      if (settingsResult.ok && settingsResult.value) {
        const settings = settingsResult.value
        patch.settings = settings
        patch.design = syncSlots(get().design, get().layout, settings.photoCount)
      } else if (!settingsResult.ok) {
        errors.push(`settings: ${settingsResult.error}`)
      }

      if (templatesResult.ok && templatesResult.value) {
        patch.templates = templatesResult.value
      } else if (!templatesResult.ok) {
        errors.push(`templates: ${templatesResult.error}`)
      }

      if (errors.length > 0) patch.storageError = errors.join('; ')
      set(patch)
    },
  }
})
