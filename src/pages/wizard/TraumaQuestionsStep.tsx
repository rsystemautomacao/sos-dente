import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { IconHelp } from '@tabler/icons-react'
import useWizardStore, { StorageMethod } from '../../store/useWizardStore'
import Card from '../../components/Card'
import Button from '../../components/Button'
import CustomImage from '../../components/CustomImage'
import StorageAlertModal from '../../components/StorageAlertModal'
import BabyToothModal from '../../components/BabyToothModal'
import FixedBottomButtons from '../../components/FixedBottomButtons'

const TraumaQuestionsStep = () => {
  const { t } = useTranslation()
  const { ageGroup, toothType, traumaType, setFoundPiece, setFoundTooth, setIsLoose, setHasBleeding, setStorageMethod, setCurrentStep } = useWizardStore()
  const [currentQuestion, setCurrentQuestion] = useState<'found' | 'storage' | null>(null)
  const [showStorageAlert, setShowStorageAlert] = useState(false)
  const [showBabyToothModal, setShowBabyToothModal] = useState(false)
  const [selectedStorageMethod, setSelectedStorageMethod] = useState<StorageMethod | null>(null)
  const [alertType, setAlertType] = useState<'incorrect' | 'correct'>('incorrect')



  const handleFoundPiece = (found: boolean) => {
    setFoundPiece(found)
    if (found) {
      // Se é criança de 0-5 anos (baby) ou dente de leite para 6-12 anos, mostrar modal de dente de leite
      if (ageGroup === 'baby' || toothType === 'baby') {
        setShowBabyToothModal(true)
      } else {
        setCurrentQuestion('storage')
      }
    } else {
      setCurrentStep(5) // Go to ResultStep (orientações)
    }
  }

  const handleFoundTooth = (found: boolean) => {
    setFoundTooth(found)
    if (found) {
      // Se é criança de 0-5 anos (baby) ou dente de leite para 6-12 anos, mostrar modal de dente de leite
      if (ageGroup === 'baby' || toothType === 'baby') {
        setShowBabyToothModal(true)
      } else {
        setCurrentQuestion('storage')
      }
    } else {
      setCurrentStep(5) // Go to ResultStep (orientações)
    }
  }

  const handleStorageSelect = (method: StorageMethod) => {
    setSelectedStorageMethod(method)
    
    // Verificar se é um método de armazenamento incorreto ("Não sei" conta
    // como incorreto: a orientação é colocar em leite ou soro agora)
    const isIncorrectStorage = method === 'water' || method === 'paper' || method === 'unknown'
    
    if (isIncorrectStorage) {
      setAlertType('incorrect')
      setShowStorageAlert(true)
    } else {
      // Se é um método correto, mostrar modal de confirmação
      setAlertType('correct')
      setShowStorageAlert(true)
    }
  }

  const handleStorageAlertContinue = () => {
    if (selectedStorageMethod) {
      setStorageMethod(selectedStorageMethod)
      setCurrentStep(5) // Go to ResultStep (orientações)
    }
  }

  const handleBabyToothModalContinue = () => {
    setShowBabyToothModal(false)
    setCurrentStep(5) // Go to ResultStep (orientações)
  }

  const handleIsLoose = (loose: boolean) => {
    setIsLoose(loose)
    setCurrentStep(5) // Go to ResultStep (orientações)
  }

  const handleHasBleeding = (bleeding: boolean) => {
    setHasBleeding(bleeding)
    setCurrentStep(5) // Go to ResultStep (orientações)
  }

  const handleContinue = () => {
    setCurrentStep(5) // Go to ResultStep (orientações)
  }

  const renderFractureQuestions = () => {
    if (currentQuestion === null) {
      return (
        <div className="question-section">
          <h3 className="question-title">{t('questions.foundPiece')}</h3>
          <div className="button-group">
            <Button variant="primary" size="lg" onClick={() => handleFoundPiece(true)}>
              {t('common.yes')}
            </Button>
            <Button variant="primary" size="lg" onClick={() => handleFoundPiece(false)}>
              {t('common.no')}
            </Button>
          </div>
        </div>
      )
    }

    if (currentQuestion === 'storage') {
      return (
        <div className="question-section">
          <h3 className="question-title">{t('questions.storagePiece')}</h3>
          <div className="storage-options">
            <Card className="storage-option" onClick={() => handleStorageSelect('milk')}>
              <CustomImage type="milk" size={40} className="storage-image" alt={t('questions.milk')} />
              <h4>{t('questions.milk')}</h4>
            </Card>
            <Card className="storage-option" onClick={() => handleStorageSelect('saline')}>
              <CustomImage type="saline" size={40} className="storage-image" alt={t('questions.saline')} />
              <h4>{t('questions.saline')}</h4>
            </Card>
            <Card className="storage-option" onClick={() => handleStorageSelect('saliva')}>
              <CustomImage type="saliva" size={40} className="storage-image" alt={t('questions.saliva')} />
              <h4>{t('questions.saliva')}</h4>
            </Card>
            <Card className="storage-option" onClick={() => handleStorageSelect('water')}>
              <CustomImage type="water" size={40} className="storage-image" alt={t('questions.water')} />
              <h4>{t('questions.water')}</h4>
            </Card>
            <Card className="storage-option" onClick={() => handleStorageSelect('paper')}>
              <CustomImage type="paper" size={40} className="storage-image" alt={t('questions.paper')} />
              <h4>{t('questions.paper')}</h4>
            </Card>
            <Card className="storage-option" onClick={() => handleStorageSelect('unknown')}>
              <div className="storage-image storage-image--unknown">
                <IconHelp size={28} />
              </div>
              <h4>{t('common.dontKnow')}</h4>
            </Card>
          </div>
        </div>
      )
    }
  }

  const renderAvulsionQuestions = () => {
    if (currentQuestion === null) {
      return (
        <div className="question-section">
          <h3 className="question-title">{t('questions.foundTooth')}</h3>
          <div className="button-group">
            <Button variant="primary" size="lg" onClick={() => handleFoundTooth(true)}>
              {t('common.yes')}
            </Button>
            <Button variant="primary" size="lg" onClick={() => handleFoundTooth(false)}>
              {t('common.no')}
            </Button>
          </div>
        </div>
      )
    }

    if (currentQuestion === 'storage') {
      return (
        <div className="question-section">
          <h3 className="question-title">{t('questions.storageTooth')}</h3>
          <div className="storage-options">
            <Card className="storage-option" onClick={() => handleStorageSelect('milk')}>
              <CustomImage type="milk" size={40} className="storage-image" alt={t('questions.milk')} />
              <h4>{t('questions.milk')}</h4>
            </Card>
            <Card className="storage-option" onClick={() => handleStorageSelect('saliva')}>
              <CustomImage type="saliva" size={40} className="storage-image" alt={t('questions.saliva')} />
              <h4>{t('questions.saliva')}</h4>
            </Card>
            <Card className="storage-option" onClick={() => handleStorageSelect('saline')}>
              <CustomImage type="saline" size={40} className="storage-image" alt={t('questions.saline')} />
              <h4>{t('questions.saline')}</h4>
            </Card>
            <Card className="storage-option" onClick={() => handleStorageSelect('water')}>
              <CustomImage type="water" size={40} className="storage-image" alt={t('questions.water')} />
              <h4>{t('questions.water')}</h4>
            </Card>
            <Card className="storage-option" onClick={() => handleStorageSelect('paper')}>
              <CustomImage type="paper" size={40} className="storage-image" alt={t('questions.paper')} />
              <h4>{t('questions.paper')}</h4>
            </Card>
            <Card className="storage-option" onClick={() => handleStorageSelect('unknown')}>
              <div className="storage-image storage-image--unknown">
                <IconHelp size={28} />
              </div>
              <h4>{t('common.dontKnow')}</h4>
            </Card>
          </div>
        </div>
      )
    }
  }

  const renderLuxationQuestions = () => {
    return (
      <div className="question-section">
        <h3 className="question-title">{t('questions.loose')}</h3>
        <div className="button-group">
          <Button variant="primary" size="lg" onClick={() => handleIsLoose(true)}>
            {t('common.yes')}
          </Button>
          <Button variant="primary" size="lg" onClick={() => handleIsLoose(false)}>
            {t('common.no')}
          </Button>
          {/* "Não sei" é tratado como "Sim" (mais cautela) */}
          <Button variant="primary" size="lg" onClick={() => handleIsLoose(true)}>
            {t('common.dontKnow')}
          </Button>
        </div>
      </div>
    )
  }

  const renderBleedingQuestions = () => {
    return (
      <div className="question-section">
        <h3 className="question-title">{t('questions.bleeding')}</h3>
        <div className="button-group">
          <Button variant="primary" size="lg" onClick={() => handleHasBleeding(true)}>
            {t('common.yes')}
          </Button>
          <Button variant="primary" size="lg" onClick={() => handleHasBleeding(false)}>
            {t('common.no')}
          </Button>
        </div>
      </div>
    )
  }

  const renderQuestions = () => {
    switch (traumaType) {
      case 'fracture':
        return renderFractureQuestions()
      case 'avulsion':
        return renderAvulsionQuestions()
      case 'luxation':
        return renderLuxationQuestions()
      case 'bleeding':
        return renderBleedingQuestions()
      case 'other':
        return (
          <div className="question-section">
            <h3 className="question-title">{t('questions.otherTitle')}</h3>
            <Button variant="primary" size="lg" onClick={handleContinue}>
              {t('common.continue')}
            </Button>
          </div>
        )
      default:
        return <div>{t('questions.noType')}</div>
    }
  }

  return (
    <div className="step-container">
      <div className="step-header">
        <h2 className="step-title">{t('questions.title')}</h2>
      </div>

      {renderQuestions()}

      {/* Modal de Alerta de Armazenamento */}
      <StorageAlertModal
        isOpen={showStorageAlert}
        onClose={() => setShowStorageAlert(false)}
        onContinue={handleStorageAlertContinue}
        storageMethod={selectedStorageMethod || ''}
        traumaType={traumaType as 'fracture' | 'avulsion'}
        alertType={alertType}
      />

      {/* Modal de Dente de Leite */}
      <BabyToothModal
        isOpen={showBabyToothModal}
        onClose={() => setShowBabyToothModal(false)}
        onContinue={handleBabyToothModalContinue}
      />
      
      <FixedBottomButtons />
    </div>
  )
}

export default TraumaQuestionsStep
