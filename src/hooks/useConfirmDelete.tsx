import { useState, useCallback } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Typography } from '@mui/material';

export function useConfirmDelete(onConfirm: (id: string) => void) {
  const [pendingId, setPendingId] = useState<string | null>(null);

  const requestDelete = useCallback((id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setPendingId(id);
  }, []);

  const confirm = useCallback(() => {
    if (pendingId) {
      onConfirm(pendingId);
      setPendingId(null);
    }
  }, [pendingId, onConfirm]);

  const cancel = useCallback(() => setPendingId(null), []);

  const ConfirmDialog = (
    <Dialog open={pendingId !== null} onClose={cancel}>
      <DialogTitle>Confirm Delete</DialogTitle>
      <DialogContent>
        <Typography>Are you sure? This cannot be undone.</Typography>
      </DialogContent>
      <DialogActions>
        <Button onClick={cancel}>Cancel</Button>
        <Button onClick={confirm} color="error" variant="contained">Delete</Button>
      </DialogActions>
    </Dialog>
  );

  return { requestDelete, ConfirmDialog };
}
