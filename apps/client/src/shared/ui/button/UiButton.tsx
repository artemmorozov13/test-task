import { Button, type ButtonProps } from '@mui/material';

export function UiButton(props: ButtonProps) {
  return <Button disableElevation {...props} />;
}
