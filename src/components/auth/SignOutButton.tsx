import { Button } from '@mui/material'
import { signOut } from '@/app/login/actions'

const SignOutButton = () => (
  <form action={signOut}>
    <Button type='submit'>Sign out</Button>
  </form>
)

export default SignOutButton
