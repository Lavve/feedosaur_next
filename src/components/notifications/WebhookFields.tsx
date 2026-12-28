import AddressField from '@/components/notifications/AddressField'
import HomeAssistantExample from '@/components/notifications/HomeAssistantExample'
import type { TargetFieldsProps } from '@/types/components'

const WebhookFields = (props: TargetFieldsProps) => (
  <>
    <AddressField {...props} />
    <HomeAssistantExample />
  </>
)

export default WebhookFields
