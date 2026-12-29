import { Typography } from '@mui/material'
import ApiOperation from '@/components/apiDocs/ApiOperation'
import type { ApiGroupProps } from '@/types/components'

const ApiGroup = ({ group }: ApiGroupProps) => (
  <section>
    <Typography component='h2' variant='h6' lang='en' sx={{ mb: 1 }}>
      {group.name}
    </Typography>
    {group.operations.map(operation => (
      <ApiOperation key={operation.id} operation={operation} />
    ))}
  </section>
)

export default ApiGroup
