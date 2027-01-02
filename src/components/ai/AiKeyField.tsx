import { Link } from '@mui/material'
import { useTranslations } from 'next-intl'
import PasswordField from '@/components/auth/PasswordField'
import { AI_COMPANIES } from '@/constants/ai'
import type { AiKeyFieldProps } from '@/types/components'
import { isOwnService } from '@/utils/aiServices'

const AiKeyField = ({
  service,
  value,
  hasSavedKey,
  onChange,
}: AiKeyFieldProps) => {
  const t = useTranslations('ai')

  const getHelp = () => {
    if (hasSavedKey) {
      return t('keySaved')
    }
    return isOwnService(service)
      ? t('keyOptional')
      : t.rich('keyHelp', {
          name: AI_COMPANIES[service].name,
          link: text => (
            <Link
              href={AI_COMPANIES[service].keyPage}
              target='_blank'
              rel='noopener noreferrer'
            >
              {text}
            </Link>
          ),
        })
  }

  return (
    <PasswordField
      name='key'
      label={t('key')}
      autoComplete='new-password'
      isOptional={hasSavedKey || isOwnService(service)}
      value={value}
      onChange={({ target }) => onChange(target.value)}
      helperText={getHelp()}
    />
  )
}

export default AiKeyField
