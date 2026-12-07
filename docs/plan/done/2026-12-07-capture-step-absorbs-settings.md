# Capture absorbs photo settings; settings step removed

> Bounded flow change. Confirmed with user 2026-12-07.

**Goal:** Remove the dedicated Settings step. The booth starts on Capture, which owns camera setup and the photo settings, then goes to Review.

**Architecture:** Booth step machine shrinks to `capture → review`. `SettingsPanel` moves into `CaptureStep` inside a native `<details open>` disclosure. The capture sequence learns to follow photo-count changes while idle. No schema, storage, template, compositor, or API changes.

## Confirmed decisions

- Two steps only: Capture → Review. `SettingsStep.tsx` is deleted.
- The capture screen already handles camera permission/device setup and upload fallback, so nothing else moves.
- Photo settings render in a `<details open>` titled "Photo settings" below the capture actions (not above the Start button), hidden during single-photo retakes.
- Inputs inside the settings are disabled once a run is active (any phase other than `idle`), so the photo count cannot change mid-run.
- Changing photo count while idle resets the sequence `total` (pure helper + test).
- The duplicate "Mirror preview" toggle inside `SettingsPanel` is removed; the quick checkbox beside the camera stays.
- The "Back to settings" link on a fresh capture is removed (the booth header's "Leave booth" covers leaving). "Cancel retake" stays for retakes.
- README flow references updated to `capture → review`.

## Files

- Modify: `src/store/boothStore.ts` — `BoothStep = 'capture' | 'review'`; initial `boothStep: 'capture'`.
- Modify: `src/components/stepperSteps.ts` — `BOOTH_STEPS` = Capture, Review.
- Modify: `src/components/stepperSteps.test.ts` — update order and status cases to the two-step flow.
- Modify: `src/pages/BoothPage.tsx` — drop the `SettingsStep` import and render.
- Delete: `src/features/booth/SettingsStep.tsx`.
- Modify: `src/features/booth/CaptureStep.tsx` — header cancel only for retakes; render the photo-settings disclosure for fresh runs; keep everything else.
- Modify: `src/features/camera/SettingsPanel.tsx` — remove the mirror toggle (keep auto-advance/sound); its outer card remains.
- Modify: `src/features/camera/sequence.ts` — add `syncIdleSequence(state, config)`: returns the same state unless it is `idle`, has no retake, and its `total` differs from `createSequence(config).total`, in which case it returns a fresh idle sequence.
- Modify: `src/features/camera/sequence.test.ts` — cases: idle + changed count resets total; idle + same count returns the same object; countdown state unchanged; retake state unchanged.
- Modify: `src/features/camera/useCaptureSequence.ts` — after the existing ref-sync effect, an effect keyed on `settings.photoCount` that runs `setState((current) => syncIdleSequence(current, configRef.current))`.
- Modify: `src/features/designer/TemplateLibrary.tsx` — `startWithTemplate` sets `'capture'` instead of `'settings'`.
- Modify: `README.md` — two-step flow wording (`settings → capture → review` → `capture → review`, step-screens line).

## Settings disclosure (CaptureStep)

Render only when `retakeIndex === null`:

```tsx
<details open className="...">
  <summary className="cursor-pointer text-base font-semibold text-gray-900">Photo settings</summary>
  <fieldset disabled={state.phase !== 'idle'} className="mt-3 min-w-0">
    <SettingsPanel />
  </fieldset>
</details>
```

Place it after the capture action buttons and busy/notice messages, before the privacy note. Keep the camera preview, mirror checkbox, device selector, status label, Start/Take-next button, and upload fallback exactly where they are.

`SettingsPanel` becomes content without an internal heading (its card stays); use an `aria-label` on the section instead of the old `aria-labelledby`/`h3`, so "Photo settings" is not repeated.

## Acceptance

- `npm test` (updated stepper + sequence tests), `npm run build`, `npm run lint`, `npm run check:brand` all pass.
- Manual: `/booth` opens directly on Capture with the camera setup when permission is pending; "Photo settings" is expanded by default and collapses; changing "Photos per strip" then starting shoots that many; starting disables the settings controls; retaking one photo hides the settings and shows "Cancel retake"; Review still receives the photos; "Use this template" on Home lands on Capture.
