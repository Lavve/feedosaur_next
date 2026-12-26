import { Table, TableBody, TableCell, TableRow } from '@mui/material'

const SHORTCUTS = [
  ['J  ←  ↑', 'Previous article'],
  ['K  →  ↓', 'Next article'],
  ['S', 'Save'],
  ['O', 'Open the original'],
  ['M', 'Mark as read or unread'],
  ['?', 'Show this list'],
]

const ShortcutList = () => (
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
          <TableCell>{text}</TableCell>
        </TableRow>
      ))}
    </TableBody>
  </Table>
)

export default ShortcutList
