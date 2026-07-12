import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  type DialogActionsProps,
  type DialogContentProps,
  type DialogProps,
  type DialogTitleProps,
} from '@mui/material';

export function UiDialog(props: DialogProps) {
  return <Dialog fullWidth maxWidth="sm" {...props} />;
}

export function UiDialogTitle(props: DialogTitleProps) {
  return <DialogTitle {...props} />;
}

export function UiDialogContent(props: DialogContentProps) {
  return <DialogContent dividers {...props} />;
}

export function UiDialogActions(props: DialogActionsProps) {
  return <DialogActions sx={{ px: 3, py: 2, ...props.sx }} {...props} />;
}
