import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate, useParams } from '@tanstack/react-router'
import { useEffect, useMemo, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { z } from 'zod'
import { EmptyStateCard } from '@/components/cards/EmptyStateCard'
import { SectionCard } from '@/components/cards/SectionCard'
import { CurrencyInput } from '@/components/shared/CurrencyInput'
import { FormField } from '@/components/shared/FormField'
import { KycRequiredModal } from '@/components/shared/KycRequiredModal'
import { ListingMediaUploader } from '@/components/shared/ListingMediaUploader'
import { PageContainer } from '@/components/shared/PageContainer'
import { SectionHeader } from '@/components/shared/SectionHeader'
import { Button } from '@/components/ui/Button'
import { Checkbox } from '@/components/ui/Checkbox'
import { Icon } from '@/components/ui/Icon'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Skeleton } from '@/components/ui/Skeleton'
import { Stepper } from '@/components/ui/Stepper'
import { Textarea } from '@/components/ui/Textarea'
import { AMENITIES_CATALOG } from '@/lib/constants'
import {
  UseCreateAgentListingMutation,
  UseCreateLandlordListingMutation,
  UseUpdateAgentListingMutation,
  UseUpdateLandlordListingMutation,
  UseUploadAgentListingMediaMutation,
  UseUploadLandlordListingMediaMutation,
} from '@/services/mutations'
import {
  UseGetAgentKycQuery,
  UseGetAgentListingByIdQuery,
  UseGetLandlordKycQuery,
  UseGetLandlordListingByIdQuery,
  UseGetLocationsQuery,
  UseGetPropertyTypesQuery,
} from '@/services/queries'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import {
  resetListingDraft,
  setDraftStep,
  updateListingDraft,
} from '@/store/slices/listingDraftSlice'
import { addToast } from '@/store/slices/uiSlice'
import type { AmenityKey } from '@/types/domain'

const listingSchema = z.object({
  title: z.string().min(8, 'Title must be at least 8 characters'),
  classification: z.enum(['rent', 'sale']),
  property_type_id: z.string().min(1, 'Select a property type'),
  state_id: z.string().min(1, 'Select a state'),
  city_id: z.string().min(1, 'Select a city'),
  area: z.string().min(2, 'Enter the neighbourhood or area'),
  address: z.string().min(5, 'Enter the street address or landmark'),
  base_price: z.number().min(1000, 'Price must be greater than ₦1,000'),
  payment_frequency: z.enum(['yearly', 'monthly', 'one_time']),
  agency_fee: z.number().min(0),
  legal_fee: z.number().min(0),
  caution_fee: z.number().min(0),
  service_charge: z.number().min(0),
  bedrooms: z.number().min(0).max(30),
  bathrooms: z.number().min(0).max(30),
  toilets: z.number().min(0).max(30),
  description: z.string().min(20, 'Please write a helpful description (at least 20 chars)'),
  video_tour_url: z.string().optional(),
})

type ListingFormValues = z.infer<typeof listingSchema>

const WIZARD_STEPS = [
  { id: 'basics', label: 'Property Basics', description: 'Title, type & Naira price' },
  { id: 'specs', label: 'Location & Amenities', description: 'Rooms, fees & facilities' },
  { id: 'media', label: 'Photos & Publish', description: 'Upload photos & submit' },
] as const

