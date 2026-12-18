import { useTranslation } from 'react-i18next'
import { useEffect } from 'react'
import useWizardStore, { Gender } from '../../store/useWizardStore'
import Card from '../../components/Card'
import CustomImage from '../../components/CustomImage'
import FixedBottomButtons from '../../components/FixedBottomButtons'

const GenderStep = () => {
  const { t } = useTranslation()
  const { ageGroup, gender, setGender, setCurrentStep } = useWizardStore()

  useEffect(() => {
    // Garantir que o step carregue no topo
    window.scrollTo(0, 0)
  }, [])

  const handleGenderSelect = (selectedGender: Gender) => {
    setGender(selectedGender)
    
    // Se for criança de 6-12 anos, ir para o step de tipo de dente
    if (ageGroup === 'child') {
      setCurrentStep(2) // Go to ToothTypeStep
    } else {
      setCurrentStep(3) // Skip ToothTypeStep, go to TraumaTypeStep
    }
  }

  return (
    <div className="step-container">
      <div className="step-header">
        <h2 className="step-title">{t('gender.title')}</h2>
      </div>

      <div className="selection-grid">
        <Card
          className={`selection-card ${gender === 'female' ? 'selected' : ''}`}
          onClick={() => handleGenderSelect('female')}
        >
          <div className="card-content-horizontal">
            <div className="icon-wrapper">
              <CustomImage type="female" size={64} className="selection-card-image" alt={t('labels.gender.female')} />
            </div>
            <div className="card-text-content">
              <h3 className="selection-card-title">{t('labels.gender.female')}</h3>
            </div>
          </div>
        </Card>

        <Card
          className={`selection-card ${gender === 'male' ? 'selected' : ''}`}
          onClick={() => handleGenderSelect('male')}
        >
          <div className="card-content-horizontal">
            <div className="icon-wrapper">
              <CustomImage type="male" size={64} className="selection-card-image" alt={t('labels.gender.male')} />
            </div>
            <div className="card-text-content">
              <h3 className="selection-card-title">{t('labels.gender.male')}</h3>
            </div>
          </div>
        </Card>

        <Card
          className={`selection-card ${gender === 'prefer-not-to-say' ? 'selected' : ''}`}
          onClick={() => handleGenderSelect('prefer-not-to-say')}
        >
          <div className="card-content-horizontal">
            <div className="icon-wrapper">
              <CustomImage type="neutral" size={64} className="selection-card-image" alt={t('gender.neutralAlt')} />
            </div>
            <div className="card-text-content">
              <h3 className="selection-card-title">{t('labels.gender.preferNot')}</h3>
            </div>
          </div>
        </Card>
      </div>
      
      <FixedBottomButtons />
    </div>
  )
}

export default GenderStep
