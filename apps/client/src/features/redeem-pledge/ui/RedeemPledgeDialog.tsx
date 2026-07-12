import { Pledge } from '@entities/pledge';
import {
  UiDialog,
  UiDialogContent,
  UiDialogTitle,
  UiStack,
  UiTypography,
} from '@shared/ui';
import { RedeemPledgePanel } from './RedeemPledgePanel';

interface RedeemPledgeDialogProps {
  open: boolean;
  pledge?: Pledge;
  onClose: () => void;
}

export function RedeemPledgeDialog({ open, pledge, onClose }: RedeemPledgeDialogProps) {
  return (
    <UiDialog open={open} onClose={onClose}>
      <UiDialogTitle>Погасить залог</UiDialogTitle>
      <UiDialogContent>
        <UiStack spacing={2} sx={{ pt: 1 }}>
          {pledge && (
            <UiStack spacing={0.25}>
              <UiTypography variant="subtitle2">{pledge.consumer_full_name}</UiTypography>
              <UiTypography variant="caption" color="text.secondary">
                {pledge.created_date} · {pledge.principal_amount}
              </UiTypography>
            </UiStack>
          )}
          <RedeemPledgePanel
            clientId={pledge?.client_id}
            pledge={pledge}
            onRedeemed={onClose}
          />
        </UiStack>
      </UiDialogContent>
    </UiDialog>
  );
}
