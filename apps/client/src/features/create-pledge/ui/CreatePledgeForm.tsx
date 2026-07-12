import { useMemo } from 'react';
import { Controller, useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import AddIcon from '@mui/icons-material/Add';
import Inventory2Icon from '@mui/icons-material/Inventory2';
import {
  CharacteristicDefinition,
  ItemCategory,
  useItemCategories,
} from '@entities/item-category';
import { CatalogItem, useCatalogItems } from '@entities/catalog-item';
import { CreatePledgeItemDto, useCreatePledge } from '@entities/pledge';
import { useTariffs } from '@entities/tariff';
import { formatMoneyRubles, normalizeMoneyInput } from '@shared/lib';
import {
  MutationAlert,
  UiBox,
  UiButton,
  UiDivider,
  UiFormControl,
  UiInputLabel,
  UiMenuItem,
  UiSelect,
  UiStack,
  UiTextField,
  UiTypography,
} from '@shared/ui';

interface CreatePledgeFormProps {
  clientId?: string;
  onCreated: () => void;
}

type CharacteristicDraft = Record<string, string | number | boolean>;

const characteristicsSchema = z.record(z.string(), z.union([z.string(), z.number(), z.boolean()]));
const dateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Дата должна быть в формате YYYY-MM-DD')
  .or(z.literal(''));
const pledgeItemSchema = z.object({
  categoryId: z.string(),
  catalogItemId: z.string().optional(),
  name: z.string(),
  characteristics: characteristicsSchema,
  appraisedAmount: z.string(),
});
const pledgeFormSchema = z.object({
  tariffId: z.string().min(1, 'Выберите тариф'),
  createdDate: dateSchema,
  categoryId: z.string(),
  catalogItemId: z.string(),
  name: z.string(),
  appraisedAmount: z.string(),
  characteristics: characteristicsSchema,
  items: z.array(pledgeItemSchema).min(1, 'Добавьте хотя бы один товар'),
});

type PledgeFormValues = z.infer<typeof pledgeFormSchema>;

export function CreatePledgeForm({ clientId, onCreated }: CreatePledgeFormProps) {
  const { data: tariffsData } = useTariffs();
  const { data: categoriesData } = useItemCategories();
  const { data: catalogItemsData } = useCatalogItems();
  const mutation = useCreatePledge();
  const {
    control,
    handleSubmit,
    reset,
    setError,
    setValue,
    watch,
    clearErrors,
    formState: { errors },
  } = useForm<PledgeFormValues>({
    resolver: zodResolver(pledgeFormSchema),
    defaultValues: {
      tariffId: '',
      createdDate: '',
      categoryId: '',
      catalogItemId: '',
      name: '',
      appraisedAmount: '',
      characteristics: {},
      items: [],
    },
  });
  const { fields: items, append, remove } = useFieldArray({
    control,
    name: 'items',
  });

  const categoryId = watch('categoryId');
  const catalogItemId = watch('catalogItemId');
  const characteristics = watch('characteristics');
  const category = categoriesData?.categories.find((item) => item.id === categoryId);

  const leafCategories = useMemo(
    () => (categoriesData?.categories ?? []).filter((item) => item.characteristics.length > 0),
    [categoriesData],
  );
  const availableCatalogItems = useMemo(
    () =>
      (catalogItemsData?.items ?? []).filter(
        (item) => categoryId && getCatalogItemCategoryId(item) === categoryId,
      ),
    [catalogItemsData, categoryId],
  );

  const handleCategoryChange = (nextCategoryId: string) => {
    setValue('categoryId', nextCategoryId, { shouldDirty: true, shouldValidate: true });
    setValue('catalogItemId', '');
    setValue('name', '');
    setValue('characteristics', {});
    clearErrors(['categoryId', 'name', 'appraisedAmount', 'characteristics']);
  };

  const handleCatalogItemChange = (nextCatalogItemId: string) => {
    setValue('catalogItemId', nextCatalogItemId);
    const catalogItem = availableCatalogItems.find((item) => item.id === nextCatalogItemId);
    if (!catalogItem) {
      return;
    }

    setValue('name', catalogItem.name, { shouldDirty: true, shouldValidate: true });
    setValue('characteristics', parseCatalogCharacteristics(catalogItem.characteristics_json), {
      shouldDirty: true,
      shouldValidate: true,
    });
  };

  const handleAddItem = () => {
    const values = watch();
    const parsed = createDraftSchema(category).safeParse({
      categoryId: values.categoryId,
      name: values.name,
      appraisedAmount: formatMoneyRubles(values.appraisedAmount) || values.appraisedAmount.trim(),
      characteristics: values.characteristics,
    });

    clearErrors(['categoryId', 'name', 'appraisedAmount', 'characteristics', 'items']);

    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const path = issue.path.join('.');
        setError(path as keyof PledgeFormValues, { message: issue.message });
      }
      return;
    }

    append({
      categoryId: parsed.data.categoryId,
      catalogItemId: values.catalogItemId || undefined,
      name: parsed.data.name,
      characteristics: values.characteristics,
      appraisedAmount: parsed.data.appraisedAmount,
    });
    setValue('categoryId', '');
    setValue('catalogItemId', '');
    setValue('name', '');
    setValue('appraisedAmount', '');
    setValue('characteristics', {});
  };

  const onSubmit = (values: PledgeFormValues) => {
    if (!clientId) {
      return;
    }

    mutation.mutate(
      {
        clientId,
        tariffId: values.tariffId,
        createdDate: values.createdDate || undefined,
        items: values.items,
      },
      {
        onSuccess: () => {
          reset();
          onCreated();
        },
      },
    );
  };

  return (
    <UiStack component="form" spacing={2.25} onSubmit={handleSubmit(onSubmit)}>
      <MutationAlert
        error={mutation.error}
        success="Залог создан"
        showSuccess={mutation.isSuccess}
      />
      <UiStack direction={{ xs: 'column', md: 'row' }} spacing={2}>
        <Controller
          name="tariffId"
          control={control}
          render={({ field, fieldState }) => (
            <UiFormControl fullWidth size="small" error={Boolean(fieldState.error)}>
              <UiInputLabel>Тариф</UiInputLabel>
              <UiSelect {...field} label="Тариф" required>
                {(tariffsData?.tariffs ?? []).map((tariff) => (
                  <UiMenuItem key={tariff.id} value={tariff.id}>
                    {tariff.name}
                  </UiMenuItem>
                ))}
              </UiSelect>
              {fieldState.error && (
                <UiTypography variant="caption" color="error">
                  {fieldState.error.message}
                </UiTypography>
              )}
            </UiFormControl>
          )}
        />
        <Controller
          name="createdDate"
          control={control}
          render={({ field, fieldState }) => (
            <UiTextField
              {...field}
              label="Дата создания"
              type="date"
              InputLabelProps={{ shrink: true }}
              error={Boolean(fieldState.error)}
              helperText={fieldState.error?.message}
              size="small"
              fullWidth
            />
          )}
        />
      </UiStack>

      <UiDivider />

      <UiTypography variant="subtitle2">Товар</UiTypography>
      <UiStack direction={{ xs: 'column', md: 'row' }} spacing={2}>
        <Controller
          name="categoryId"
          control={control}
          render={({ field, fieldState }) => (
            <UiFormControl fullWidth size="small" error={Boolean(fieldState.error)}>
              <UiInputLabel>Категория</UiInputLabel>
              <UiSelect
                value={field.value}
                label="Категория"
                onChange={(event) => handleCategoryChange(String(event.target.value))}
              >
                {leafCategories.map((item) => (
                  <UiMenuItem key={item.id} value={item.id}>
                    {item.name}
                  </UiMenuItem>
                ))}
              </UiSelect>
              {fieldState.error && (
                <UiTypography variant="caption" color="error">
                  {fieldState.error.message}
                </UiTypography>
              )}
            </UiFormControl>
          )}
        />
        <Controller
          name="catalogItemId"
          control={control}
          render={({ field }) => (
            <UiFormControl fullWidth size="small">
              <UiInputLabel>Товар каталога</UiInputLabel>
              <UiSelect
                value={field.value}
                label="Товар каталога"
                onChange={(event) => handleCatalogItemChange(String(event.target.value))}
                disabled={!categoryId}
              >
                <UiMenuItem value="">Без привязки</UiMenuItem>
                {availableCatalogItems.map((item) => (
                  <UiMenuItem key={item.id} value={item.id}>
                    {item.name}
                  </UiMenuItem>
                ))}
              </UiSelect>
            </UiFormControl>
          )}
        />
      </UiStack>

      <UiStack direction={{ xs: 'column', md: 'row' }} spacing={2}>
        <Controller
          name="name"
          control={control}
          render={({ field, fieldState }) => (
            <UiTextField
              {...field}
              label="Название"
              error={Boolean(fieldState.error)}
              helperText={fieldState.error?.message}
              size="small"
              fullWidth
            />
          )}
        />
        <Controller
          name="appraisedAmount"
          control={control}
          render={({ field, fieldState }) => (
            <UiTextField
              {...field}
              label="Оценка"
              onChange={(event) => field.onChange(normalizeMoneyInput(event.target.value))}
              onBlur={() => field.onChange(formatMoneyRubles(field.value))}
              error={Boolean(fieldState.error)}
              helperText={fieldState.error?.message}
              inputProps={{ inputMode: 'decimal' }}
              size="small"
              fullWidth
            />
          )}
        />
      </UiStack>

      {category && (
        <UiBox
          sx={{
            display: 'grid',
            gap: 2,
            gridTemplateColumns: { xs: '1fr', md: 'repeat(3, minmax(0, 1fr))' },
          }}
        >
          {category.characteristics.map((field) => (
            <CharacteristicInput
              key={field.code}
              control={control}
              field={field}
              value={characteristics[field.code]}
            />
          ))}
        </UiBox>
      )}

      <UiButton type="button" variant="outlined" startIcon={<AddIcon />} onClick={handleAddItem}>
        Добавить товар
      </UiButton>

      {errors.items?.message && (
        <UiTypography variant="caption" color="error">
          {errors.items.message}
        </UiTypography>
      )}

      <UiStack spacing={1}>
        {items.map((item, index) => (
          <UiBox
            key={item.id}
            sx={{
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 1,
              px: 1.5,
              py: 1,
              display: 'flex',
              justifyContent: 'space-between',
              gap: 2,
            }}
          >
            <UiTypography variant="body2">{item.name}</UiTypography>
            <UiStack direction="row" spacing={1} alignItems="center">
              <UiTypography variant="body2" fontWeight={700}>
                {item.appraisedAmount}
              </UiTypography>
              <UiButton size="small" color="inherit" onClick={() => remove(index)}>
                Удалить
              </UiButton>
            </UiStack>
          </UiBox>
        ))}
      </UiStack>

      <UiButton
        type="submit"
        variant="contained"
        startIcon={<Inventory2Icon />}
        disabled={!clientId || mutation.isPending}
      >
        Создать залог
      </UiButton>
    </UiStack>
  );
}

