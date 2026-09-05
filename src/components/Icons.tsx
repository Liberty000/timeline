import type React from "react"

interface IconProps extends React.SVGProps<SVGSVGElement> {
  size?: number
  className?: string
}

interface ActiveIconProps extends IconProps {
  active?: boolean
}

const IconFrame: React.FC<IconProps> = ({ size = 20, className = "", children, ...props }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    className={className}
    aria-hidden="true"
    focusable="false"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    {children}
  </svg>
)

export function ClockIcon({ size = 20, ...props }: IconProps) {
  return (
    <IconFrame size={size} {...props}>
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </IconFrame>
  )
}

export function CalendarIcon({ size = 20, ...props }: IconProps) {
  return (
    <IconFrame size={size} {...props}>
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </IconFrame>
  )
}

export function ChevronLeftIcon({ size = 20, ...props }: IconProps) {
  return (
    <IconFrame size={size} strokeWidth={2.5} {...props}>
      <path d="m15 18-6-6 6-6" />
    </IconFrame>
  )
}

export function ChevronRightIcon({ size = 20, ...props }: IconProps) {
  return (
    <IconFrame size={size} strokeWidth={2.5} {...props}>
      <path d="m9 18 6-6-6-6" />
    </IconFrame>
  )
}

export function PencilIcon({ size = 18, ...props }: IconProps) {
  return (
    <IconFrame size={size} {...props}>
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
    </IconFrame>
  )
}

export function SaveFlowerIcon({ size = 18, ...props }: IconProps) {
  return (
    <IconFrame size={size} {...props}>
      <path d="M12 3a2.5 2.5 0 0 0-2.5 2.5c0 1.5 1.5 2.5 2.5 2.5s2.5-1 2.5-2.5A2.5 2.5 0 0 0 12 3Z" />
      <path d="M12 21a2.5 2.5 0 0 0 2.5-2.5c0-1.5-1.5-2.5-2.5-2.5s-2.5 1-2.5 2.5A2.5 2.5 0 0 0 12 21Z" />
      <path d="M3 12a2.5 2.5 0 0 0 2.5 2.5c1.5 0 2.5-1.5 2.5-2.5S7 9.5 5.5 9.5A2.5 2.5 0 0 0 3 12Z" />
      <path d="M21 12a2.5 2.5 0 0 0-2.5-2.5c-1.5 0-2.5 1.5-2.5 2.5s1 2.5 2.5 2.5A2.5 2.5 0 0 0 21 12Z" />
      <circle cx="12" cy="12" r="2.5" fill="currentColor" />
    </IconFrame>
  )
}

export function LeafIcon({ size = 20, ...props }: IconProps) {
  return (
    <IconFrame size={size} {...props}>
      <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 3.5 1 8a7 7 0 0 1-13.9.7" />
      <path d="M9 22v-3H6" />
    </IconFrame>
  )
}

export function TrashIcon({ size = 16, ...props }: IconProps) {
  return (
    <IconFrame size={size} {...props}>
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
      <line x1="10" y1="11" x2="10" y2="17" />
      <line x1="14" y1="11" x2="14" y2="17" />
    </IconFrame>
  )
}

export const TabRecordIcon: React.FC<ActiveIconProps> = ({ active = false, size = 24, ...props }) => (
  <IconFrame size={size} fill={active ? "currentColor" : "none"} {...props}>
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" stroke={active ? "white" : "currentColor"} strokeWidth={active ? 2.5 : 2} fill="none" />
  </IconFrame>
)

export const TabStatsIcon: React.FC<ActiveIconProps> = ({ active = false, size = 24, ...props }) => (
  <IconFrame size={size} fill={active ? "currentColor" : "none"} strokeWidth={active ? 3 : 2} {...props}>
    <line x1="18" y1="20" x2="18" y2="10" />
    <line x1="12" y1="20" x2="12" y2="4" />
    <line x1="6" y1="20" x2="6" y2="14" />
  </IconFrame>
)

export const TabMineIcon: React.FC<ActiveIconProps> = ({ active = false, size = 24, ...props }) => (
  <IconFrame size={size} fill={active ? "currentColor" : "none"} {...props}>
    <path d="M4 10a8 8 0 0 1 16 0c0 4.4-3.6 8-8 8s-8-3.6-8-8z" />
    <path d="M6 5.5 3 11" />
    <path d="M6 5.5C7.2 4.8 8.6 4.3 10 4.1L6.5 9" />
    <path d="M18 5.5 21 11" />
    <path d="M18 5.5c-1.2-.7-2.6-1.2-4-1.4L17.5 9" />
    <circle cx="9" cy="11" r="1.2" fill={active ? "white" : "currentColor"} />
    <circle cx="15" cy="11" r="1.2" fill={active ? "white" : "currentColor"} />
    <path d="M12 13c.3 0 .5-.2.5-.4 0-.2-.2-.4-.5-.4s-.5.2-.5.4c0 .2.2.4.5.4z" fill={active ? "white" : "currentColor"} />
    <path d="M11 14.5c.5.5 1 .5 1 0s.5-.5 1 0" fill="none" />
  </IconFrame>
)

export function AlignLeftIcon({ size = 18, ...props }: IconProps) {
  return (
    <IconFrame size={size} {...props}>
      <line x1="21" y1="6" x2="3" y2="6" />
      <line x1="15" y1="12" x2="3" y2="12" />
      <line x1="17" y1="18" x2="3" y2="18" />
    </IconFrame>
  )
}

export function GripVerticalIcon({ size = 20, ...props }: IconProps) {
  return (
    <IconFrame size={size} {...props}>
      <circle cx="9" cy="5" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="9" cy="12" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="9" cy="19" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="15" cy="5" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="15" cy="12" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="15" cy="19" r="1.2" fill="currentColor" stroke="none" />
    </IconFrame>
  )
}
