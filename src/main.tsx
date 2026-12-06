import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { BRAND, migrateStorageKeys } from './config/brand.ts'
import { useBoothStore } from './store/boothStore.ts'

for (const prev of BRAND.previousStoragePrefixes) migrateStorageKeys(prev)
useBoothStore.getState().loadInitial()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
