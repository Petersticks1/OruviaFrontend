import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { FormField } from '@/components/shared/FormField'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { Select } from '@/components/ui/Select'
import { Textarea } from '@/components/ui/Textarea'
import {
  UseCreateAgentReportMutation,
  UseCreateLandlordReportMutation,
  UseCreateSeekerReportMutation,
} from '@/services/mutations'
import type { ReportTargetType } from '@/services/types'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { addToast } from '@/store/slices/uiSlice'

export interface ReportModalProps {
  open: boolean
  onClose: () => void
  targetType: ReportTargetType
  targetId: string
  targetLabel?: string
}

const REPORT_REASONS = [
  { value: 'misleading_info', label: 'Misleading photos or inaccurate details' },
  { value: 'already_rented_or_sold', label: 'Property is already rented or sold' },
  { value: 'scam_or_fraud', label: 'Scam, fraud, or unverified upfront fee' },
  { value: 'duplicate_listing', label: 'Duplicate listing' },
  { value: 'inappropriate_content', label: 'Inappropriate content' },
  { value: 'harassment', label: 'Harassment or abusive behaviour' },
  { value: 'impersonation', label: 'Impersonation / fake identity' },
  { value: 'other', label: 'Other Trust & Safety concern' },
] as const

export function ReportModal({
  open,
  onClose,
  targetType = 'listing',
  targetId,
  targetLabel,
}: ReportModalProps) {
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const user = useAppSelector((state) => state.auth.user)

  const [reason, setReason] = useState<string>(REPORT_REASONS[0].value)
  const [description, setDescription] = useState('')

  const createSeekerReport = UseCreateSeekerReportMutation()
  const createAgentReport = UseCreateAgentReportMutation()
  const createLandlordReport = UseCreateLandlordReportMutation()

  const isPending =
    createSeekerReport.isPending ||
    createAgentReport.isPending ||
    createLandlordReport.isPending

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) {
      dispatch(
        addToast({
          title: 'Sign in required',
          description: 'Please sign in to submit a Trust & Safety report.',
          tone: 'info',
        }),
      )
      onClose()
      navigate({ to: '/login' })
      return
    }

    const resolvedTargetType: ReportTargetType = targetType ?? 'listing'
    const payload = {
      target_type: resolvedTargetType,
      ...(resolvedTargetType === 'listing'
        ? { listing_id: targetId }
        : { target_id: targetId }),
      reason,
      description: description.trim() || undefined,
    }

    try {
      if (user.role === 'landlord') {
        await createLandlordReport.mutateAsync(payload)
      } else if (user.role === 'agent') {
        await createAgentReport.mutateAsync(payload)
      } else {
        await createSeekerReport.mutateAsync(payload)
      }
      setDescription('')
      onClose()
    } catch {
      // Handled by mutation toast
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={targetLabel ? `Report ${targetLabel}` : 'Report to Trust & Safety'}
      description="Our moderation team audits all reports and takes swift action against policy violations."
      size="sm"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <FormField label="Reason for report" required>
          {({ id }) => (
            <Select
              id={id}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              options={REPORT_REASONS}
            />
          )}
        </FormField>

        <FormField label="Additional Details (optional)">
          {({ id }) => (
            <Textarea
              id={id}
              placeholder="Share any context, dates, or evidence to help our moderators..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          )}
        </FormField>

        <div className="flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="destructive" loading={isPending}>
            Submit Report
          </Button>
        </div>
      </form>
    </Modal>
  )
}
