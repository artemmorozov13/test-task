import { Paper, type PaperProps } from '@mui/material';

export function UiPaper(props: PaperProps) {
  return <Paper variant="outlined" {...props} />;
}