interface CharacteristicInputProps {
  control: ReturnType<typeof useForm<PledgeFormValues>>['control'];
  field: CharacteristicDefinition;
  value: unknown;
}

function CharacteristicInput({ control, field, value }: CharacteristicInputProps) {
  const name = `characteristics.${field.code}` as const;

  if (field.type === 'enum' || field.type === 'boolean') {
    const options = field.type === 'boolean' ? ['true', 'false'] : field.enum_values;

    return (
      <Controller
        name={name}
        control={control}
        render={({ field: controllerField, fieldState }) => (
          <UiFormControl size="small" fullWidth error={Boolean(fieldState.error)}>
            <UiInputLabel>{field.name}</UiInputLabel>
            <UiSelect
              value={value === undefined ? '' : String(value)}
              label={field.name}
              onChange={(event) =>
                controllerField.onChange(
                  field.type === 'boolean'
                    ? String(event.target.value) === 'true'
                    : String(event.target.value),
                )
              }
              required={field.required}
            >
              {options.map((option) => (
                <UiMenuItem key={option} value={option}>
                  {field.type === 'boolean' ? (option === 'true' ? 'Да' : 'Нет') : option}
                </UiMenuItem>
              ))}
            </UiSelect>
            {fieldState.error && (
              <UiTypography variant="caption" color="error">
                {fieldState.error.message}
              </UiTypography>
            )}
          </UiFormControl>
        )}
      />
    );
  }

  return (
    <Controller
      name={name}
      control={control}
      render={({ field: controllerField, fieldState }) => (
        <UiTextField
          label={field.name}
          value={value ?? ''}
          onChange={(event) =>
            controllerField.onChange(
              field.type === 'number' && event.target.value !== ''
                ? Number(event.target.value)
                : event.target.value,
            )
          }
          type={field.type === 'number' ? 'number' : 'text'}
          error={Boolean(fieldState.error)}
          helperText={fieldState.error?.message}
          required={field.required}
          size="small"
          fullWidth
        />
      )}
    />
  );
}

