import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
} from '@mui/material'
import ShortcutList from '@/components/articles/ShortcutList'
import type { ShortcutsDialogProps } from '@/types/components'

const ShortcutsDialog = ({ open, onClose }: ShortcutsDialogProps) => (
  <Dialog
    open={open}
    onClose={onClose}
    maxWidth='xs'
    fullWidth
    aria-labelledby='shortcuts-title'
  >
    <DialogTitle id='shortcuts-title'>Keyboard shortcuts</DialogTitle>
    <DialogContent>
      <ShortcutList />
    </DialogContent>
    <DialogActions>
      <Button onClick={onClose}>Close</Button>
    </DialogActions>
  </Dialog>
)

export default ShortcutsDialog
