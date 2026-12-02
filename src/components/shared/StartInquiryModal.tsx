import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { FormField } from '@/components/shared/FormField'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { Textarea } from '@/components/ui/Textarea'
import { UseCreateSeekerInquiryMutation } from '@/services/mutations'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { addToast } from '@/store/slices/uiSlice'

export interface StartInquiryModalProps {
  open: boolean
  onClose: () => void
  listingId: string
  listingTitle: string
  listerName: string
}

export function StartInquiryModal({
  open,
  onClose,
  listingId,
  listingTitle,
  listerName,
}: StartInquiryModalProps) {
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const user = useAppSelector((state) => state.auth.user)

  const [subject, setSubject] = useState('Availability & Payment Terms')
  const [message, setMessage] = useState('')

  const createInquiry = UseCreateSeekerInquiryMutation()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!user) {
      dispatch(
        addToast({
          title: 'Sign in required',
          description: 'Please sign in as a Seeker to message this lister.',
          tone: 'info',
        }),
      )
      onClose()
      navigate({ to: '/login' })
      return
    }

    if (user.role !== 'seeker') {
      dispatch(
        addToast({
          title: 'Seeker account required',
          description: 'Only seeker accounts can initiate property inquiries.',
          tone: 'info',
        }),
      )
      return
    }

    if (!message.trim()) return

    try {
      const res = await createInquiry.mutateAsync({
        listing_id: listingId,
        subject: subject.trim() || undefined,
        message: message.trim(),
      })
      setMessage('')
      onClose()
      const createdId = res?.data?.id
      navigate({
        to: '/inbox',
        search: createdId ? { inquiryId: createdId } : undefined,
      })
    } catch {
      // Handled by mutation toast
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Message ${listerName}`}
      description={`Ask about "${listingTitle}". Your conversation continues in real time in your Inbox.`}
      size="sm"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <FormField label="Subject (optional)">
          {({ id }) => (
            <Input
              id={id}
              placeholder="e.g. Availability & Payment Terms"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
            />
          )}
        </FormField>

        <FormField label="Message" required>
          {({ id }) => (
            <Textarea
              id={id}
              placeholder="Good afternoon! Is this property still available and is borehole water steady?"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
            />
          )}
        </FormField>

        <div className="flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            leftIcon="chat"
            loading={createInquiry.isPending}
          >
            Send Inquiry
          </Button>
        </div>
      </form>
    </Modal>
  )
}
