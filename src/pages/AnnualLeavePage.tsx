import React from "react"
import { AnnualLeaveCalendar } from "../components/annualLeave/AnnualLeaveCalendar"
import { AnnualLeaveEditDialog } from "../components/annualLeave/AnnualLeaveEditDialog"
import { AnnualLeaveRecordList } from "../components/annualLeave/AnnualLeaveRecordList"
import { todayKey } from "../components/annualLeave/dateUtils"
import { PendingLeavePanel } from "../components/annualLeave/PendingLeavePanel"
import { Icon } from "../components/Icon"
import {
  AddAnnualLeaveResponseSchema,
  AnnualLeaveApiErrorSchema,
  AnnualLeaveListResponseSchema,
  AnnualLeaveRecordSchema,
  DeleteAnnualLeaveResponseSchema,
  type AnnualLeaveDayCount,
  type AnnualLeaveInput,
  type AnnualLeaveListResponse,
  type AnnualLeaveRecord,
} from "../contracts/annualLeave"

async function readApiError(response: Response, fallbackMessage: string) {
  const json = await response.json().catch(() => null)
  const parsed = AnnualLeaveApiErrorSchema.safeParse(json)
  return parsed.success ? parsed.data.error.message : fallbackMessage
}

async function parseResponse<T>(response: Response, schema: { parse: (value: unknown) => T }) {
  return schema.parse(await response.json())
}

