import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { BRAND, migrateStorageKeys } from './config/brand'

for (const prev of BRAND.previousStoragePrefixes) migrateStorageKeys(prev)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