function createDraftSchema(category?: ItemCategory) {
  return z
    .object({
      categoryId: z.string().min(1, 'Выберите категорию'),
      name: z.string().trim().min(1, 'Укажите название'),
      appraisedAmount: z
        .string()
        .trim()
        .regex(/^\d+(\.\d{1,2})?$/, 'Укажите стоимость в рублях')
        .refine((value) => Number(value) > 0, 'Стоимость должна быть больше нуля'),
      characteristics: characteristicsSchema,
    })
    .superRefine((value, context) => {
      if (!category) {
        return;
      }

      for (const field of category.characteristics) {
        const currentValue = value.characteristics[field.code];
        const path = ['characteristics', field.code];

        if (field.required && (currentValue === undefined || currentValue === null || currentValue === '')) {
          context.addIssue({ code: z.ZodIssueCode.custom, message: 'Заполните поле', path });
          continue;
        }

        if (currentValue === undefined || currentValue === null || currentValue === '') {
          continue;
        }

        if (field.type === 'number' && typeof currentValue !== 'number') {
          context.addIssue({ code: z.ZodIssueCode.custom, message: 'Укажите число', path });
        }

        if (field.type === 'string' && typeof currentValue !== 'string') {
          context.addIssue({ code: z.ZodIssueCode.custom, message: 'Укажите текст', path });
        }

        if (field.type === 'boolean' && typeof currentValue !== 'boolean') {
          context.addIssue({ code: z.ZodIssueCode.custom, message: 'Выберите значение', path });
        }

        if (
          field.type === 'enum' &&
          (typeof currentValue !== 'string' || !field.enum_values.includes(currentValue))
        ) {
          context.addIssue({ code: z.ZodIssueCode.custom, message: 'Выберите значение из списка', path });
        }
      }
    });
}

function getCatalogItemCategoryId(item: CatalogItem): string {
  return item.subcategory_id ?? item.category_id;
}

function parseCatalogCharacteristics(value: string): CharacteristicDraft {
  try {
    const parsed = JSON.parse(value);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {};
    }

    return parsed as CharacteristicDraft;
  } catch {
    return {};
  }
}
