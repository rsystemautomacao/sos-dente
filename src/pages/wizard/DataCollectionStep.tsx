import { useEffect, useRef, useMemo } from 'react'
import toast from 'react-hot-toast'
import { useTranslation } from 'react-i18next'
import { logger } from '../../utils/logger'
import { IconMapPin, IconFileText, IconCamera, IconPhoto, IconClock } from '@tabler/icons-react'
import useWizardStore, { AccidentTimeRange } from '../../store/useWizardStore'
import { UPLOAD } from '../../constants/config'
import Card from '../../components/Card'
import Button from '../../components/Button'
import FixedBottomButtons from '../../components/FixedBottomButtons'

const { MAX_FILE_SIZE_MB, MAX_PHOTOS, ALLOWED_TYPES } = UPLOAD

const DataCollectionStep = () => {
  const { t } = useTranslation()
  const { 
    accidentTimeRange,
    setAccidentTimeRange,
    accidentLocation, 
    setAccidentLocation, 
    observations, 
    setObservations,
    photos,
    setPhotos,
    nextStep
  } = useWizardStore()
  
  // Gera URLs de preview e as revoga quando as fotos mudam (evita memory leak)
  const previewUrls = useMemo(() => {
    return photos.map(file => URL.createObjectURL(file))
  }, [photos])

  useEffect(() => {
    return () => {
      previewUrls.forEach(url => URL.revokeObjectURL(url))
    }
  }, [previewUrls])

  const fileInputRef = useRef<HTMLInputElement>(null)
  const cameraInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    // Garantir que o step carregue no topo
    window.scrollTo(0, 0)
  }, [])

  // As fotos vão direto para o store (e daí para o aparelho) a cada mudança,
  // para não se perderem se o usuário sair da tela antes de continuar.
  const handleContinue = () => {
    nextStep()
  }

  const validateAndAddFiles = (incoming: File[], current: File[]) => {
    if (current.length >= MAX_PHOTOS) {
      toast.error(t('data.maxPhotos', { max: MAX_PHOTOS }))
      return current
    }
    const valid: File[] = []
    for (const file of incoming) {
      if (!ALLOWED_TYPES.includes(file.type)) {
        toast.error(t('data.invalidImage', { name: file.name }))
        continue
      }
      if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
        toast.error(t('data.tooBig', { name: file.name, mb: MAX_FILE_SIZE_MB }))
        continue
      }
      valid.push(file)
    }
    const combined = [...current, ...valid]
    if (combined.length > MAX_PHOTOS) {
      toast.error(t('data.maxFirst', { max: MAX_PHOTOS }))
      return combined.slice(0, MAX_PHOTOS)
    }
    return combined
  }

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || [])
    logger.log('Arquivos selecionados:', files)
    setPhotos(validateAndAddFiles(files, photos))
    event.target.value = ''
  }

  const handleTakePhoto = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || [])
    logger.log('Fotos tiradas:', files)
    setPhotos(validateAndAddFiles(files, photos))
    event.target.value = ''
  }

  const removePhoto = (index: number) => {
    setPhotos(photos.filter((_, i) => i !== index))
  }

  const openFileSelector = () => {
    logger.log('Abrindo seletor de arquivos...')
    if (fileInputRef.current) {
      fileInputRef.current.click()
    } else {
      logger.error('Referência do input de arquivo não encontrada')
    }
  }

  const openCamera = () => {
    logger.log('Abrindo câmera...')
    if (cameraInputRef.current) {
      cameraInputRef.current.click()
    } else {
      logger.error('Referência do input da câmera não encontrada')
    }
  }

  return (
    <div className="step-container">
      <div className="step-header">
        <h2 className="step-title">{t('data.title')}</h2>
      </div>

      <div className="data-collection-content">
        <Card className="form-card">
          <div className="form-group">
            <label htmlFor="timeRange" className="form-label">
              <IconClock size={20} className="form-icon" />
              {t('data.timeLabel')}
            </label>
            <select
              id="timeRange"
              className="form-select"
              value={accidentTimeRange || ''}
              onChange={(e) => setAccidentTimeRange(e.target.value as AccidentTimeRange)}
            >
              <option value="">{t('data.timePlaceholder')}</option>
              <option value="0-15">{t('labels.time.0-15')}</option>
              <option value="15-30">{t('labels.time.15-30')}</option>
              <option value="30-45">{t('labels.time.30-45')}</option>
              <option value="45-60">{t('labels.time.45-60')}</option>
              <option value="60-90">{t('labels.time.60-90')}</option>
              <option value="90-120">{t('labels.time.90-120')}</option>
              <option value="120+">{t('labels.time.120+')}</option>
              <option value="unknown">{t('data.timeUnknown')}</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="location" className="form-label">
              <IconMapPin size={20} className="form-icon" />
              {t('data.locationLabel')}
            </label>
            <input
              type="text"
              id="location"
              className="form-input"
              value={accidentLocation}
              onChange={(e) => setAccidentLocation(e.target.value)}
              placeholder={t('data.locationPlaceholder')}
              maxLength={200}
            />
          </div>

          <div className="form-group">
            <label htmlFor="observations" className="form-label">
              <IconFileText size={20} className="form-icon" />
              {t('data.notesLabel')}
            </label>
            <textarea
              id="observations"
              className="form-textarea"
              value={observations}
              onChange={(e) => setObservations(e.target.value)}
              placeholder={t('data.notesPlaceholder')}
              rows={4}
              maxLength={1000}
            />
          </div>

          <div className="form-group">
            <label className="form-label">
              <IconCamera size={20} className="form-icon" />
              {t('data.photosLabel')}
            </label>
            
            <div className="photo-upload-buttons">
              <Button
                variant="outline"
                size="md"
                onClick={openFileSelector}
                className="photo-button"
              >
                <IconPhoto size={20} />
                {t('data.gallery')}
              </Button>
              <Button
                variant="outline"
                size="md"
                onClick={openCamera}
                className="photo-button"
              >
                <IconCamera size={20} />
                {t('data.takePhoto')}
              </Button>
            </div>

            {photos.length > 0 && (
              <div className="photo-preview">
                <h4 className="photo-preview-title">
                  {t('data.photosCount', { n: photos.length })}
                </h4>
                <div className="photo-grid">
                  {photos.map((photo, index) => (
                    <div key={index} className="photo-item">
                      <img
                        src={previewUrls[index]}
                        alt={t('data.photoAlt', { n: index + 1 })}
                        className="photo-thumbnail"
                      />
                      <button
                        type="button"
                        className="photo-remove"
                        onClick={() => removePhoto(index)}
                        aria-label={t('data.removePhoto')}
                      >
                        ×
                      </button>
                      <span className="photo-name" title={photo.name}>
                        {photo.name.length > 16 ? `${photo.name.slice(0, 13)}...` : photo.name}
                        {' '}({(photo.size / 1024).toFixed(0)}KB)
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </Card>

        <div className="step-actions">
          <Button
            variant="primary"
            size="lg"
            onClick={handleContinue}
            className="continue-button"
          >
            {t('common.continue')}
          </Button>
        </div>
      </div>

      {/* Inputs de arquivo sempre disponíveis */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleFileSelect}
        style={{ display: 'none' }}
      />
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture
        onChange={handleTakePhoto}
        style={{ display: 'none' }}
      />
      
      <FixedBottomButtons />
    </div>
  )
}

export default DataCollectionStep
