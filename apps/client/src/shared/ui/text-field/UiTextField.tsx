import { TextField, type TextFieldProps } from '@mui/material';

export function UiTextField(props: TextFieldProps) {
  return <TextField size="small" fullWidth {...props} />;
}
