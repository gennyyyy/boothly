import { BRAND } from '../config/brand'

export function Logo({ className }: { className?: string }) {
  return (
    <span className={className}>
      <img src="/favicon.svg" alt="" width={24} height={24} /> {BRAND.name}
    </span>
  )
}
