import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import CalculateIcon from '@mui/icons-material/Calculate';
import PaymentsIcon from '@mui/icons-material/Payments';
import { Pledge } from '@entities/pledge';
import { usePreviewRedemption, useRedeemPledge } from '@entities/redemption';
import { MutationAlert, UiButton, UiDivider, UiStack, UiTextField, UiTypography } from '@shared/ui';

interface RedeemPledgePanelProps {
  clientId?: string;
  pledge?: Pledge;
  onRedeemed?: () => void;
}

const redemptionFormSchema = z.object({
  redemptionDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Дата должна быть в формате YYYY-MM-DD')
    .or(z.literal('')),
});

type RedemptionFormValues = z.infer<typeof redemptionFormSchema>;

export function RedeemPledgePanel({ clientId, pledge, onRedeemed }: RedeemPledgePanelProps) {
  const [previewKey, setPreviewKey] = useState<string>();
  const previewMutation = usePreviewRedemption();
  const redeemMutation = useRedeemPledge(clientId);
  const { control, handleSubmit, reset, watch } = useForm<RedemptionFormValues>({
    resolver: zodResolver(redemptionFormSchema),
    defaultValues: {
      redemptionDate: '',
    },
  });

  const redemptionDate = watch('redemptionDate');
  const selectedRedemptionDate = redemptionDate || undefined;
  const currentPreviewKey = pledge ? `${pledge.id}:${selectedRedemptionDate ?? 'today'}` : undefined;
  const preview = previewKey === currentPreviewKey ? previewMutation.data : undefined;

  useEffect(() => {
    setPreviewKey(undefined);
    reset({ redemptionDate: '' });
    previewMutation.reset();
    redeemMutation.reset();
  }, [pledge?.id, reset]);

  const handlePreview = (values: RedemptionFormValues) => {
    if (pledge) {
      const requestPreviewKey = `${pledge.id}:${values.redemptionDate || 'today'}`;
      previewMutation.mutate(
        { pledgeId: pledge.id, redemptionDate: values.redemptionDate || undefined },
        {
          onSuccess: () => setPreviewKey(requestPreviewKey),
        },
      );
    }
  };

  const handleRedeem = (values: RedemptionFormValues) => {
    if (pledge) {
      redeemMutation.mutate(
        { pledgeId: pledge.id, redemptionDate: values.redemptionDate || undefined },
        { onSuccess: onRedeemed },
      );
    }
  };

  const resetPreviewState = () => {
    setPreviewKey(undefined);
    previewMutation.reset();
    redeemMutation.reset();
  };

  return (
    <UiStack spacing={2}>
      <MutationAlert
        error={previewMutation.error ?? redeemMutation.error}
        success="Залог погашен"
        showSuccess={redeemMutation.isSuccess}
      />
      <Controller
        name="redemptionDate"
        control={control}
        render={({ field, fieldState }) => (
          <UiTextField
            {...field}
            label="Дата выкупа"
            type="date"
            onChange={(event) => {
              field.onChange(event);
              resetPreviewState();
            }}
            InputLabelProps={{ shrink: true }}
            error={Boolean(fieldState.error)}
            helperText={fieldState.error?.message}
            size="small"
            disabled={!pledge}
          />
        )}
      />
      <UiStack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
        <UiButton
          variant="outlined"
          startIcon={<CalculateIcon />}
          onClick={handleSubmit(handlePreview)}
          disabled={!pledge || previewMutation.isPending}
        >
          Рассчитать
        </UiButton>
        <UiButton
          variant="contained"
          color="success"
          startIcon={<PaymentsIcon />}
          onClick={handleSubmit(handleRedeem)}
          disabled={!pledge || redeemMutation.isPending}
        >
          Выкупить
        </UiButton>
      </UiStack>
      {preview && (
        <>
          <UiDivider />
          <UiStack spacing={0.75}>
            <CalculationRow label="Тело займа" value={preview.principal_amount} />
            <CalculationRow label="Базовые проценты" value={preview.base_interest_amount} />
            <CalculationRow label="Дней просрочки" value={String(preview.overdue_days)} />
            <CalculationRow label="Проценты просрочки" value={preview.overdue_interest_amount} />
            <CalculationRow label="Всего процентов" value={preview.total_interest_amount} />
            <CalculationRow label="Итого" value={preview.total_amount} strong />
          </UiStack>
        </>
      )}
    </UiStack>
  );
}

function CalculationRow({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <UiStack direction="row" justifyContent="space-between" spacing={2}>
      <UiTypography variant="body2" color="text.secondary">
        {label}
      </UiTypography>
      <UiTypography variant="body2" fontWeight={strong ? 800 : 600}>
        {value}
      </UiTypography>
    </UiStack>
  );
}
