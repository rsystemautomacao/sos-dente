import { useState, useEffect, useMemo } from 'react'
import { IconMapPin, IconBuildingHospital, IconLoader, IconDownload, IconX, IconHome } from '@tabler/icons-react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import useWizardStore from '../../store/useWizardStore'
import Card from '../../components/Card'
import Button from '../../components/Button'
import CustomImage from '../../components/CustomImage'
import ConfirmModal from '../../components/ConfirmModal'
import EmergencyCallModal from '../../components/EmergencyCallModal'
import { getCurrentLanguage } from '../../i18n'
import FixedBottomButtons from '../../components/FixedBottomButtons'
import { openNearbyDentists, openNearbyUPAs, isIOS } from '../../services/maps'
import { generateTraumaPDF, TraumaData } from '../../services/pdfGenerator'
import analytics from '../../services/analytics'
import { logger } from '../../utils/logger'
import { getTraumaLabel } from '../../constants/traumaLabels'
import toast from 'react-hot-toast'

const TIME_RANGES = ['0-15', '15-30', '30-45', '45-60', '60-90', '90-120', '120+', 'unknown']

const MapsStep = () => {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const { 
    ageGroup, 
    gender, 
    toothType,
    traumaType, 
    accidentTimeRange,
    accidentLocation, 
    observations,
    photos,
    reset
  } = useWizardStore()
  
  const [isLoadingPDF, setIsLoadingPDF] = useState(false)
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState<number | null>(null)
  const [showConfirmModal, setShowConfirmModal] = useState(false)
  const [showEmergencyNumbers, setShowEmergencyNumbers] = useState(false)

  // URLs de preview geradas uma única vez e revogadas no cleanup
  const photoUrls = useMemo(
    () => photos.map(p => URL.createObjectURL(p)),
    [photos]
  )
  useEffect(() => () => { photoUrls.forEach(url => URL.revokeObjectURL(url)) }, [photoUrls])

  useEffect(() => {
    // Garantir que o step carregue no topo
    window.scrollTo(0, 0)
  }, [])

  const handleFindDentists = () => {
    openNearbyDentists()
    const mapApp = isIOS() ? 'Apple Maps' : 'Google Maps'
    toast.success(t('maps.openingDentists', { app: mapApp }))
  }

  const handleFindUPAs = () => {
    openNearbyUPAs()
    const mapApp = isIOS() ? 'Apple Maps' : 'Google Maps'
    toast.success(t('maps.openingUpas', { app: mapApp }))
  }

  const handleCallSAMU = () => {
    // Português: o app é brasileiro, disca o SAMU direto (como sempre).
    // Outros idiomas: não dá para saber o país, então a pessoa escolhe o número.
    if (getCurrentLanguage() === 'pt') {
      window.open('tel:192', '_self')
    } else {
      setShowEmergencyNumbers(true)
    }
  }

  const handleFinish = () => {
    setShowConfirmModal(true)
  }

  const handleConfirmFinish = () => {
    // Registrar conclusão do wizard no analytics
    analytics.trackWizardComplete({
      ageGroup,
      gender,
      toothType,
      traumaType,
      accidentTimeRange
    })

    // Avaliação concluída: apaga o progresso salvo no aparelho
    reset()
    navigate('/')
  }

  const handleDownloadPDF = async () => {
    setIsLoadingPDF(true)
    try {
      toast.success(t('maps.generatingToast'))
      
      // Preparar dados para o PDF
      const pdfData: TraumaData = {
        ageGroup,
        gender,
        toothType,
        traumaType,
        accidentTimeRange,
        accidentLocation,
        observations,
        photos,
        timestamp: new Date()
      }
      
      // Gerar PDF
      const pdfBlob = await generateTraumaPDF(pdfData)
      
      // Criar link para download
      const url = URL.createObjectURL(pdfBlob)
      const link = document.createElement('a')
      link.href = url
      link.download = `${t('maps.pdfFileName')}-${new Date().toISOString().split('T')[0]}.pdf`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
      
      toast.success(t('maps.pdfOk'))
    } catch (error) {
      logger.error('Erro ao gerar PDF:', error)
      toast.error(t('maps.pdfError'))
    } finally {
      setIsLoadingPDF(false)
    }
  }

  const openPhotoModal = (index: number) => {
    setSelectedPhotoIndex(index)
  }

  const closePhotoModal = () => {
    setSelectedPhotoIndex(null)
  }

  return (
    <div className="step-container">
      <div className="step-header">
        <h2 className="step-title">{t('maps.title')}</h2>
      </div>

      <div className="maps-content">
        <Card className="trauma-summary">
          <h3 className="trauma-summary-title">{t('maps.summaryTitle')}</h3>
          {traumaType && (
            <div className="trauma-highlight">
              <span className="trauma-highlight-label">{t('maps.highlightLabel')}</span>
              <span className="trauma-highlight-term">{getTraumaLabel(traumaType).technical}</span>
              <span className="trauma-highlight-plain">{getTraumaLabel(traumaType).plain}</span>
            </div>
          )}
          <div className="trauma-summary-list">
            <div className="trauma-summary-row">
              <span className="trauma-summary-label">{t('maps.ageLabel')}</span>
              <span className="trauma-summary-value">
                {ageGroup === 'baby' ? t('labels.age.baby') :
                 ageGroup === 'child' ? t('labels.age.child') :
                 ageGroup === 'adolescent' ? t('labels.age.adolescent') : t('labels.age.notInformed')}
              </span>
            </div>
            <div className="trauma-summary-row">
              <span className="trauma-summary-label">{t('maps.sexLabel')}</span>
              <span className="trauma-summary-value">
                {gender === 'female' ? t('labels.gender.female') : gender === 'male' ? t('labels.gender.male') : t('labels.gender.preferNot')}
              </span>
            </div>
            {toothType && (
              <div className="trauma-summary-row">
                <span className="trauma-summary-label">{t('maps.toothLabel')}</span>
                <span className="trauma-summary-value">
                  {toothType === 'baby' ? t('labels.tooth.baby') : toothType === 'permanent' ? t('labels.tooth.permanent') : t('labels.tooth.unidentified')}
                </span>
              </div>
            )}
            {accidentTimeRange && (
              <div className="trauma-summary-row">
                <span className="trauma-summary-label">{t('maps.timeLabel')}</span>
                <span className="trauma-summary-value">
                  {TIME_RANGES.includes(accidentTimeRange) ? t(`labels.time.${accidentTimeRange}`) : accidentTimeRange}
                </span>
              </div>
            )}
            {accidentTimeRange === 'unknown' && (
              <p className="trauma-summary-note">
                {t('maps.unknownTimeNote')}
              </p>
            )}
            {accidentLocation && (
              <div className="trauma-summary-row">
                <span className="trauma-summary-label">{t('maps.placeLabel')}</span>
                <span className="trauma-summary-value">{accidentLocation}</span>
              </div>
            )}
            {observations && (
              <div className="trauma-summary-row trauma-summary-row--wrap">
                <span className="trauma-summary-label">{t('maps.notesLabel')}</span>
                <span className="trauma-summary-value">{observations}</span>
              </div>
            )}
          </div>

          {photos.length > 0 && (
            <div className="photos-section">
              <h4 className="photos-title">{t('maps.photosTitle', { n: photos.length })}</h4>
              <div className="photos-grid">
                {photoUrls.map((url, index) => (
                  <div
                    key={index}
                    className="photo-thumbnail-container"
                    onClick={() => openPhotoModal(index)}
                  >
                    <img
                      src={url}
                      alt={t('data.photoAlt', { n: index + 1 })}
                      className="photo-thumbnail"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </Card>

        <div className="wizard-actions">
          <Card className="wizard-action wizard-action--primary">
            <div className="wizard-action-row">
              <div className="wizard-action-icon">
                <IconDownload size={22} />
              </div>
              <div className="wizard-action-text">
                <h3 className="wizard-action-title">{t('maps.reportTitle')}</h3>
                <p className="wizard-action-description">
                  {t('maps.reportDesc')}
                </p>
              </div>
            </div>
            <Button
              variant="primary"
              size="lg"
              onClick={handleDownloadPDF}
              disabled={isLoadingPDF}
              className="wizard-action-button"
            >
              {isLoadingPDF ? (
                <>
                  <IconLoader size={20} className="loading-icon" />
                  {t('maps.generating')}
                </>
              ) : (
                <>
                  <IconDownload size={20} />
                  {t('maps.downloadPdf')}
                </>
              )}
            </Button>
          </Card>

          <Card className="wizard-action">
            <div className="wizard-action-row">
              <div className="wizard-action-icon">
                <CustomImage type="emergency" size={26} alt="" />
              </div>
              <div className="wizard-action-text">
                <h3 className="wizard-action-title">{t('maps.dentistsTitle')}</h3>
                <p className="wizard-action-description">
                  {t('maps.dentistsDesc')}
                </p>
              </div>
            </div>
            <Button
              variant="primary"
              size="lg"
              onClick={handleFindDentists}
              className="wizard-action-button"
            >
              {t('maps.dentistsBtn')}
            </Button>
          </Card>

          <Card className="wizard-action">
            <div className="wizard-action-row">
              <div className="wizard-action-icon">
                <IconBuildingHospital size={22} />
              </div>
              <div className="wizard-action-text">
                <h3 className="wizard-action-title">{t('maps.upaTitle')}</h3>
                <p className="wizard-action-description">
                  {t('maps.upaDesc')}
                </p>
              </div>
            </div>
            <Button
              variant="primary"
              size="lg"
              onClick={handleFindUPAs}
              className="wizard-action-button"
            >
              {t('maps.upaBtn')}
            </Button>
          </Card>

          <Card className="wizard-action wizard-action--emergency" onClick={handleCallSAMU}>
            <div className="wizard-action-row">
              <div className="wizard-action-icon">
                <IconMapPin size={22} />
              </div>
              <div className="wizard-action-text">
                <h3 className="wizard-action-title">{t('maps.samuTitle')}</h3>
                <p className="wizard-action-description">
                  {t('maps.samuDesc')}
                </p>
              </div>
            </div>
            <Button
              variant="error"
              size="lg"
              className="wizard-action-button"
            >
              {t('maps.samuBtn')}
            </Button>
          </Card>
        </div>

        <div className="step-actions">
          <Button
            variant="primary"
            size="lg"
            onClick={handleFinish}
            className="finish-button"
          >
            {t('maps.finish')}
          </Button>
        </div>
      </div>

             {/* Modal para visualizar fotos */}
       {selectedPhotoIndex !== null && (
         <div className="photo-modal-overlay" onClick={closePhotoModal}>
           <div className="photo-modal-content" onClick={(e) => e.stopPropagation()}>
             <button className="photo-modal-close" onClick={closePhotoModal}>
               <IconX size={24} />
             </button>
             <img src={photoUrls[selectedPhotoIndex]} alt={t('maps.enlargedAlt')} className="photo-modal-image" />
           </div>
         </div>
       )}

       {/* Modal de Confirmação */}
       <ConfirmModal
         isOpen={showConfirmModal}
         onClose={() => setShowConfirmModal(false)}
         onConfirm={handleConfirmFinish}
         title={t('maps.finishTitle')}
         message={t('maps.finishMessage')}
         confirmText={t('maps.finishConfirm')}
         cancelText={t('common.cancel')}
         icon={<IconHome size={48} />}
       />

       <EmergencyCallModal
         isOpen={showEmergencyNumbers}
         onClose={() => setShowEmergencyNumbers(false)}
       />
       
       <FixedBottomButtons showBackButton={false} />
     </div>
   )
 }

export default MapsStep
