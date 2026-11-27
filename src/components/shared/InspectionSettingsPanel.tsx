import { useEffect, useState } from 'react'
import { SectionCard } from '@/components/cards/SectionCard'
import { CurrencyInput } from '@/components/shared/CurrencyInput'
import { FormField } from '@/components/shared/FormField'
import { Button } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { Input } from '@/components/ui/Input'
import { Skeleton } from '@/components/ui/Skeleton'
import { Switch } from '@/components/ui/Switch'
import {
  UseCreateAgentBlockedDateMutation,
  UseCreateLandlordBlockedDateMutation,
  UseDeleteAgentBlockedDateMutation,
  UseDeleteLandlordBlockedDateMutation,
  UseUpdateAgentInspectionAvailabilityMutation,
  UseUpdateAgentInspectionSettingsMutation,
  UseUpdateLandlordInspectionAvailabilityMutation,
  UseUpdateLandlordInspectionSettingsMutation,
} from '@/services/mutations'
import {
  UseGetAgentInspectionAvailabilityQuery,
  UseGetAgentInspectionBlockedDatesQuery,
  UseGetAgentInspectionSettingsQuery,
  UseGetLandlordInspectionAvailabilityQuery,
  UseGetLandlordInspectionBlockedDatesQuery,
  UseGetLandlordInspectionSettingsQuery,
} from '@/services/queries'
import type { InspectionAvailabilityWindowDto } from '@/services/types'

const DAY_NAMES = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
] as const

const DEFAULT_WINDOWS: InspectionAvailabilityWindowDto[] = DAY_NAMES.map((_, idx) => ({
  day_of_week: idx,
  start_time: '09:00',
  end_time: '17:00',
  is_active: idx >= 1 && idx <= 6,
}))

