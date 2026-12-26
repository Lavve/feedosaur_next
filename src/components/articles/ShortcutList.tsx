import { Table, TableBody, TableCell, TableRow } from '@mui/material'

const SHORTCUTS = [
  ['J', 'Next article'],
  ['K', 'Previous article'],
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
          <TableCell component='th' scope='row' sx={{ width: 48, pl: 0 }}>
            <kbd>{key}</kbd>
          </TableCell>
          <TableCell>{text}</TableCell>
        </TableRow>
      ))}
    </TableBody>
  </Table>
)

export default ShortcutList
