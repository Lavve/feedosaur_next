import { Table, TableBody, TableCell, TableRow } from '@mui/material'
import { useTranslations } from 'next-intl'

const SHORTCUTS = [
  ['J  ←', 'previous'],
  ['K  →', 'next'],
  ['Esc', 'close'],
  ['S', 'save'],
  ['O', 'open'],
  ['M', 'toggleRead'],
  ['R', 'reload'],
  ['Ctrl+K', 'search'],
  ['Ctrl+H', 'help'],
] as const

const ShortcutList = () => {
  const t = useTranslations('shortcuts')

  return (
    <Table size='small'>
      <TableBody>
        {SHORTCUTS.map(([key, text]) => (
          <TableRow key={key}>
            <TableCell
              component='th'
              scope='row'
              sx={{ width: 96, pl: 0, whiteSpace: 'pre' }}
            >
              <kbd>{key}</kbd>
            </TableCell>
            <TableCell>{t(text)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}

export default ShortcutList
