import type { SVGProps } from "react"
import alignLeft from "../assets/icons/align-left.svg?url&no-inline"
import calendar from "../assets/icons/calendar.svg?url&no-inline"
import chevronLeft from "../assets/icons/chevron-left.svg?url&no-inline"
import chevronRight from "../assets/icons/chevron-right.svg?url&no-inline"
import clock from "../assets/icons/clock.svg?url&no-inline"
import gripVertical from "../assets/icons/grip-vertical.svg?url&no-inline"
import leaf from "../assets/icons/leaf.svg?url&no-inline"
import pencil from "../assets/icons/pencil.svg?url&no-inline"
import saveFlower from "../assets/icons/save-flower.svg?url&no-inline"
import tabMine from "../assets/icons/tab-mine.svg?url&no-inline"
import tabMineActive from "../assets/icons/tab-mine-active.svg?url&no-inline"
import tabMineAvatar from "../assets/icons/tab-mine-avatar.svg?url&no-inline"
import tabRecord from "../assets/icons/tab-record.svg?url&no-inline"
import tabRecordActive from "../assets/icons/tab-record-active.svg?url&no-inline"
import tabStats from "../assets/icons/tab-stats.svg?url&no-inline"
import tabStatsActive from "../assets/icons/tab-stats-active.svg?url&no-inline"
import trash from "../assets/icons/trash.svg?url&no-inline"

const icons = {
  "align-left": alignLeft,
  calendar,
  "chevron-left": chevronLeft,
  "chevron-right": chevronRight,
  clock,
  "grip-vertical": gripVertical,
  leaf,
  pencil,
  "save-flower": saveFlower,
  "tab-mine": tabMine,
  "tab-mine-avatar": tabMineAvatar,
  "tab-record": tabRecord,
  "tab-stats": tabStats,
  trash,
} as const

const activeIcons: Partial<Record<IconName, string>> = {
  "tab-mine": tabMineActive,
  "tab-record": tabRecordActive,
  "tab-stats": tabStatsActive,
} as const

type IconName = keyof typeof icons

interface IconProps extends Omit<SVGProps<SVGSVGElement>, "children"> {
  name: IconName
  size?: number
  active?: boolean
}

export function Icon({ name, size = 20, active = false, ...props }: IconProps) {
  const url = (active && activeIcons[name]) || icons[name]

  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false" {...props}>
      <use href={`${url}#icon`} />
    </svg>
  )
}