export default function ListingEditorView() {
  const params = useParams({ strict: false }) as { listingId?: string }
  const editingId = params.listingId ?? ''
  const isEditing = Boolean(editingId)
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const user = useAppSelector((state) => state.auth.user)
  const draft = useAppSelector((state) => state.listingDraft)
  const isLandlord = user?.role === 'landlord'

  const [images, setImages] = useState<string[]>(draft.images)
  const [pendingImageFiles, setPendingImageFiles] = useState<File[]>([])
  const [pendingVideoFile, setPendingVideoFile] = useState<File | null>(null)
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>(draft.amenities)
  const [kycModalOpen, setKycModalOpen] = useState(true)
  const [customAmenityInput, setCustomAmenityInput] = useState('')

  const customAmenities = useMemo(
    () => selectedAmenities.filter((item) => !(item in AMENITIES_CATALOG)),
    [selectedAmenities],
  )

  const handleAddCustomAmenity = () => {
    const trimmed = customAmenityInput.trim()
    if (!trimmed) return

    const lower = trimmed.toLowerCase()
    const matchedCatalogKey = (Object.keys(AMENITIES_CATALOG) as AmenityKey[]).find(
      (key) =>
        key.toLowerCase() === lower || AMENITIES_CATALOG[key].label.toLowerCase() === lower,
    )

    const valueToAdd = matchedCatalogKey ?? trimmed
    const alreadyExists = selectedAmenities.some(
      (item) => item.toLowerCase() === valueToAdd.toLowerCase(),
    )
    if (!alreadyExists) {
      const next = [...selectedAmenities, valueToAdd]
      setSelectedAmenities(next)
      dispatch(updateListingDraft({ amenities: next }))
    }
    setCustomAmenityInput('')
  }

  const { agentKycData, agentKycIsLoading } = UseGetAgentKycQuery(
    !isEditing && !isLandlord && user?.role === 'agent',
  )
  const { landlordKycData, landlordKycIsLoading } = UseGetLandlordKycQuery(
    !isEditing && isLandlord,
  )
  const kycInfo = isLandlord ? landlordKycData : agentKycData
  const isKycLoading = isLandlord ? landlordKycIsLoading : agentKycIsLoading
  const isVerified = Boolean(kycInfo?.data?.is_verified ?? user?.verified)

  const { locationsData } = UseGetLocationsQuery()
  const { propertyTypesData } = UseGetPropertyTypesQuery()

  const { agentListingDetailData, agentListingDetailIsLoading } = UseGetAgentListingByIdQuery(
    editingId,
    isEditing && !isLandlord,
  )
  const { landlordListingDetailData, landlordListingDetailIsLoading } =
    UseGetLandlordListingByIdQuery(editingId, isEditing && isLandlord)

  const { uploadAgentListingMediaIsPending, uploadAgentListingMediaMutationAsync } =
    UseUploadAgentListingMediaMutation()
  const { uploadLandlordListingMediaIsPending, uploadLandlordListingMediaMutationAsync } =
    UseUploadLandlordListingMediaMutation()

  const { createAgentListingIsPending, createAgentListingMutationAsync } =
    UseCreateAgentListingMutation()
  const { createLandlordListingIsPending, createLandlordListingMutationAsync } =
    UseCreateLandlordListingMutation()
  const { updateAgentListingIsPending, updateAgentListingMutationAsync } =
    UseUpdateAgentListingMutation()
  const { updateLandlordListingIsPending, updateLandlordListingMutationAsync } =
    UseUpdateLandlordListingMutation()

  const states = useMemo(() => locationsData?.data ?? [], [locationsData])
  const propertyTypes = useMemo(() => propertyTypesData?.data ?? [], [propertyTypesData])
  const existingListing = isLandlord
    ? landlordListingDetailData?.data
    : agentListingDetailData?.data

  const isLoadingExisting =
    isEditing && (isLandlord ? landlordListingDetailIsLoading : agentListingDetailIsLoading)
  const isUploadingMedia =
    uploadAgentListingMediaIsPending || uploadLandlordListingMediaIsPending
  const isSubmitting =
    createAgentListingIsPending ||
    createLandlordListingIsPending ||
    updateAgentListingIsPending ||
    updateLandlordListingIsPending

  const {
    control,
    register,
    watch,
    setValue,
    reset,
    trigger,
    handleSubmit,
    formState: { errors },
  } = useForm<ListingFormValues>({
    resolver: zodResolver(listingSchema),
    defaultValues: {
      title: draft.title,
      classification: draft.classification,
      property_type_id: draft.propertyTypeId,
      state_id: draft.stateId,
      city_id: draft.cityId,
      area: draft.area,
      address: draft.address,
      base_price: draft.basePrice,
      payment_frequency: draft.paymentFrequency,
      agency_fee: draft.agencyFee,
      legal_fee: draft.legalFee,
      caution_fee: draft.cautionFee,
      service_charge: draft.serviceCharge,
      bedrooms: draft.bedrooms,
      bathrooms: draft.bathrooms,
      toilets: draft.toilets,
      description: draft.description,
      video_tour_url: draft.videoTourUrl,
    },
  })

  useEffect(() => {
    if (!existingListing) return
    reset({
      title: existingListing.title,
      classification: existingListing.classification,
      property_type_id: existingListing.property_type.id,
      state_id: existingListing.state.id,
      city_id: existingListing.city.id,
      area: existingListing.area,
      address: existingListing.address,
      base_price: existingListing.pricing.base_price,
      payment_frequency: existingListing.pricing.payment_frequency,
      agency_fee: existingListing.pricing.agency_fee,
      legal_fee: existingListing.pricing.legal_fee,
      caution_fee: existingListing.pricing.caution_fee,
      service_charge: existingListing.pricing.service_charge,
      bedrooms: existingListing.specifications.bedrooms,
      bathrooms: existingListing.specifications.bathrooms,
      toilets: existingListing.specifications.toilets,
      description: existingListing.description,
      video_tour_url: existingListing.media.video_tour_url ?? '',
    })
    setImages(existingListing.media.images ?? [])
    setSelectedAmenities(existingListing.specifications.amenities ?? [])
  }, [existingListing, reset])

  const selectedStateId = watch('state_id')
  const classification = watch('classification')

  const availableCities = useMemo(() => {
    return states.find((s) => s.id === selectedStateId)?.cities ?? []
  }, [states, selectedStateId])

  useEffect(() => {
    if (classification === 'sale') {
      setValue('payment_frequency', 'one_time')
    } else if (watch('payment_frequency') === 'one_time') {
      setValue('payment_frequency', 'yearly')
    }
  }, [classification, setValue, watch])

  const onSubmit = async (values: ListingFormValues) => {
    if (images.length + pendingImageFiles.length === 0) {
      dispatch(
        addToast({
          title: 'Photos required',
          description: 'Please select or capture at least one photo before submitting.',
          tone: 'danger',
        }),
      )
      return
    }

    try {
      let finalImages = [...images]
      let finalVideoUrl = values.video_tour_url?.trim() || undefined

      if (pendingImageFiles.length > 0 || pendingVideoFile) {
        const mediaFormData = new FormData()
        pendingImageFiles.forEach((file) => {
          mediaFormData.append('images', file)
        })
        if (pendingVideoFile) {
          mediaFormData.append('video', pendingVideoFile)
        }

        const mediaResponse = isLandlord
          ? await uploadLandlordListingMediaMutationAsync(mediaFormData)
          : await uploadAgentListingMediaMutationAsync(mediaFormData)

        const uploadedImages = mediaResponse?.data?.images ?? []
        if (uploadedImages.length > 0) {
          finalImages = [...finalImages, ...uploadedImages]
          setImages(finalImages)
          setPendingImageFiles([])
        }

        const uploadedVideo =
          mediaResponse?.data?.video_tour_url || mediaResponse?.data?.video || ''
        if (uploadedVideo) {
          finalVideoUrl = uploadedVideo
          setValue('video_tour_url', uploadedVideo, { shouldDirty: true })
          setPendingVideoFile(null)
        }
      }

      if (finalImages.length === 0) {
        dispatch(
          addToast({
            title: 'Photos required',
            description: 'Photo upload did not return any image URLs. Please try again.',
            tone: 'danger',
          }),
        )
        return
      }

      const payload = {
        title: values.title.trim(),
        description: values.description.trim(),
        classification: values.classification,
        property_type_id: values.property_type_id,
        state_id: values.state_id,
        city_id: values.city_id,
        area: values.area.trim(),
        address: values.address.trim(),
        base_price: values.base_price,
        payment_frequency: values.payment_frequency,
        agency_fee: values.agency_fee,
        legal_fee: values.legal_fee,
        caution_fee: values.caution_fee,
        service_charge: values.service_charge,
        bedrooms: values.bedrooms,
        bathrooms: values.bathrooms,
        toilets: values.toilets,
        amenities: selectedAmenities,
        images: finalImages,
        video_tour_url: finalVideoUrl,
      }

      if (isEditing) {
        if (isLandlord) {
          await updateLandlordListingMutationAsync({ id: editingId, payload })
        } else {
          await updateAgentListingMutationAsync({ id: editingId, payload })
        }
      } else if (isLandlord) {
        await createLandlordListingMutationAsync(payload)
      } else {
        await createAgentListingMutationAsync(payload)
      }

      dispatch(resetListingDraft())
      navigate({ to: '/dashboard' })
    } catch {
      // Mutation hook surfaces error message via toast
    }
  }

  if (isLoadingExisting || (!isEditing && isKycLoading && !kycInfo)) {
    return (
      <PageContainer narrow className="py-8 space-y-6">
        <Skeleton className="h-10 w-1/2" />
        <Skeleton className="h-64 w-full" />
        <Skeleton className="h-64 w-full" />
      </PageContainer>
    )
  }

  if (!isEditing && !isVerified) {
    return (
      <PageContainer narrow className="py-8 space-y-6">
        <EmptyStateCard
          icon="verified"
          title="KYC verification required to list properties"
          description="Complete your agent or landlord KYC verification before publishing a property on Oruvia."
          actionLabel="Continue to KYC"
          onAction={() => navigate({ to: '/verify' })}
        />
        <div className="flex justify-center">
          <Button variant="ghost" onClick={() => navigate({ to: '/dashboard' })}>
            Back to Dashboard
          </Button>
        </div>
        <KycRequiredModal
          open={kycModalOpen}
          onClose={() => setKycModalOpen(false)}
          onVerifiedContinue={() => setKycModalOpen(false)}
        />
      </PageContainer>
    )
  }

  const currentStep = Math.min(Math.max(draft.step ?? 0, 0), WIZARD_STEPS.length - 1)

  const goToStep = (step: number) => {
    dispatch(setDraftStep(step))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleNextStep = async () => {
    const fieldsToValidate: Array<keyof ListingFormValues> =
      currentStep === 0
        ? [
            'title',
            'classification',
            'property_type_id',
            'base_price',
            'payment_frequency',
            'agency_fee',
            'legal_fee',
            'caution_fee',
            'service_charge',
          ]
        : [
            'state_id',
            'city_id',
            'area',
            'address',
            'bedrooms',
            'bathrooms',
            'toilets',
            'description',
          ]

    const isValid = await trigger(fieldsToValidate)
    if (!isValid) return
    goToStep(Math.min(currentStep + 1, WIZARD_STEPS.length - 1))
  }

  const handlePrevStep = () => {
    goToStep(Math.max(currentStep - 1, 0))
  }

  const handleStepClick = async (idx: number) => {
    if (idx <= currentStep) {
      goToStep(idx)
      return
    }
    if (currentStep === 0) {
      const step0Ok = await trigger([
        'title',
        'classification',
        'property_type_id',
        'base_price',
        'payment_frequency',
        'agency_fee',
        'legal_fee',
        'caution_fee',
        'service_charge',
      ])
      if (!step0Ok) return
    }
    if (idx === 2) {
      const step1Ok = await trigger([
        'state_id',
        'city_id',
        'area',
        'address',
        'bedrooms',
        'bathrooms',
        'toilets',
        'description',
      ])
      if (!step1Ok) {
        goToStep(1)
        return
      }
    }
    goToStep(idx)
  }

  return (
    <PageContainer narrow className="py-8 space-y-6">
      <SectionHeader
        eyebrow={isEditing ? 'Edit Property' : 'Publish Listing'}
        title={isEditing ? 'Update Listing Details' : 'List a Property on Oruvia'}
        subtitle="Provide accurate pricing breakdown, location details, and verified photos."
      />

      <Stepper
        steps={WIZARD_STEPS}
        currentStep={currentStep}
        onStepClick={(idx) => {
          void handleStepClick(idx)
        }}
      />

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {currentStep === 0 ? (
        <SectionCard
          title="1. Property Details & Naira Pricing"
          subtitle="Be transparent about base price and ancillary fees."
          footer={
            <>
              <Button variant="outline" onClick={() => navigate({ to: '/dashboard' })}>
                Cancel
              </Button>
              <Button
                type="button"
                variant="primary"
                rightIcon="chevronRight"
                onClick={() => {
                  void handleNextStep()
                }}
              >
                Next: Location & Amenities
              </Button>
            </>
          }
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField
              label="Property Title"
              required
              error={errors.title?.message}
              className="sm:col-span-2"
            >
              {({ id, hasError }) => (
                <Input
                  id={id}
                  hasError={hasError}
                  placeholder="e.g. Newly Built 3-Bedroom Flat in Lekki Phase 1"
                  {...register('title')}
                />
              )}
            </FormField>

            <FormField label="Listing Type" required error={errors.classification?.message}>
              {({ id, hasError }) => (
                <Select
                  id={id}
                  hasError={hasError}
                  options={[
                    { value: 'rent', label: 'For Rent' },
                    { value: 'sale', label: 'For Sale' },
                  ]}
                  {...register('classification')}
                />
              )}
            </FormField>

            <FormField label="Property Type" required error={errors.property_type_id?.message}>
              {({ id, hasError }) => (
                <Select
                  id={id}
                  hasError={hasError}
                  options={[
                    { value: '', label: 'Select property type...' },
                    ...propertyTypes.map((pt) => ({
                      value: pt.id,
                      label: pt.name,
                    })),
                  ]}
                  {...register('property_type_id')}
                />
              )}
            </FormField>

            <FormField label="Base Price (₦ NGN)" required error={errors.base_price?.message}>
              {({ id, hasError }) => (
                <Controller
                  control={control}
                  name="base_price"
                  render={({ field }) => (
                    <CurrencyInput
                      id={id}
                      hasError={hasError}
                      placeholder="0"
                      value={field.value}
                      onValueChange={field.onChange}
                      onBlur={field.onBlur}
                    />
                  )}
                />
              )}
            </FormField>

            <FormField
              label="Payment Frequency"
              required
              error={errors.payment_frequency?.message}
            >
              {({ id, hasError }) => (
                <Select
                  id={id}
                  hasError={hasError}
                  options={
                    classification === 'sale'
                      ? [{ value: 'one_time', label: 'Outright / One-time' }]
                      : [
                          { value: 'yearly', label: 'Yearly' },
                          { value: 'monthly', label: 'Monthly' },
                        ]
                  }
                  {...register('payment_frequency')}
                />
              )}
            </FormField>

            <FormField label="Agency Fee (₦)" error={errors.agency_fee?.message}>
              {({ id, hasError }) => (
                <Controller
                  control={control}
                  name="agency_fee"
                  render={({ field }) => (
                    <CurrencyInput
                      id={id}
                      hasError={hasError}
                      placeholder="0"
                      value={field.value}
                      onValueChange={field.onChange}
                      onBlur={field.onBlur}
                    />
                  )}
                />
              )}
            </FormField>

            <FormField label="Legal Fee (₦)" error={errors.legal_fee?.message}>
              {({ id, hasError }) => (
                <Controller
                  control={control}
                  name="legal_fee"
                  render={({ field }) => (
                    <CurrencyInput
                      id={id}
                      hasError={hasError}
                      placeholder="0"
                      value={field.value}
                      onValueChange={field.onChange}
                      onBlur={field.onBlur}
                    />
                  )}
                />
              )}
            </FormField>

            <FormField label="Caution Deposit (₦)" error={errors.caution_fee?.message}>
              {({ id, hasError }) => (
                <Controller
                  control={control}
                  name="caution_fee"
                  render={({ field }) => (
                    <CurrencyInput
                      id={id}
                      hasError={hasError}
                      placeholder="0"
                      value={field.value}
                      onValueChange={field.onChange}
                      onBlur={field.onBlur}
                    />
                  )}
                />
              )}
            </FormField>

            <FormField label="Service Charge (₦)" error={errors.service_charge?.message}>
              {({ id, hasError }) => (
                <Controller
                  control={control}
                  name="service_charge"
                  render={({ field }) => (
                    <CurrencyInput
                      id={id}
                      hasError={hasError}
                      placeholder="0"
                      value={field.value}
                      onValueChange={field.onChange}
                      onBlur={field.onBlur}
                    />
                  )}
                />
              )}
            </FormField>
          </div>
        </SectionCard>
        ) : null}

        {currentStep === 1 ? (
        <SectionCard
          title="2. Location, Rooms & Estate Amenities"
          subtitle="Select state, city, neighbourhood, and available amenities."
          footer={
            <>
              <Button
                type="button"
                variant="outline"
                leftIcon="chevronLeft"
                onClick={handlePrevStep}
              >
                Previous
              </Button>
              <Button
                type="button"
                variant="primary"
                rightIcon="chevronRight"
                onClick={() => {
                  void handleNextStep()
                }}
              >
                Next: Photos & Video
              </Button>
            </>
          }
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField label="State" required error={errors.state_id?.message}>
              {({ id, hasError }) => (
                <Select
                  id={id}
                  hasError={hasError}
                  options={[
                    { value: '', label: 'Select state...' },
                    ...states.map((st) => ({ value: st.id, label: st.name })),
                  ]}
                  {...register('state_id', {
                    onChange: () => setValue('city_id', ''),
                  })}
                />
              )}
            </FormField>

            <FormField label="City / Area Group" required error={errors.city_id?.message}>
              {({ id, hasError }) => (
                <Select
                  id={id}
                  hasError={hasError}
                  disabled={!selectedStateId}
                  options={[
                    { value: '', label: 'Select city...' },
                    ...availableCities.map((c) => ({ value: c.id, label: c.name })),
                  ]}
                  {...register('city_id')}
                />
              )}
            </FormField>

            <FormField label="Neighbourhood / Estate" required error={errors.area?.message}>
              {({ id, hasError }) => (
                <Input
                  id={id}
                  leftIcon="location"
                  hasError={hasError}
                  placeholder="e.g. Ibara GRA"
                  {...register('area')}
                />
              )}
            </FormField>

            <FormField label="Street Address / Landmark" required error={errors.address?.message}>
              {({ id, hasError }) => (
                <Input
                  id={id}
                  hasError={hasError}
                  placeholder="e.g. Plot 14, Quarry Road"
                  {...register('address')}
                />
              )}
            </FormField>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <FormField label="Bedrooms" error={errors.bedrooms?.message}>
              {({ id, hasError }) => (
                <Input
                  id={id}
                  type="number"
                  hasError={hasError}
                  {...register('bedrooms', { valueAsNumber: true })}
                />
              )}
            </FormField>

            <FormField label="Bathrooms" error={errors.bathrooms?.message}>
              {({ id, hasError }) => (
                <Input
                  id={id}
                  type="number"
                  hasError={hasError}
                  {...register('bathrooms', { valueAsNumber: true })}
                />
              )}
            </FormField>

            <FormField label="Toilets" error={errors.toilets?.message}>
              {({ id, hasError }) => (
                <Input
                  id={id}
                  type="number"
                  hasError={hasError}
                  {...register('toilets', { valueAsNumber: true })}
                />
              )}
            </FormField>
          </div>

          <div className="mt-4">
            <FormField
              label="Detailed Description"
              required
              error={errors.description?.message}
            >
              {({ id, hasError }) => (
                <Textarea
                  id={id}
                  hasError={hasError}
                  placeholder="Describe power hours, road accessibility, landlord terms, and nearby landmarks..."
                  {...register('description')}
                />
              )}
            </FormField>
          </div>

          <div className="mt-4 space-y-4">
            <div>
              <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-ink-700">
                Select Available Amenities
              </p>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {(Object.keys(AMENITIES_CATALOG) as AmenityKey[]).map((key) => {
                  const item = AMENITIES_CATALOG[key]
                  const checked = selectedAmenities.includes(key)
                  return (
                    <Checkbox
                      key={key}
                      label={item.label}
                      checked={checked}
                      onChange={() => {
                        const next = checked
                          ? selectedAmenities.filter((a) => a !== key)
                          : [...selectedAmenities, key]
                        setSelectedAmenities(next)
                        dispatch(updateListingDraft({ amenities: next }))
                      }}
                    />
                  )
                })}
              </div>
            </div>

            <div className="border-t border-line pt-4 space-y-2.5">
              <p className="text-xs font-semibold text-ink-900">
                Add Custom Amenities (optional)
              </p>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Input
                  placeholder="e.g. POP Ceiling, Prepaid Meter, Estate Security"
                  value={customAmenityInput}
                  onChange={(e) => setCustomAmenityInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      handleAddCustomAmenity()
                    }
                  }}
                />
                <Button
                  type="button"
                  variant="outline"
                  leftIcon="plus"
                  onClick={handleAddCustomAmenity}
                  disabled={!customAmenityInput.trim()}
                  className="shrink-0"
                >
                  Add Amenity
                </Button>
              </div>

              {customAmenities.length > 0 ? (
                <div className="flex flex-wrap gap-2 pt-1">
                  {customAmenities.map((amenity) => (
                    <span
                      key={amenity}
                      className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700"
                    >
                      {amenity}
                      <button
                        type="button"
                        aria-label={`Remove ${amenity}`}
                        onClick={() => {
                          const next = selectedAmenities.filter((a) => a !== amenity)
                          setSelectedAmenities(next)
                          dispatch(updateListingDraft({ amenities: next }))
                        }}
                        className="rounded-full p-0.5 text-brand-600 transition hover:bg-brand-100 hover:text-brand-700 cursor-pointer"
                      >
                        <Icon name="close" size={12} />
                      </button>
                    </span>
                  ))}
                </div>
              ) : null}
            </div>
          </div>
        </SectionCard>
        ) : null}

        {currentStep === 2 ? (
        <SectionCard
          title="3. Property Photos & Video Tour"
          subtitle="Upload multiple photos from your files or camera, and select or record a walkthrough video."
          footer={
            <>
              <Button
                type="button"
                variant="outline"
                leftIcon="chevronLeft"
                onClick={handlePrevStep}
                disabled={isSubmitting || isUploadingMedia}
              >
                Previous
              </Button>
              <Button
                type="submit"
                variant="primary"
                leftIcon="check"
                loading={isSubmitting || isUploadingMedia}
                disabled={isSubmitting || isUploadingMedia}
              >
                {isUploadingMedia
                  ? 'Uploading media...'
                  : isEditing
                    ? 'Save changes'
                    : 'Submit listing'}
              </Button>
            </>
          }
        >
          <ListingMediaUploader
            existingImages={images}
            pendingImageFiles={pendingImageFiles}
            videoUrl={watch('video_tour_url') ?? ''}
            pendingVideoFile={pendingVideoFile}
            isUploading={isUploadingMedia || isSubmitting}
            onAddPhotoFiles={(files) => setPendingImageFiles((prev) => [...prev, ...files])}
            onRemoveExistingPhoto={(idx) =>
              setImages((prev) => {
                const next = prev.filter((_, i) => i !== idx)
                dispatch(updateListingDraft({ images: next }))
                return next
              })
            }
            onRemovePendingPhoto={(idx) =>
              setPendingImageFiles((prev) => prev.filter((_, i) => i !== idx))
            }
            onSelectVideoFile={(file) => {
              setPendingVideoFile(file)
              if (file) {
                setValue('video_tour_url', '', { shouldDirty: true })
                dispatch(updateListingDraft({ videoTourUrl: '' }))
              }
            }}
            onVideoUrlChange={(url) => {
              setValue('video_tour_url', url, { shouldDirty: true })
              dispatch(updateListingDraft({ videoTourUrl: url }))
            }}
          />
        </SectionCard>
        ) : null}
      </form>
    </PageContainer>
  )
}

