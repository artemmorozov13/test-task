import { Alert, Collapse } from '@mui/material';
import { ApiError } from '@shared/api/http';

interface MutationAlertProps {
  error: unknown;
  success?: string;
  showSuccess?: boolean;
}

export function MutationAlert({ error, success, showSuccess }: MutationAlertProps) {
  const message = error instanceof ApiError ? error.message : error instanceof Error ? error.message : '';

  return (
    <>
      <Collapse in={Boolean(message)}>
        <Alert severity="error" sx={{ mb: 2 }}>
          {message}
        </Alert>
      </Collapse>
      <Collapse in={Boolean(showSuccess && success)}>
        <Alert severity="success" sx={{ mb: 2 }}>
          {success}
        </Alert>
      </Collapse>
    </>
  );
}
