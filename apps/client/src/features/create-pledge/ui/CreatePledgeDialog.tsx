import { Consumer } from '@entities/consumer';
import {
  UiDialog,
  UiDialogContent,
  UiDialogTitle,
  UiStack,
  UiTypography,
} from '@shared/ui';
import { CreatePledgeForm } from './CreatePledgeForm';

interface CreatePledgeDialogProps {
  open: boolean;
  consumer?: Consumer;
  onClose: () => void;
}

export function CreatePledgeDialog({ open, consumer, onClose }: CreatePledgeDialogProps) {
  return (
    <UiDialog open={open} onClose={onClose} maxWidth="md">
      <UiDialogTitle>Создать залог</UiDialogTitle>
      <UiDialogContent>
        <UiStack spacing={2} sx={{ pt: 1 }}>
          {consumer && (
            <UiStack spacing={0.25}>
              <UiTypography variant="subtitle2">{consumer.full_name}</UiTypography>
              <UiTypography variant="caption" color="text.secondary">
                {consumer.phone}
              </UiTypography>
            </UiStack>
          )}
          <CreatePledgeForm clientId={consumer?.id} onCreated={onClose} />
        </UiStack>
      </UiDialogContent>
    </UiDialog>
  );
}
