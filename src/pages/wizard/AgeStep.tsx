import { useTranslation } from 'react-i18next'
import { useEffect } from 'react'
import useWizardStore, { AgeGroup } from '../../store/useWizardStore'
import Card from '../../components/Card'
import CustomImage from '../../components/CustomImage'
import FixedBottomButtons from '../../components/FixedBottomButtons'

const AgeStep = () => {
  const { t } = useTranslation()
  const { ageGroup, setAgeGroup } = useWizardStore()

  useEffect(() => {
    // Garantir que o step carregue no topo
    window.scrollTo(0, 0)
  }, [])

  const handleAgeSelect = (selectedAge: AgeGroup) => {
    setAgeGroup(selectedAge)
  }

  return (
    <div className="step-container">
      <div className="step-header">
        <h2 className="step-title">{t('age.title')}</h2>
      </div>

      <div className="selection-grid">
        <Card
          className={`selection-card ${ageGroup === 'baby' ? 'selected' : ''}`}
          onClick={() => handleAgeSelect('baby')}
        >
          <div className="card-content-horizontal">
            <div className="icon-wrapper">
              <CustomImage type="baby" size={64} className="selection-card-image" alt={t('labels.age.baby')} />
            </div>
            <div className="card-text-content">
              <h3 className="selection-card-title">{t('labels.age.baby')}</h3>
              <p className="selection-card-description">{t('age.babyDesc')}</p>
            </div>
          </div>
        </Card>

        <Card
          className={`selection-card ${ageGroup === 'child' ? 'selected' : ''}`}
          onClick={() => handleAgeSelect('child')}
        >
          <div className="card-content-horizontal">
            <div className="icon-wrapper">
              <CustomImage type="child" size={64} className="selection-card-image" alt={t('labels.age.child')} />
            </div>
            <div className="card-text-content">
              <h3 className="selection-card-title">{t('labels.age.child')}</h3>
              <p className="selection-card-description">{t('age.childDesc')}</p>
            </div>
          </div>
        </Card>

        <Card
          className={`selection-card ${ageGroup === 'adolescent' ? 'selected' : ''}`}
          onClick={() => handleAgeSelect('adolescent')}
        >
          <div className="card-content-horizontal">
            <div className="icon-wrapper">
              <CustomImage type="adolescent" size={64} className="selection-card-image" alt={t('labels.age.adolescent')} />
            </div>
            <div className="card-text-content">
              <h3 className="selection-card-title">{t('labels.age.adolescent')}</h3>
              <p className="selection-card-description">{t('age.adolescentDesc')}</p>
            </div>
          </div>
        </Card>
      </div>
      
      <FixedBottomButtons showBackButton={false} />
    </div>
  )
}

export default AgeStep