export function InspectionSettingsPanel({ role }: { role: 'agent' | 'landlord' }) {
  const isLandlord = role === 'landlord'

  // Settings
  const { agentInspectionSettingsData, agentInspectionSettingsIsLoading } =
    UseGetAgentInspectionSettingsQuery(!isLandlord)
  const { landlordInspectionSettingsData, landlordInspectionSettingsIsLoading } =
    UseGetLandlordInspectionSettingsQuery(isLandlord)
  const updateAgentSettings = UseUpdateAgentInspectionSettingsMutation()
  const updateLandlordSettings = UseUpdateLandlordInspectionSettingsMutation()

  const settingsDto = isLandlord
    ? landlordInspectionSettingsData?.data
    : agentInspectionSettingsData?.data
  const settingsLoading = isLandlord
    ? landlordInspectionSettingsIsLoading
    : agentInspectionSettingsIsLoading

  const [physicalEnabled, setPhysicalEnabled] = useState(true)
  const [virtualEnabled, setVirtualEnabled] = useState(true)
  const [slotDuration, setSlotDuration] = useState(45)
  const [minNoticeHours, setMinNoticeHours] = useState(2)
  const [defaultFee, setDefaultFee] = useState(0)
  const [autoConfirm, setAutoConfirm] = useState(false)
  const [instructions, setInstructions] = useState('')

  useEffect(() => {
    if (!settingsDto) return
    setPhysicalEnabled(settingsDto.physical_enabled ?? true)
    setVirtualEnabled(settingsDto.virtual_enabled ?? true)
    setSlotDuration(
      settingsDto.slot_duration_minutes ?? settingsDto.default_duration_minutes ?? 45,
    )
    setMinNoticeHours(settingsDto.min_notice_hours ?? 2)
    setDefaultFee(settingsDto.default_inspection_fee ?? 0)
    setAutoConfirm(settingsDto.auto_confirm ?? false)
    setInstructions(settingsDto.instructions ?? '')
  }, [settingsDto])

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault()
    const payload = {
      physical_enabled: physicalEnabled,
      virtual_enabled: virtualEnabled,
      slot_duration_minutes: slotDuration,
      min_notice_hours: minNoticeHours,
      default_inspection_fee: defaultFee,
      auto_confirm: autoConfirm,
      instructions: instructions.trim() || undefined,
    }
    try {
      if (isLandlord) {
        await updateLandlordSettings.mutateAsync(payload)
      } else {
        await updateAgentSettings.mutateAsync(payload)
      }
    } catch {
      // Handled by mutation toast
    }
  }

  // Weekly Availability
  const { agentInspectionAvailabilityData, agentInspectionAvailabilityIsLoading } =
    UseGetAgentInspectionAvailabilityQuery(!isLandlord)
  const { landlordInspectionAvailabilityData, landlordInspectionAvailabilityIsLoading } =
    UseGetLandlordInspectionAvailabilityQuery(isLandlord)
  const updateAgentAvailability = UseUpdateAgentInspectionAvailabilityMutation()
  const updateLandlordAvailability = UseUpdateLandlordInspectionAvailabilityMutation()

  const availabilityDto = isLandlord
    ? landlordInspectionAvailabilityData?.data
    : agentInspectionAvailabilityData?.data
  const availabilityLoading = isLandlord
    ? landlordInspectionAvailabilityIsLoading
    : agentInspectionAvailabilityIsLoading

  const [windows, setWindows] = useState<InspectionAvailabilityWindowDto[]>(DEFAULT_WINDOWS)

  useEffect(() => {
    if (!availabilityDto || availabilityDto.length === 0) return
    const merged = DEFAULT_WINDOWS.map((def) => {
      const found = availabilityDto.find((w) => w.day_of_week === def.day_of_week)
      return found
        ? {
            ...def,
            ...found,
            is_active: found.is_active ?? true,
          }
        : { ...def, is_active: false }
    })
    setWindows(merged)
  }, [availabilityDto])

  const handleSaveAvailability = async () => {
    const activeWindows = windows
      .filter((w) => w.is_active)
      .map(({ day_of_week, start_time, end_time }) => ({
        day_of_week,
        start_time,
        end_time,
        is_active: true,
      }))
    try {
      if (isLandlord) {
        await updateLandlordAvailability.mutateAsync({ windows: activeWindows })
      } else {
        await updateAgentAvailability.mutateAsync({ windows: activeWindows })
      }
    } catch {
      // Handled by mutation toast
    }
  }

  // Blocked Dates
  const { agentInspectionBlockedDatesData, agentInspectionBlockedDatesIsLoading } =
    UseGetAgentInspectionBlockedDatesQuery(!isLandlord)
  const { landlordInspectionBlockedDatesData, landlordInspectionBlockedDatesIsLoading } =
    UseGetLandlordInspectionBlockedDatesQuery(isLandlord)
  const createAgentBlockedDate = UseCreateAgentBlockedDateMutation()
  const createLandlordBlockedDate = UseCreateLandlordBlockedDateMutation()
  const deleteAgentBlockedDate = UseDeleteAgentBlockedDateMutation()
  const deleteLandlordBlockedDate = UseDeleteLandlordBlockedDateMutation()

  const blockedDates =
    (isLandlord
      ? landlordInspectionBlockedDatesData?.data
      : agentInspectionBlockedDatesData?.data) ?? []
  const blockedLoading = isLandlord
    ? landlordInspectionBlockedDatesIsLoading
    : agentInspectionBlockedDatesIsLoading

  const [blockDateInput, setBlockDateInput] = useState('')
  const [blockReasonInput, setBlockReasonInput] = useState('')

  const handleAddBlockedDate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!blockDateInput) return
    const payload = {
      blocked_date: blockDateInput,
      reason: blockReasonInput.trim() || undefined,
    }
    try {
      if (isLandlord) {
        await createLandlordBlockedDate.mutateAsync(payload)
      } else {
        await createAgentBlockedDate.mutateAsync(payload)
      }
      setBlockDateInput('')
      setBlockReasonInput('')
    } catch {
      // Handled by mutation toast
    }
  }

  const handleRemoveBlockedDate = async (id: string) => {
    try {
      if (isLandlord) {
        await deleteLandlordBlockedDate.mutateAsync(id)
      } else {
        await deleteAgentBlockedDate.mutateAsync(id)
      }
    } catch {
      // Handled by mutation toast
    }
  }

  return (
    <div className="space-y-6">
      {/* 1. General Inspection Settings */}
      <form onSubmit={handleSaveSettings}>
        <SectionCard
          title="Inspection Rules & Preferences"
          subtitle="Configure default inspection modes, notice period, and fee preferences."
          footer={
            <Button
              type="submit"
              variant="primary"
              leftIcon="check"
              loading={updateAgentSettings.isPending || updateLandlordSettings.isPending}
            >
              Save Settings
            </Button>
          }
        >
          {settingsLoading ? (
            <Skeleton className="h-40 w-full" />
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="flex items-center justify-between rounded-[var(--radius-sm)] border border-line p-3">
                  <span className="text-xs font-semibold text-ink-900">Physical Visits</span>
                  <Switch checked={physicalEnabled} onCheckedChange={setPhysicalEnabled} />
                </div>
                <div className="flex items-center justify-between rounded-[var(--radius-sm)] border border-line p-3">
                  <span className="text-xs font-semibold text-ink-900">Live Video Tours</span>
                  <Switch checked={virtualEnabled} onCheckedChange={setVirtualEnabled} />
                </div>
                <div className="flex items-center justify-between rounded-[var(--radius-sm)] border border-line p-3">
                  <span className="text-xs font-semibold text-ink-900">Auto-Confirm Slots</span>
                  <Switch checked={autoConfirm} onCheckedChange={setAutoConfirm} />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <FormField label="Slot Duration (minutes)">
                  {({ id }) => (
                    <Input
                      id={id}
                      type="number"
                      min={15}
                      max={180}
                      value={slotDuration}
                      onChange={(e) => setSlotDuration(Number(e.target.value) || 30)}
                    />
                  )}
                </FormField>
                <FormField label="Minimum Notice (hours)">
                  {({ id }) => (
                    <Input
                      id={id}
                      type="number"
                      min={0}
                      max={72}
                      value={minNoticeHours}
                      onChange={(e) => setMinNoticeHours(Number(e.target.value) || 0)}
                    />
                  )}
                </FormField>
                <FormField label="Default Inspection Fee (₦)">
                  {({ id }) => (
                    <CurrencyInput
                      id={id}
                      value={defaultFee}
                      onValueChange={setDefaultFee}
                    />
                  )}
                </FormField>
              </div>

              <FormField label="Default Seeker Instructions (optional)">
                {({ id }) => (
                  <Input
                    id={id}
                    placeholder="e.g. Call 15 minutes before arrival at the estate gate"
                    value={instructions}
                    onChange={(e) => setInstructions(e.target.value)}
                  />
                )}
              </FormField>
            </div>
          )}
        </SectionCard>
      </form>

      {/* 2. Weekly Availability Windows */}
      <SectionCard
        title="Weekly Availability Windows"
        subtitle="Choose which days and hours seekers can book inspection slots (WAT)."
        footer={
          <Button
            type="button"
            variant="primary"
            leftIcon="check"
            loading={updateAgentAvailability.isPending || updateLandlordAvailability.isPending}
            onClick={handleSaveAvailability}
          >
            Save Weekly Schedule
          </Button>
        }
      >
        {availabilityLoading ? (
          <Skeleton className="h-48 w-full" />
        ) : (
          <div className="space-y-2.5">
            {windows.map((win) => (
              <div
                key={win.day_of_week}
                className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-sm)] border border-line p-3"
              >
                <div className="flex items-center gap-3 min-w-[140px]">
                  <Switch
                    checked={Boolean(win.is_active)}
                    onCheckedChange={(checked) =>
                      setWindows((prev) =>
                        prev.map((w) =>
                          w.day_of_week === win.day_of_week ? { ...w, is_active: checked } : w,
                        ),
                      )
                    }
                  />
                  <span className="text-xs font-semibold text-ink-900">
                    {DAY_NAMES[win.day_of_week]}
                  </span>
                </div>

                {win.is_active ? (
                  <div className="flex items-center gap-2">
                    <Input
                      type="time"
                      value={win.start_time}
                      onChange={(e) =>
                        setWindows((prev) =>
                          prev.map((w) =>
                            w.day_of_week === win.day_of_week
                              ? { ...w, start_time: e.target.value }
                              : w,
                          ),
                        )
                      }
                      className="h-9 w-32 text-xs"
                    />
                    <span className="text-xs text-ink-500">to</span>
                    <Input
                      type="time"
                      value={win.end_time}
                      onChange={(e) =>
                        setWindows((prev) =>
                          prev.map((w) =>
                            w.day_of_week === win.day_of_week
                              ? { ...w, end_time: e.target.value }
                              : w,
                          ),
                        )
                      }
                      className="h-9 w-32 text-xs"
                    />
                  </div>
                ) : (
                  <span className="text-xs text-ink-500">Unavailable</span>
                )}
              </div>
            ))}
          </div>
        )}
      </SectionCard>

      {/* 3. Blocked / Blackout Dates */}
      <SectionCard
        title="Blocked Dates (Blackouts)"
        subtitle="Block specific dates when you are unavailable for inspections."
      >
        <form onSubmit={handleAddBlockedDate} className="flex flex-col gap-3 sm:flex-row">
          <Input
            type="date"
            value={blockDateInput}
            onChange={(e) => setBlockDateInput(e.target.value)}
            required
            className="sm:w-48"
          />
          <Input
            placeholder="Reason (optional, e.g. Public holiday)"
            value={blockReasonInput}
            onChange={(e) => setBlockReasonInput(e.target.value)}
          />
          <Button
            type="submit"
            variant="outline"
            leftIcon="plus"
            loading={createAgentBlockedDate.isPending || createLandlordBlockedDate.isPending}
            className="shrink-0"
          >
            Block Date
          </Button>
        </form>

        {blockedLoading ? (
          <Skeleton className="mt-4 h-16 w-full" />
        ) : blockedDates.length === 0 ? (
          <p className="mt-4 text-xs text-ink-500">No blocked dates configured.</p>
        ) : (
          <div className="mt-4 space-y-2">
            {blockedDates.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 rounded-[var(--radius-sm)] border border-line bg-surface-muted/40 px-3 py-2"
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-ink-900">
                    {item.blocked_date || item.date}
                  </p>
                  {item.reason ? (
                    <p className="text-[11px] text-ink-500">{item.reason}</p>
                  ) : null}
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => handleRemoveBlockedDate(item.id)}
                  className="text-danger hover:bg-danger/10 hover:text-danger shrink-0"
                >
                  <Icon name="trash" size={14} />
                </Button>
              </div>
            ))}
          </div>
        )}
      </SectionCard>
    </div>
  )
}
