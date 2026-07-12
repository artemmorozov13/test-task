import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import SaveIcon from '@mui/icons-material/Save';
import {
  Consumer,
  CreateConsumerDto,
  UpdateConsumerDto,
  useCreateConsumer,
  useUpdateConsumer,
} from '@entities/consumer';
import { formatRussianPhoneInput, normalizePhoneDigits } from '@shared/lib';
import {
  MutationAlert,
  UiButton,
  UiDialog,
  UiDialogActions,
  UiDialogContent,
  UiDialogTitle,
  UiStack,
  UiTextField,
} from '@shared/ui';

interface ConsumerDialogProps {
  open: boolean;
  consumer?: Consumer;
  onClose: () => void;
}

const consumerSchema = z.object({
  fullName: z.string().trim().min(2, 'Укажите ФИО'),
  phone: z
    .string()
    .refine((value) => normalizePhoneDigits(value).length === 11, 'Укажите телефон в формате РФ'),
  passportNumber: z.string().trim().optional(),
});

type ConsumerFormValues = z.infer<typeof consumerSchema>;

export function ConsumerDialog({ open, consumer, onClose }: ConsumerDialogProps) {
  const createMutation = useCreateConsumer();
  const updateMutation = useUpdateConsumer();
  const { control, handleSubmit, reset } = useForm<ConsumerFormValues>({
    resolver: zodResolver(consumerSchema),
    defaultValues: {
      fullName: '',
      phone: '',
      passportNumber: '',
    },
  });
  const isEdit = Boolean(consumer);
  const isPending = createMutation.isPending || updateMutation.isPending;
  const error = createMutation.error ?? updateMutation.error;

  useEffect(() => {
    if (!open) {
      return;
    }

    reset({
      fullName: consumer?.full_name ?? '',
      phone: formatRussianPhoneInput(consumer?.phone ?? ''),
      passportNumber: consumer?.passport_number ?? '',
    });
    createMutation.reset();
    updateMutation.reset();
  }, [consumer, open, reset]);

  const onSubmit = (values: ConsumerFormValues) => {
    const payload: CreateConsumerDto = {
      fullName: values.fullName.trim(),
      phone: normalizePhoneDigits(values.phone),
      passportNumber: values.passportNumber?.trim() || undefined,
    };

    if (consumer) {
      updateMutation.mutate(
        { id: consumer.id, ...payload } satisfies UpdateConsumerDto,
        { onSuccess: onClose },
      );
      return;
    }

    createMutation.mutate(payload, { onSuccess: onClose });
  };

  return (
    <UiDialog open={open} onClose={onClose}>
      <UiDialogTitle>{isEdit ? 'Редактировать клиента' : 'Создать клиента'}</UiDialogTitle>
      <UiDialogContent>
        <UiStack component="form" id="consumer-form" spacing={2} onSubmit={handleSubmit(onSubmit)} sx={{ pt: 1 }}>
          <MutationAlert error={error} />
          <Controller
            name="fullName"
            control={control}
            render={({ field, fieldState }) => (
              <UiTextField
                {...field}
                label="ФИО"
                error={Boolean(fieldState.error)}
                helperText={fieldState.error?.message}
                required
              />
            )}
          />
          <Controller
            name="phone"
            control={control}
            render={({ field, fieldState }) => (
              <UiTextField
                {...field}
                label="Телефон"
                onChange={(event) => field.onChange(formatRussianPhoneInput(event.target.value))}
                error={Boolean(fieldState.error)}
                helperText={fieldState.error?.message}
                inputProps={{ inputMode: 'tel' }}
                required
              />
            )}
          />
          <Controller
            name="passportNumber"
            control={control}
            render={({ field, fieldState }) => (
              <UiTextField
                {...field}
                label="Паспорт"
                error={Boolean(fieldState.error)}
                helperText={fieldState.error?.message}
              />
            )}
          />
        </UiStack>
      </UiDialogContent>
      <UiDialogActions>
        <UiButton onClick={onClose} color="inherit">
          Отмена
        </UiButton>
        <UiButton
          type="submit"
          form="consumer-form"
          variant="contained"
          startIcon={<SaveIcon />}
          disabled={isPending}
        >
          Сохранить
        </UiButton>
      </UiDialogActions>
    </UiDialog>
  );
}
