import { useTranslations } from 'next-intl'
import CopyField from '@/components/ui/CopyField'
import type { ApiOperationProps } from '@/types/components'

const ApiExample = ({ operation }: ApiOperationProps) => {
  const t = useTranslations('apiKeys')
  const { options, path } = operation.curl

  return (
    <CopyField
      label='Example'
      value={['curl', ...options, window.location.origin + path].join(' ')}
      copyLabel={t('copyExample')}
      copiedText={t('exampleCopied')}
      isCode
    />
  )
}

export default ApiExample
