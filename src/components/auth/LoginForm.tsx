'use client'

import { Alert, Button, Stack, TextField } from '@mui/material'
import { signIn } from '@/app/login/actions'
import PasswordField from '@/components/auth/PasswordField'
import { useAuthForm } from '@/hooks/auth/useAuthForm'

const LoginForm = () => {
  const { state, formAction, isPending, values, handleChange } =
    useAuthForm(signIn)
  return (
    <Stack component='form' action={formAction} noValidate spacing={2}>
      {state.error && <Alert severity='error'>{state.error}</Alert>}
      <TextField
        name='email'
        label='Email'
        type='email'
        autoComplete='username'
        required
        fullWidth
        value={values.email}
        onChange={handleChange}
        error={Boolean(state.fieldErrors?.email)}
        helperText={state.fieldErrors?.email}
      />
      <PasswordField
        autoComplete='current-password'
        error={state.fieldErrors?.password}
      />
      <Button type='submit' variant='contained' loading={isPending}>
        Sign in
      </Button>
    </Stack>
  )
}

export default LoginForm
