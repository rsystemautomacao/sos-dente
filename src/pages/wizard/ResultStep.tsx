import { useTranslation } from 'react-i18next'
import { IconCheck, IconX, IconAlertTriangle, IconInfoCircle } from '@tabler/icons-react'
import useWizardStore from '../../store/useWizardStore'
import Card from '../../components/Card'
import Button from '../../components/Button'
import FixedBottomButtons from '../../components/FixedBottomButtons'
import { getResultMessage } from './getResultMessage'

const ResultStep = () => {
  const { t } = useTranslation()
  const {
    traumaType,
    foundPiece,
    foundTooth,
    isLoose,
    hasBleeding,
    storageMethod,
    nextStep
  } = useWizardStore()

  const result = getResultMessage({ traumaType, foundPiece, foundTooth, isLoose, hasBleeding, storageMethod })

  const getIcon = () => {
    switch (result.icon) {
      case 'success':
        return <IconCheck size={48} className="result-icon success" />
      case 'warning':
        return <IconAlertTriangle size={48} className="result-icon warning" />
      case 'error':
        return <IconAlertTriangle size={48} className="result-icon error" />
      default:
        return <IconInfoCircle size={48} className="result-icon info" />
    }
  }

  const getUrgencyColor = () => {
    switch (result.urgencyLevel) {
      case 'veryUrgent':
        return 'error'
      case 'urgent':
        return 'warning'
      default:
        return 'info'
    }
  }

  const handleContinue = () => {
    // SEMPRE vai para a página de dados do acidente
    nextStep()
  }

  return (
    <div className="step-container">
      <div className="result-content">
        <Card className="result-card">
          <div className="result-header">
            {getIcon()}
            <div className="result-info">
              <h2 className="result-title">{result.title}</h2>
              <span className={`urgency-badge ${getUrgencyColor()}`}>
                {result.urgency}
              </span>
            </div>
          </div>
          <p className="result-message"><strong>{result.message}</strong></p>
        </Card>

        {result.doList.length > 0 && (
          <Card className="instructions-card">
            <h3 className="instructions-title">
              <IconCheck size={20} className="check-icon" />
              {t('result.whatToDo')}
            </h3>
            <ol className="instructions-list instructions-list--numbered">
              {result.doList.map((item, index) => (
                <li key={index} className="instruction-item">
                  {item}
                </li>
              ))}
            </ol>
          </Card>
        )}

        {result.dontList.length > 0 && (
          <Card className="dont-do-card">
            <h3 className="instructions-title">
              <IconX size={20} className="x-icon" />
              {t('result.dontDo')}
            </h3>
            <ul className="instructions-list">
              {result.dontList.map((item, index) => (
                <li key={index} className="instruction-item dont-do-item">
                  {item}
                </li>
              ))}
            </ul>
          </Card>
        )}

        <Card className="final-alert">
          <h3 className="alert-title">
            <IconAlertTriangle size={24} className="alert-icon" />
            {t('result.finalTitle')}
          </h3>
          <p className="alert-message">
            <strong>{t('result.finalStrong')}</strong> {t('result.finalRest')}
          </p>
        </Card>

        <div className="step-actions">
          <Button
            variant="primary"
            size="lg"
            onClick={handleContinue}
            className="continue-button"
          >
            {t('result.continue')}
          </Button>
        </div>
      </div>

      <FixedBottomButtons />
    </div>
  )
}

export default ResultStep
