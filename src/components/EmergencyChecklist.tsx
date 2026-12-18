import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation, Trans } from 'react-i18next'
import { IconTool, IconBuildingHospital, IconX, IconCheck, IconAlertTriangle, IconBrain, IconHeart, IconEye, IconArrowLeft } from '@tabler/icons-react'
import ConfirmModal from './ConfirmModal'
import EmergencyCallModal from './EmergencyCallModal'
import { getCurrentLanguage } from '../i18n'
import useWizardStore, { hasWizardProgress } from '../store/useWizardStore'

interface EmergencyChecklistProps {
  isOpen: boolean
  onClose: () => void
}

type EmergencyQuestion = {
  id: string
  question: string
  options: {
    text: string
    value: 'dental' | 'hospital' | 'neutral'
    icon?: React.ReactNode
  }[]
}

const EmergencyChecklist = ({ isOpen, onClose }: EmergencyChecklistProps) => {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const resetWizard = useWizardStore((state) => state.reset)
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [answers, setAnswers] = useState<Record<string, 'dental' | 'hospital' | 'neutral'>>({})
  const [showDentalConfirm, setShowDentalConfirm] = useState(false)
  const [showHospitalConfirm, setShowHospitalConfirm] = useState(false)
  const [showEmergencyNumbers, setShowEmergencyNumbers] = useState(false)

  // Reset checklist when modal opens
  useEffect(() => {
    if (isOpen) {
      resetChecklist()
    }
  }, [isOpen])

  const questions: EmergencyQuestion[] = [
    {
      id: 'consciousness',
      question: t('emergency.q.consciousness'),
      options: [
        { text: t('emergency.q.consciousness_yes'), value: 'neutral', icon: <IconCheck size={20} /> },
        { text: t('emergency.q.consciousness_no'), value: 'hospital', icon: <IconBrain size={20} /> }
      ]
    },
    {
      id: 'breathing',
      question: t('emergency.q.breathing'),
      options: [
        { text: t('emergency.q.breathing_yes'), value: 'neutral', icon: <IconHeart size={20} /> },
        { text: t('emergency.q.breathing_no'), value: 'hospital', icon: <IconAlertTriangle size={20} /> }
      ]
    },
    {
      id: 'bleeding',
      question: t('emergency.q.bleeding'),
      options: [
        { text: t('emergency.q.bleeding_heavy'), value: 'hospital', icon: <IconAlertTriangle size={20} /> },
        { text: t('emergency.q.bleeding_minor'), value: 'dental', icon: <IconTool size={20} /> },
        { text: t('emergency.q.bleeding_none'), value: 'dental', icon: <IconTool size={20} /> }
      ]
    },
    {
      id: 'vision',
      question: t('emergency.q.vision'),
      options: [
        { text: t('emergency.q.vision_yes'), value: 'neutral', icon: <IconEye size={20} /> },
        { text: t('emergency.q.vision_no'), value: 'hospital', icon: <IconAlertTriangle size={20} /> }
      ]
    },
    {
      id: 'trauma_type',
      question: t('emergency.q.trauma_type'),
      options: [
        { text: t('emergency.q.trauma_fall'), value: 'dental', icon: <IconTool size={20} /> },
        { text: t('emergency.q.trauma_car'), value: 'hospital', icon: <IconBuildingHospital size={20} /> },
        { text: t('emergency.q.trauma_sport'), value: 'dental', icon: <IconTool size={20} /> },
        { text: t('emergency.q.trauma_violence'), value: 'hospital', icon: <IconBuildingHospital size={20} /> }
      ]
    }
  ]

  const handleAnswer = (questionId: string, value: 'dental' | 'hospital' | 'neutral') => {
    // Mescla a resposta atual antes de decidir: usar o estado "answers" direto
    // aqui ficaria desatualizado na última pergunta (setState é assíncrono),
    // fazendo a resposta final nunca contar na triagem hospital/dental.
    const updatedAnswers = { ...answers, [questionId]: value }
    setAnswers(updatedAnswers)

    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(prev => prev + 1)
    } else {
      const hospitalAnswers = Object.values(updatedAnswers).filter(a => a === 'hospital').length

      if (hospitalAnswers > 0) {
        setShowHospitalConfirm(true)
      } else {
        setShowDentalConfirm(true)
      }
    }
  }

  const handleBack = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(prev => prev - 1)
    }
  }

  const handleClose = () => {
    resetChecklist()
    onClose()
  }

  const handleDentalConfirm = () => {
    setShowDentalConfirm(false)
    handleClose()
    // Se já há uma avaliação em andamento, continua nela em vez de apagá-la
    if (!hasWizardProgress(useWizardStore.getState())) {
      resetWizard()
    }
    navigate('/wizard')
  }

  const handleHospitalConfirm = () => {
    setShowHospitalConfirm(false)
    if (getCurrentLanguage() === 'pt') {
      handleClose()
      window.open('tel:192', '_self')
    } else {
      // Sem saber o país, a pessoa escolhe o número numa lista
      setShowEmergencyNumbers(true)
    }
  }

  const resetChecklist = () => {
    setCurrentQuestion(0)
    setAnswers({})
    setShowDentalConfirm(false)
    setShowHospitalConfirm(false)
    setShowEmergencyNumbers(false)
  }

  if (!isOpen) return null

  const currentQ = questions[currentQuestion]

  return (
    <>
      <div className="emergency-checklist-overlay" onClick={handleClose}>
        <div className="emergency-checklist" onClick={(e) => e.stopPropagation()}>
          <div className="emergency-checklist-header">
            <div className="emergency-checklist-title">
              <IconAlertTriangle size={24} className="emergency-icon" />
              <h3>{t('emergency.title')}</h3>
            </div>
            <button
              className="emergency-checklist-close"
              onClick={handleClose}
              aria-label={t('emergency.closeAria')}
            >
              <IconX size={20} />
            </button>
          </div>
          
          <div className="emergency-checklist-content">
            <div className="emergency-progress">
              <div className="progress-bar">
                <div 
                  className="progress-fill" 
                  style={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}
                ></div>
              </div>
              <span className="progress-text">
                {t('emergency.progress', { current: currentQuestion + 1, total: questions.length })}
              </span>
            </div>

            <div className="emergency-question">
              <h4 className="question-title">{currentQ.question}</h4>
              
              <div className="question-options">
                {currentQ.options.map((option, index) => (
                  <button
                    key={index}
                    className="question-option"
                    onClick={() => handleAnswer(currentQ.id, option.value)}
                  >
                    <div className="option-icon">
                      {option.icon}
                    </div>
                    <span className="option-text">{option.text}</span>
                  </button>
                ))}
              </div>
            </div>

            {currentQuestion > 0 && (
              <div className="emergency-navigation">
                <button
                  className="emergency-back-button"
                  onClick={handleBack}
                  aria-label={t('emergency.backAria')}
                >
                  <IconArrowLeft size={20} />
                  <span>{t('emergency.back')}</span>
                </button>
              </div>
            )}

            <div className="emergency-warning">
              <p>
                <Trans i18nKey="emergency.warning" components={{ b: <strong /> }} />
              </p>
            </div>
          </div>
        </div>
      </div>

      <ConfirmModal
        isOpen={showDentalConfirm}
        onClose={() => setShowDentalConfirm(false)}
        onConfirm={handleDentalConfirm}
        title={t('emergency.dentalTitle')}
        message={t('emergency.dentalMessage')}
        confirmText={t('emergency.dentalConfirm')}
        cancelText={t('common.cancel')}
      />

      <ConfirmModal
        isOpen={showHospitalConfirm}
        onClose={() => setShowHospitalConfirm(false)}
        onConfirm={handleHospitalConfirm}
        title={t('emergency.hospitalTitle')}
        message={<strong>{t('emergency.hospitalMessage')}</strong>}
        confirmText={t('emergency.hospitalConfirm')}
        cancelText={t('common.cancel')}
      />

      <EmergencyCallModal
        isOpen={showEmergencyNumbers}
        onClose={() => setShowEmergencyNumbers(false)}
      />
    </>
  )
}

export default EmergencyChecklist
