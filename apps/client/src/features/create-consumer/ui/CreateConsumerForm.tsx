import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import PersonAddAltIcon from '@mui/icons-material/PersonAddAlt';
import { Consumer, useCreateConsumer } from '@entities/consumer';
import { formatRussianPhoneInput, normalizePhoneDigits } from '@shared/lib';
import { MutationAlert, UiButton, UiStack, UiTextField } from '@shared/ui';

interface CreateConsumerFormProps {
  onCreated: (consumer: Consumer) => void;
}

const createConsumerSchema = z.object({
  fullName: z.string().trim().min(2, 'Укажите ФИО'),
  phone: z
    .string()
    .refine((value) => normalizePhoneDigits(value).length === 11, 'Укажите телефон в формате РФ'),
  passportNumber: z.string().trim().optional(),
});

type CreateConsumerFormValues = z.infer<typeof createConsumerSchema>;

export function CreateConsumerForm({ onCreated }: CreateConsumerFormProps) {
  const mutation = useCreateConsumer();
  const { control, handleSubmit, reset } = useForm<CreateConsumerFormValues>({
    resolver: zodResolver(createConsumerSchema),
    defaultValues: {
      fullName: '',
      phone: '',
      passportNumber: '',
    },
  });

  const onSubmit = (values: CreateConsumerFormValues) => {
    mutation.mutate(
      {
        fullName: values.fullName.trim(),
        phone: normalizePhoneDigits(values.phone),
        passportNumber: values.passportNumber?.trim() || undefined,
      },
      {
        onSuccess: ({ consumer }) => {
          reset();
          onCreated(consumer);
        },
      },
    );
  };

  return (
    <UiStack component="form" spacing={2} onSubmit={handleSubmit(onSubmit)}>
      <MutationAlert error={mutation.error} />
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
            size="small"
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
            size="small"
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
            size="small"
          />
        )}
      />
      <UiButton
        type="submit"
        variant="contained"
        startIcon={<PersonAddAltIcon />}
        disabled={mutation.isPending}
      >
        Создать клиента
      </UiButton>
    </UiStack>
  );
}