export default function AnnualLeavePage() {
  const now = new Date()
  const currentYear = now.getFullYear()
  const [year, setYear] = React.useState(currentYear)
  const [month, setMonth] = React.useState(now.getMonth())
  const [records, setRecords] = React.useState<AnnualLeaveRecord[]>([])
  const [totalDays, setTotalDays] = React.useState(0)
  const [pending, setPending] = React.useState<AnnualLeaveInput[]>([])
  const [pendingDeletions, setPendingDeletions] = React.useState<AnnualLeaveRecord[]>([])
  const [editingRecord, setEditingRecord] = React.useState<AnnualLeaveRecord | null>(null)
  const [isLoading, setIsLoading] = React.useState(true)
  const [isSaving, setIsSaving] = React.useState(false)
  const [loadError, setLoadError] = React.useState("")
  const [saveError, setSaveError] = React.useState("")
  const [statusMessage, setStatusMessage] = React.useState("")
  const requestIdRef = React.useRef(0)

  const loadRecords = React.useCallback(async function loadRecords(
    targetYear: number,
    showLoading = true
  ): Promise<AnnualLeaveListResponse | null> {
    const requestId = requestIdRef.current + 1
    requestIdRef.current = requestId
    if (showLoading) {
      setIsLoading(true)
    }
    setLoadError("")

    try {
      const response = await fetch(`/api/annual-leave/list?year=${targetYear}`)
      if (!response.ok) {
        throw new Error(await readApiError(response, "无法加载年假记录"))
      }
      const data = await parseResponse(response, AnnualLeaveListResponseSchema)
      if (requestId === requestIdRef.current) {
        setRecords(data.records)
        setTotalDays(data.total_days)
      }
      return data
    } catch (error) {
      console.error("Failed to load annual leave records:", error)
      if (requestId === requestIdRef.current) {
        setLoadError("休息记录加载失败，请检查网络后重试。")
      }
      return null
    } finally {
      if (requestId === requestIdRef.current) {
        setIsLoading(false)
      }
    }
  }, [])

  React.useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadRecords(year)
    }, 0)
    return () => window.clearTimeout(timer)
  }, [loadRecords, year])

  function requestYearChange(nextYear: number, targetMonth?: number) {
    if (nextYear < 1900 || nextYear > 9999 || (nextYear === year && targetMonth === undefined)) {
      return
    }
    if (
      nextYear !== year &&
      (pending.length > 0 || pendingDeletions.length > 0) &&
      !window.confirm("当前有未保存的变更，切换年份会放弃这些内容。确定继续吗？")
    ) {
      return
    }
    if (nextYear !== year) {
      setPending([])
      setPendingDeletions([])
      setRecords([])
      setTotalDays(0)
      setEditingRecord(null)
      setIsLoading(true)
      setSaveError("")
      setStatusMessage("")
      setYear(nextYear)
    }
    if (targetMonth !== undefined) {
      setMonth(targetMonth)
    } else if (nextYear !== year) {
      setMonth(nextYear === currentYear ? now.getMonth() : month)
    }
  }

  function handlePrevMonth() {
    if (month > 0) {
      setMonth(month - 1)
    } else if (year > 1900) {
      requestYearChange(year - 1, 11)
    }
  }

  function handleNextMonth() {
    if (month < 11) {
      setMonth(month + 1)
    } else if (year < 9999) {
      requestYearChange(year + 1, 0)
    }
  }

  function handleSelectDate(date: string) {
    setSaveError("")
    setStatusMessage("")
    setPending((current) => {
      if (current.some((record) => record.leave_date === date)) {
        return current.filter((record) => record.leave_date !== date)
      }
      const newRecord: AnnualLeaveInput = { leave_date: date, day_count: 1 }
      return [...current, newRecord].sort((left, right) => left.leave_date.localeCompare(right.leave_date))
    })
  }

  function handleTogglePending(date: string) {
    setPending((current) =>
      current.map((record) => {
        if (record.leave_date !== date) {
          return record
        }
        const dayCount: AnnualLeaveDayCount = record.day_count === 1 ? 0.5 : 1
        return { ...record, day_count: dayCount }
      })
    )
  }

  function handleTogglePendingDeletion(record: AnnualLeaveRecord) {
    setSaveError("")
    setStatusMessage("")
    setPendingDeletions((current) => {
      if (current.some((item) => item.id === record.id)) {
        return current.filter((item) => item.id !== record.id)
      }
      return [...current, record].sort((left, right) => left.leave_date.localeCompare(right.leave_date))
    })
  }

  function handleCancelAllPending() {
    setPending([])
    setPendingDeletions([])
    setSaveError("")
    setStatusMessage("")
  }

  async function handleSavePending() {
    if (pending.length === 0 && pendingDeletions.length === 0) {
      return
    }
    const additionsToSave = pending
    const deletionsToSave = pendingDeletions
    setIsSaving(true)
    setSaveError("")
    setStatusMessage("")

    try {
      if (additionsToSave.length > 0) {
        const response = await fetch("/api/annual-leave/add", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ records: additionsToSave }),
        })
        if (!response.ok) {
          if (response.status === 409) {
            await readApiError(response, "日期冲突")
            const latest = await loadRecords(year, false)
            if (latest) {
              const recordedDates = new Set(latest.records.map((record) => record.leave_date))
              setPending((current) => current.filter((record) => !recordedDates.has(record.leave_date)))
            }
            throw new Error("部分日期已存在，冲突日期已从待变更区移除，请确认后重试。")
          }
          throw new Error(await readApiError(response, "保存失败，请稍后重试"))
        }

        await parseResponse(response, AddAnnualLeaveResponseSchema)
        setPending([])
      }

      const deletionResults = await Promise.allSettled(
        deletionsToSave.map(async (record) => {
          const response = await fetch(`/api/annual-leave/${record.id}`, { method: "DELETE" })
          if (!response.ok) {
            throw new Error(await readApiError(response, `删除 ${record.leave_date} 失败`))
          }
          await parseResponse(response, DeleteAnnualLeaveResponseSchema)
          return record.id
        })
      )
      const deletedIds = new Set(deletionResults.flatMap((result) => (result.status === "fulfilled" ? [result.value] : [])))
      setPendingDeletions((current) => current.filter((record) => !deletedIds.has(record.id)))

      const failedDeletionCount = deletionResults.length - deletedIds.size
      if (failedDeletionCount > 0) {
        throw new Error(`${failedDeletionCount} 条记录删除失败，已保留在待变更区，请重试。`)
      }

      setStatusMessage(`已新增 ${additionsToSave.length} 条，删除 ${deletionsToSave.length} 条休息记录。`)
      await loadRecords(year, false)
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : "保存失败，请稍后重试。")
      await loadRecords(year, false)
    } finally {
      setIsSaving(false)
    }
  }

  async function handleUpdateRecord(id: string, leaveDate: string, dayCount: AnnualLeaveDayCount) {
    const response = await fetch(`/api/annual-leave/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ leave_date: leaveDate, day_count: dayCount }),
    })
    if (!response.ok) {
      if (response.status === 409) {
        await readApiError(response, "日期冲突")
        throw new Error("该日期已有记录，请选择其他日期。")
      }
      throw new Error(await readApiError(response, "保存修改失败，请重试。"))
    }

    await parseResponse(response, AnnualLeaveRecordSchema)
    setEditingRecord(null)
    setStatusMessage("休息记录已更新。")
    await loadRecords(year, false)
  }

  async function handleDeleteRecord(id: string) {
    const response = await fetch(`/api/annual-leave/${id}`, { method: "DELETE" })
    if (!response.ok) {
      throw new Error(await readApiError(response, "删除失败，请重试。"))
    }

    await parseResponse(response, DeleteAnnualLeaveResponseSchema)
    setEditingRecord(null)
    setStatusMessage("休息记录已删除。")
    await loadRecords(year, false)
  }

  const fullDayCount = records.filter((record) => record.day_count === 1).length
  const halfDayCount = records.filter((record) => record.day_count === 0.5).length
  const currentDate = todayKey()
  const futurePlannedDays = records.reduce((total, record) => total + (record.leave_date > currentDate ? record.day_count : 0), 0)

  return (
    <div className="relative min-h-[calc(100vh-6rem)] overflow-hidden px-3 py-5 sm:px-5 md:py-8">
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -right-24 -top-28 size-80 rounded-full bg-sage/50 blur-3xl" />
        <div className="absolute -left-28 top-72 size-72 rounded-full bg-pine-tint/30 blur-3xl" />
        <div className="absolute bottom-0 right-1/4 h-52 w-96 rounded-full bg-paper/45 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-7xl">
        <header className="mb-5 grid gap-4 lg:grid-cols-[1fr_1.15fr] lg:items-end">
          <div className="px-1">
            <p className="text-xs font-bold tracking-[0.24em] text-bluebird">TAKE A BREATH</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink sm:text-4xl">年假休息记录</h1>
            <p className="mt-2 max-w-lg text-sm leading-6 text-muted-ink">把认真休息的日子记下来。过去与未来，都算作这一年的留白。</p>

            <div className="mt-4 flex flex-wrap items-center gap-2.5" aria-label="年份切换">
              <div className="inline-flex items-center gap-1.5 rounded-card-sm border-2 border-pine-line bg-white/88 p-1.5 shadow-float backdrop-blur-sm">
                <button
                  type="button"
                  aria-label="查看上一年"
                  onClick={() => requestYearChange(year - 1)}
                  className="flex size-11 shrink-0 items-center justify-center rounded-tile bg-sage text-pine-muted transition hover:bg-pine-tint hover:text-pine-deep active:scale-95"
                >
                  <Icon name="chevron-left" size={23} className="block" />
                </button>
                <div className="min-w-32 px-2 text-center" aria-live="polite" aria-atomic="true">
                  <span className="block text-[10px] font-bold tracking-[0.2em] text-bluebird">当前查看</span>
                  <strong className="mt-0.5 block text-4xl font-bold leading-none tracking-tight tabular-nums text-pine-deep">
                    {year}
                    <span className="ml-1 text-base font-bold text-pine-muted">年</span>
                  </strong>
                </div>
                <button
                  type="button"
                  aria-label="查看下一年"
                  onClick={() => requestYearChange(year + 1)}
                  className="flex size-11 shrink-0 items-center justify-center rounded-tile bg-sage text-pine-muted transition hover:bg-pine-tint hover:text-pine-deep active:scale-95"
                >
                  <Icon name="chevron-right" size={23} className="block" />
                </button>
              </div>
              {year !== currentYear && (
                <button
                  type="button"
                  onClick={() => requestYearChange(currentYear)}
                  className="rounded-full border border-pine-line bg-sage/90 px-4 py-2 text-sm font-bold text-pine transition hover:bg-pine-tint"
                >
                  返回今年
                </button>
              )}
            </div>
          </div>

          <section
            aria-label={`${year} 年休息统计`}
            className="relative overflow-hidden rounded-card bg-pine-deep p-5 text-white shadow-card sm:p-6"
          >
            <div className="pointer-events-none absolute -right-10 -top-14 size-40 rounded-full border-[24px] border-white/5" />
            <div className="relative flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-sage">本年共休</p>
                <p className="mt-1 text-5xl font-bold tracking-tight text-bluebird-line tabular-nums sm:text-6xl">
                  {totalDays}
                  <span className="ml-2 text-xl font-semibold text-sage">天</span>
                  <span className="ml-2 inline-block text-sm font-semibold text-sage sm:text-base">
                    （预定 {futurePlannedDays} 天）
                  </span>
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2 text-center">
                <div className="rounded-card-sm bg-white/10 px-4 py-2.5 backdrop-blur-sm">
                  <strong className="block text-xl tabular-nums">{fullDayCount}</strong>
                  <span className="text-xs text-sage">全天记录</span>
                </div>
                <div className="rounded-card-sm bg-white/10 px-4 py-2.5 backdrop-blur-sm">
                  <strong className="block text-xl tabular-nums">{halfDayCount}</strong>
                  <span className="text-xs text-sage">半天记录</span>
                </div>
              </div>
            </div>
          </section>
        </header>

        {statusMessage && (
          <div className="mb-4 flex items-center gap-3 rounded-card-sm border border-pine-line bg-sage/90 px-4 py-2.5 text-sm font-semibold text-pine-deep">
            <p role="status" className="min-w-0 flex-1">
              {statusMessage}
            </p>
            <button
              type="button"
              onClick={() => setStatusMessage("")}
              aria-label="关闭状态提示"
              className="grid size-7 shrink-0 place-items-center rounded-full text-lg leading-none text-pine transition hover:bg-white/80 hover:text-pine-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine"
            >
              ×
            </button>
          </div>
        )}

        {isLoading ? (
          <div aria-label="正在加载休息记录" className="grid gap-5 lg:grid-cols-[minmax(0,1.08fr)_minmax(21rem,0.92fr)]">
            <div className="h-[34rem] animate-pulse rounded-card bg-white/70" />
            <div className="h-[28rem] animate-pulse rounded-card bg-white/55" />
          </div>
        ) : loadError ? (
          <div className="grid min-h-96 place-items-center rounded-card border border-danger-line bg-paper/75 p-8 text-center shadow-card">
            <div>
              <span aria-hidden="true" className="text-4xl">
                🌧️
              </span>
              <p role="alert" className="mt-3 font-bold text-danger">
                {loadError}
              </p>
              <button
                type="button"
                onClick={() => void loadRecords(year)}
                className="mt-4 rounded-button bg-pine px-5 py-2.5 text-sm font-bold text-white shadow-pine hover:bg-pine-deep"
              >
                重新加载
              </button>
            </div>
          </div>
        ) : (
          <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.08fr)_minmax(21rem,0.92fr)]">
            <div>
              <AnnualLeaveCalendar
                year={year}
                month={month}
                records={records}
                pending={pending}
                pendingDeletions={pendingDeletions}
                onMonthChange={setMonth}
                onPrevMonth={handlePrevMonth}
                onNextMonth={handleNextMonth}
                onSelectDate={handleSelectDate}
                onToggleDelete={handleTogglePendingDeletion}
              />
              <PendingLeavePanel
                records={pending}
                deletions={pendingDeletions}
                isSaving={isSaving}
                errorMessage={saveError}
                onToggle={handleTogglePending}
                onRemove={(date) => setPending((current) => current.filter((record) => record.leave_date !== date))}
                onRestoreDeletion={(id) => setPendingDeletions((current) => current.filter((record) => record.id !== id))}
                onCancelAll={handleCancelAllPending}
                onSave={() => void handleSavePending()}
              />
            </div>
            <AnnualLeaveRecordList records={records} onEdit={setEditingRecord} />
          </div>
        )}
      </div>

      {editingRecord && (
        <AnnualLeaveEditDialog
          key={editingRecord.id}
          record={editingRecord}
          onClose={() => setEditingRecord(null)}
          onSave={handleUpdateRecord}
          onDelete={handleDeleteRecord}
        />
      )}
    </div>
  )
}
