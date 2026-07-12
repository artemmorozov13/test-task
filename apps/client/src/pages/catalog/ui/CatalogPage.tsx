import { useEffect, useMemo, useState } from 'react';
import { Controller, useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import AddIcon from '@mui/icons-material/Add';
import CategoryIcon from '@mui/icons-material/Category';
import DeleteIcon from '@mui/icons-material/Delete';
import Inventory2Icon from '@mui/icons-material/Inventory2';
import SearchIcon from '@mui/icons-material/Search';
import {
  CatalogSection,
  useCatalogSections,
  useCreateCatalogSection,
} from '@entities/catalog-section';
import { CatalogItem, useCatalogItems, useCreateCatalogItem } from '@entities/catalog-item';
import {
  CharacteristicDefinition,
  CharacteristicType,
  ItemCategory,
  useCreateItemCategory,
  useItemCategories,
} from '@entities/item-category';
import {
  MutationAlert,
  UiBox,
  UiButton,
  UiChip,
  UiDialog,
  UiDialogActions,
  UiDialogContent,
  UiDialogTitle,
  UiFormControl,
  UiIconButton,
  UiInputAdornment,
  UiInputLabel,
  UiLinearProgress,
  UiMenuItem,
  UiPaper,
  UiSelect,
  UiStack,
  UiTable,
  UiTableBody,
  UiTableCell,
  UiTableContainer,
  UiTableHead,
  UiTableRow,
  UiTextField,
  UiTooltip,
  UiTypography,
} from '@shared/ui';

const characteristicTypes: Array<{ value: CharacteristicType; label: string }> = [
  { value: 'string', label: 'Строка' },
  { value: 'number', label: 'Число' },
  { value: 'boolean', label: 'Да/Нет' },
  { value: 'enum', label: 'Список' },
];
const characteristicTypeValues = ['string', 'number', 'boolean', 'enum'] as const;
const catalogCharacteristicsSchema = z.record(z.string(), z.union([z.string(), z.number(), z.boolean()]));
const sectionFormSchema = z.object({
  name: z.string().trim().min(1, 'Укажите название'),
  code: z.string().trim().min(1, 'Укажите код'),
});
const categoryFormSchema = z
  .object({
    sectionId: z.string().min(1, 'Выберите раздел'),
    parentId: z.string(),
    name: z.string().trim().min(1, 'Укажите название'),
    code: z.string().trim().min(1, 'Укажите код'),
    characteristics: z.array(
      z.object({
        code: z.string().trim().min(1, 'Укажите код'),
        name: z.string().trim().min(1, 'Укажите название'),
        type: z.enum(characteristicTypeValues),
        required: z.boolean(),
        enumValuesText: z.string(),
      }),
    ),
  })
  .superRefine((value, context) => {
    value.characteristics.forEach((field, index) => {
      if (field.type === 'enum' && parseEnumValues(field.enumValuesText).length === 0) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Укажите значения списка',
          path: ['characteristics', index, 'enumValuesText'],
        });
      }
    });
  });
const catalogItemFormSchema = z.object({
  categoryId: z.string().min(1, 'Выберите категорию'),
  name: z.string().trim().min(1, 'Укажите название'),
  characteristics: catalogCharacteristicsSchema,
});

type SectionFormValues = z.infer<typeof sectionFormSchema>;
type CategoryFormValues = z.infer<typeof categoryFormSchema>;
type CatalogItemFormValues = z.infer<typeof catalogItemFormSchema>;

export function CatalogPage() {
  const [query, setQuery] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState('');
  const [sectionDialogOpen, setSectionDialogOpen] = useState(false);
  const [categoryDialogOpen, setCategoryDialogOpen] = useState(false);
  const [itemDialogOpen, setItemDialogOpen] = useState(false);

  const sectionsQuery = useCatalogSections();
  const categoriesQuery = useItemCategories();
  const itemsQuery = useCatalogItems(selectedCategoryId || undefined);

  const sections = sectionsQuery.data?.sections ?? [];
  const categories = categoriesQuery.data?.categories ?? [];
  const items = itemsQuery.data?.items ?? [];
  const isFetching = sectionsQuery.isFetching || categoriesQuery.isFetching || itemsQuery.isFetching;

  const filteredCategories = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) {
      return categories;
    }

    return categories.filter((category) =>
      [
        category.name,
        category.code,
        category.section_name,
        parentCategoryName(category, categories),
        characteristicsLabel(category.characteristics),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(normalizedQuery),
    );
  }, [categories, query]);

  const filteredItems = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) {
      return items;
    }

    return items.filter((item) =>
      [
        item.name,
        item.section_name,
        item.category_name,
        item.subcategory_name,
        safeCharacteristicsLabel(item.characteristics_json),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(normalizedQuery),
    );
  }, [items, query]);

  return (
    <UiStack spacing={2.5}>
      <UiStack
        direction={{ xs: 'column', md: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'stretch', md: 'center' }}
        spacing={2}
      >
        <UiBox>
          <UiTypography variant="h4">Каталог</UiTypography>
          <UiTypography variant="body2" color="text.secondary">
            Управление категориями, подкатегориями и товарами
          </UiTypography>
        </UiBox>
        <UiStack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
          <UiButton variant="outlined" startIcon={<AddIcon />} onClick={() => setSectionDialogOpen(true)}>
            Раздел
          </UiButton>
          <UiButton variant="outlined" startIcon={<CategoryIcon />} onClick={() => setCategoryDialogOpen(true)}>
            Категория
          </UiButton>
          <UiButton variant="contained" startIcon={<Inventory2Icon />} onClick={() => setItemDialogOpen(true)}>
            Товар
          </UiButton>
        </UiStack>
      </UiStack>

      <UiPaper sx={{ p: 2 }}>
        <UiStack spacing={2}>
          <UiStack
            direction={{ xs: 'column', md: 'row' }}
            justifyContent="space-between"
            alignItems={{ xs: 'stretch', md: 'center' }}
            spacing={2}
          >
            <UiTextField
              label="Поиск по каталогу"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              sx={{ maxWidth: { md: 420 } }}
              InputProps={{
                startAdornment: (
                  <UiInputAdornment position="start">
                    <SearchIcon color="action" />
                  </UiInputAdornment>
                ),
              }}
            />
            <UiChip
              label={`Разделов: ${sections.length} · Категорий: ${categories.length} · Товаров: ${items.length}`}
              color="primary"
              variant="outlined"
              sx={{ fontWeight: 700 }}
            />
          </UiStack>

          {isFetching && <UiLinearProgress />}

          <UiBox
            sx={{
              display: 'grid',
              gap: 2,
              gridTemplateColumns: { xs: '1fr', xl: '0.9fr 1.2fr' },
              alignItems: 'start',
            }}
          >
            <CatalogCategoriesTable
              categories={filteredCategories}
              sections={sections}
              selectedCategoryId={selectedCategoryId}
              onSelectCategory={setSelectedCategoryId}
            />
            <CatalogItemsTable
              items={filteredItems}
              categories={categories}
              selectedCategoryId={selectedCategoryId}
              onSelectCategory={setSelectedCategoryId}
            />
          </UiBox>
        </UiStack>
      </UiPaper>

      <CreateSectionDialog
        open={sectionDialogOpen}
        onClose={() => setSectionDialogOpen(false)}
      />
      <CreateCategoryDialog
        open={categoryDialogOpen}
        sections={sections}
        categories={categories}
        onClose={() => setCategoryDialogOpen(false)}
      />
      <CreateCatalogItemDialog
        open={itemDialogOpen}
        categories={categories}
        initialCategoryId={selectedCategoryId}
        onClose={() => setItemDialogOpen(false)}
      />
    </UiStack>
  );
}

function CatalogCategoriesTable({
  categories,
  sections,
  selectedCategoryId,
  onSelectCategory,
}: {
  categories: ItemCategory[];
  sections: CatalogSection[];
  selectedCategoryId: string;
  onSelectCategory: (categoryId: string) => void;
}) {
  return (
    <UiStack spacing={1.5}>
      <UiStack direction="row" justifyContent="space-between" alignItems="center" spacing={2}>
        <UiTypography variant="h6">Категории</UiTypography>
        <UiChip size="small" label={`Разделов: ${sections.length}`} />
      </UiStack>
      <UiTableContainer>
        <UiTable size="small">
          <UiTableHead>
            <UiTableRow>
              <UiTableCell>Название</UiTableCell>
              <UiTableCell>Раздел</UiTableCell>
              <UiTableCell>Родитель</UiTableCell>
              <UiTableCell>Характеристики</UiTableCell>
            </UiTableRow>
          </UiTableHead>
          <UiTableBody>
            {categories.map((category) => (
              <UiTableRow
                key={category.id}
                hover
                selected={category.id === selectedCategoryId}
                onClick={() => onSelectCategory(category.id === selectedCategoryId ? '' : category.id)}
                sx={{ cursor: 'pointer' }}
              >
                <UiTableCell>
                  <UiTypography variant="body2" fontWeight={700}>
                    {category.name}
                  </UiTypography>
                  <UiTypography variant="caption" color="text.secondary">
                    {category.code}
                  </UiTypography>
                </UiTableCell>
                <UiTableCell>{category.section_name}</UiTableCell>
                <UiTableCell>{parentCategoryName(category, categories) || '—'}</UiTableCell>
                <UiTableCell>{characteristicsLabel(category.characteristics)}</UiTableCell>
              </UiTableRow>
            ))}
            {!categories.length && (
              <UiTableRow>
                <UiTableCell colSpan={4}>
                  <UiBox sx={{ py: 5, textAlign: 'center' }}>
                    <UiTypography color="text.secondary">Категории не найдены</UiTypography>
                  </UiBox>
                </UiTableCell>
              </UiTableRow>
            )}
          </UiTableBody>
        </UiTable>
      </UiTableContainer>
    </UiStack>
  );
}

function CatalogItemsTable({
  items,
  categories,
  selectedCategoryId,
  onSelectCategory,
}: {
  items: CatalogItem[];
  categories: ItemCategory[];
  selectedCategoryId: string;
  onSelectCategory: (categoryId: string) => void;
}) {
  return (
    <UiStack spacing={1.5}>
      <UiStack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'stretch', sm: 'center' }}
        spacing={2}
      >
        <UiTypography variant="h6">Товары</UiTypography>
        <UiFormControl size="small" sx={{ minWidth: { sm: 260 } }}>
          <UiInputLabel>Фильтр по категории</UiInputLabel>
          <UiSelect
            value={selectedCategoryId}
            label="Фильтр по категории"
            onChange={(event) => onSelectCategory(String(event.target.value))}
          >
            <UiMenuItem value="">Все категории</UiMenuItem>
            {categories.map((category) => (
              <UiMenuItem key={category.id} value={category.id}>
                {categoryPath(category, categories)}
              </UiMenuItem>
            ))}
          </UiSelect>
        </UiFormControl>
      </UiStack>
      <UiTableContainer>
        <UiTable size="small">
          <UiTableHead>
            <UiTableRow>
              <UiTableCell>Товар</UiTableCell>
              <UiTableCell>Раздел</UiTableCell>
              <UiTableCell>Категория</UiTableCell>
              <UiTableCell>Характеристики</UiTableCell>
              <UiTableCell>Создан</UiTableCell>
            </UiTableRow>
          </UiTableHead>
          <UiTableBody>
            {items.map((item) => (
              <UiTableRow key={item.id} hover>
                <UiTableCell>
                  <UiTypography variant="body2" fontWeight={700}>
                    {item.name}
                  </UiTypography>
                </UiTableCell>
                <UiTableCell>{item.section_name}</UiTableCell>
                <UiTableCell>{item.subcategory_name ?? item.category_name}</UiTableCell>
                <UiTableCell>{safeCharacteristicsLabel(item.characteristics_json)}</UiTableCell>
                <UiTableCell>{formatDate(item.created_at)}</UiTableCell>
              </UiTableRow>
            ))}
            {!items.length && (
              <UiTableRow>
                <UiTableCell colSpan={5}>
                  <UiBox sx={{ py: 5, textAlign: 'center' }}>
                    <UiTypography color="text.secondary">Товары не найдены</UiTypography>
                  </UiBox>
                </UiTableCell>
              </UiTableRow>
            )}
          </UiTableBody>
        </UiTable>
      </UiTableContainer>
    </UiStack>
  );
}

function CreateSectionDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const mutation = useCreateCatalogSection();
  const { control, handleSubmit, reset } = useForm<SectionFormValues>({
    resolver: zodResolver(sectionFormSchema),
    defaultValues: {
      name: '',
      code: '',
    },
  });

  useEffect(() => {
    if (open) {
      reset({ name: '', code: '' });
      mutation.reset();
    }
  }, [open, reset]);

  const onSubmit = (values: SectionFormValues) => {
    mutation.mutate(
      { name: values.name.trim(), code: values.code.trim() },
      {
        onSuccess: () => {
          reset();
          onClose();
        },
      },
    );
  };

  return (
    <UiDialog open={open} onClose={onClose}>
      <UiDialogTitle>Новый раздел</UiDialogTitle>
      <UiDialogContent>
        <UiStack component="form" id="create-section-form" spacing={2} onSubmit={handleSubmit(onSubmit)}>
          <MutationAlert error={mutation.error} success="Раздел создан" showSuccess={mutation.isSuccess} />
          <Controller
            name="name"
            control={control}
            render={({ field, fieldState }) => (
              <UiTextField
                {...field}
                label="Название"
                error={Boolean(fieldState.error)}
                helperText={fieldState.error?.message}
                required
              />
            )}
          />
          <Controller
            name="code"
            control={control}
            render={({ field, fieldState }) => (
              <UiTextField
                {...field}
                label="Код"
                error={Boolean(fieldState.error)}
                helperText={fieldState.error?.message}
                required
              />
            )}
          />
        </UiStack>
      </UiDialogContent>
      <UiDialogActions>
        <UiButton onClick={onClose}>Отмена</UiButton>
        <UiButton type="submit" form="create-section-form" variant="contained" disabled={mutation.isPending}>
          Создать
        </UiButton>
      </UiDialogActions>
    </UiDialog>
  );
}

function CreateCategoryDialog({
  open,
  sections,
  categories,
  onClose,
}: {
  open: boolean;
  sections: CatalogSection[];
  categories: ItemCategory[];
  onClose: () => void;
}) {
  const mutation = useCreateItemCategory();
  const {
    control,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { isValid },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categoryFormSchema),
    mode: 'onChange',
    defaultValues: {
      sectionId: '',
      parentId: '',
      name: '',
      code: '',
      characteristics: [],
    },
  });
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'characteristics',
  });
  const sectionId = watch('sectionId');

  const availableParents = useMemo(
    () => categories.filter((category) => !sectionId || category.section_id === sectionId),
    [categories, sectionId],
  );

  useEffect(() => {
    if (open) {
      reset({
        sectionId: '',
        parentId: '',
        name: '',
        code: '',
        characteristics: [],
      });
      mutation.reset();
    }
  }, [open, reset]);

  const onSubmit = (values: CategoryFormValues) => {
    mutation.mutate(
      {
        sectionId: values.sectionId,
        parentId: values.parentId || undefined,
        name: values.name.trim(),
        code: values.code.trim(),
        characteristics: values.characteristics.map((field) => ({
          code: field.code.trim(),
          name: field.name.trim(),
          type: field.type,
          required: field.required,
          enumValues: field.type === 'enum' ? parseEnumValues(field.enumValuesText) : undefined,
        })),
      },
      {
        onSuccess: () => {
          reset();
          onClose();
        },
      },
    );
  };

  return (
    <UiDialog open={open} onClose={onClose} maxWidth="md">
      <UiDialogTitle>Новая категория</UiDialogTitle>
      <UiDialogContent>
        <UiStack component="form" id="create-category-form" spacing={2} onSubmit={handleSubmit(onSubmit)}>
          <MutationAlert error={mutation.error} success="Категория создана" showSuccess={mutation.isSuccess} />
          <UiBox sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' } }}>
            <Controller
              name="sectionId"
              control={control}
              render={({ field, fieldState }) => (
                <UiFormControl fullWidth error={Boolean(fieldState.error)}>
                  <UiInputLabel>Раздел</UiInputLabel>
                  <UiSelect
                    value={field.value}
                    label="Раздел"
                    onChange={(event) => {
                      field.onChange(String(event.target.value));
                      setValue('parentId', '');
                    }}
                    required
                  >
                    {sections.map((section) => (
                      <UiMenuItem key={section.id} value={section.id}>
                        {section.name}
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
              name="parentId"
              control={control}
              render={({ field }) => (
                <UiFormControl fullWidth>
                  <UiInputLabel>Родительская категория</UiInputLabel>
                  <UiSelect
                    value={field.value}
                    label="Родительская категория"
                    onChange={(event) => field.onChange(String(event.target.value))}
                    disabled={!sectionId}
                  >
                    <UiMenuItem value="">Без родителя</UiMenuItem>
                    {availableParents.map((category) => (
                      <UiMenuItem key={category.id} value={category.id}>
                        {categoryPath(category, categories)}
                      </UiMenuItem>
                    ))}
                  </UiSelect>
                </UiFormControl>
              )}
            />
            <Controller
              name="name"
              control={control}
              render={({ field, fieldState }) => (
                <UiTextField
                  {...field}
                  label="Название"
                  error={Boolean(fieldState.error)}
                  helperText={fieldState.error?.message}
                  required
                />
              )}
            />
            <Controller
              name="code"
              control={control}
              render={({ field, fieldState }) => (
                <UiTextField
                  {...field}
                  label="Код"
                  error={Boolean(fieldState.error)}
                  helperText={fieldState.error?.message}
                  required
                />
              )}
            />
          </UiBox>

          <UiStack direction="row" justifyContent="space-between" alignItems="center" spacing={2}>
            <UiTypography variant="subtitle2">Характеристики</UiTypography>
            <UiButton
              type="button"
              variant="outlined"
              startIcon={<AddIcon />}
              onClick={() =>
                append({ code: '', name: '', type: 'string', required: true, enumValuesText: '' })
              }
            >
              Добавить
            </UiButton>
          </UiStack>

          <UiStack spacing={1.5}>
            {fields.map((field, index) => (
              <UiBox
                key={field.id}
                sx={{
                  display: 'grid',
                  gap: 1.5,
                  gridTemplateColumns: {
                    xs: '1fr',
                    md: '1fr 1fr 150px 130px 1fr 40px',
                  },
                  alignItems: 'center',
                }}
              >
                <Controller
                  name={`characteristics.${index}.code`}
                  control={control}
                  render={({ field, fieldState }) => (
                    <UiTextField
                      {...field}
                      label="Код"
                      error={Boolean(fieldState.error)}
                      helperText={fieldState.error?.message}
                      required
                    />
                  )}
                />
                <Controller
                  name={`characteristics.${index}.name`}
                  control={control}
                  render={({ field, fieldState }) => (
                    <UiTextField
                      {...field}
                      label="Название"
                      error={Boolean(fieldState.error)}
                      helperText={fieldState.error?.message}
                      required
                    />
                  )}
                />
                <Controller
                  name={`characteristics.${index}.type`}
                  control={control}
                  render={({ field }) => (
                    <UiFormControl>
                      <UiInputLabel>Тип</UiInputLabel>
                      <UiSelect {...field} label="Тип">
                        {characteristicTypes.map((type) => (
                          <UiMenuItem key={type.value} value={type.value}>
                            {type.label}
                          </UiMenuItem>
                        ))}
                      </UiSelect>
                    </UiFormControl>
                  )}
                />
                <Controller
                  name={`characteristics.${index}.required`}
                  control={control}
                  render={({ field }) => (
                    <UiFormControl>
                      <UiInputLabel>Обязательное</UiInputLabel>
                      <UiSelect
                        value={String(field.value)}
                        label="Обязательное"
                        onChange={(event) => field.onChange(event.target.value === 'true')}
                      >
                        <UiMenuItem value="true">Да</UiMenuItem>
                        <UiMenuItem value="false">Нет</UiMenuItem>
                      </UiSelect>
                    </UiFormControl>
                  )}
                />
                <Controller
                  name={`characteristics.${index}.enumValuesText`}
                  control={control}
                  render={({ field: enumField, fieldState }) => (
                    <UiTextField
                      {...enumField}
                      label="Значения списка"
                      error={Boolean(fieldState.error)}
                      helperText={fieldState.error?.message}
                      disabled={watch(`characteristics.${index}.type`) !== 'enum'}
                      placeholder="new, used"
                    />
                  )}
                />
                <UiTooltip title="Удалить характеристику">
                  <span>
                    <UiIconButton color="error" onClick={() => remove(index)}>
                      <DeleteIcon />
                    </UiIconButton>
                  </span>
                </UiTooltip>
              </UiBox>
            ))}
            {!fields.length && (
              <UiTypography variant="body2" color="text.secondary">
                Для общей категории характеристики можно не задавать.
              </UiTypography>
            )}
          </UiStack>
        </UiStack>
      </UiDialogContent>
      <UiDialogActions>
        <UiButton onClick={onClose}>Отмена</UiButton>
        <UiButton
          type="submit"
          form="create-category-form"
          variant="contained"
          disabled={!isValid || mutation.isPending}
        >
          Создать
        </UiButton>
      </UiDialogActions>
    </UiDialog>
  );
}

function CreateCatalogItemDialog({
  open,
  categories,
  initialCategoryId,
  onClose,
}: {
  open: boolean;
  categories: ItemCategory[];
  initialCategoryId: string;
  onClose: () => void;
}) {
  const mutation = useCreateCatalogItem();
  const {
    control,
    handleSubmit,
    reset,
    setError,
    setValue,
    watch,
    clearErrors,
    formState: { isValid },
  } = useForm<CatalogItemFormValues>({
    resolver: zodResolver(catalogItemFormSchema),
    mode: 'onChange',
    defaultValues: {
      categoryId: initialCategoryId,
      name: '',
      characteristics: {},
    },
  });

  const categoryId = watch('categoryId');
  const characteristics = watch('characteristics');
  const category = categories.find((item) => item.id === categoryId);

  useEffect(() => {
    if (open) {
      reset({ categoryId: initialCategoryId, name: '', characteristics: {} });
      mutation.reset();
    }
  }, [initialCategoryId, open, reset]);

  const handleCategoryChange = (nextCategoryId: string) => {
    setValue('categoryId', nextCategoryId, { shouldDirty: true, shouldValidate: true });
    setValue('characteristics', {}, { shouldDirty: true, shouldValidate: true });
    clearErrors('characteristics');
  };

  const onSubmit = (values: CatalogItemFormValues) => {
    const parsed = createCatalogItemSchema(category).safeParse(values);
    clearErrors('characteristics');

    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        setError(issue.path.join('.') as keyof CatalogItemFormValues, { message: issue.message });
      }
      return;
    }

    mutation.mutate(
      {
        categoryId: parsed.data.categoryId,
        name: parsed.data.name.trim(),
        characteristics: parsed.data.characteristics,
      },
      {
        onSuccess: () => {
          reset({ categoryId: initialCategoryId, name: '', characteristics: {} });
          onClose();
        },
      },
    );
  };

  return (
    <UiDialog open={open} onClose={onClose} maxWidth="md">
      <UiDialogTitle>Новый товар</UiDialogTitle>
      <UiDialogContent>
        <UiStack component="form" id="create-catalog-item-form" spacing={2} onSubmit={handleSubmit(onSubmit)}>
          <MutationAlert error={mutation.error} success="Товар создан" showSuccess={mutation.isSuccess} />
          <UiBox sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' } }}>
            <Controller
              name="categoryId"
              control={control}
              render={({ field, fieldState }) => (
                <UiFormControl fullWidth error={Boolean(fieldState.error)}>
                  <UiInputLabel>Категория</UiInputLabel>
                  <UiSelect
                    value={field.value}
                    label="Категория"
                    onChange={(event) => handleCategoryChange(String(event.target.value))}
                    required
                  >
                    {categories.map((item) => (
                      <UiMenuItem key={item.id} value={item.id}>
                        {categoryPath(item, categories)}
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
              name="name"
              control={control}
              render={({ field, fieldState }) => (
                <UiTextField
                  {...field}
                  label="Название"
                  error={Boolean(fieldState.error)}
                  helperText={fieldState.error?.message}
                  required
                />
              )}
            />
          </UiBox>

          {category && (
            <UiBox
              sx={{
                display: 'grid',
                gap: 2,
                gridTemplateColumns: { xs: '1fr', md: 'repeat(3, minmax(0, 1fr))' },
              }}
            >
              {category.characteristics.map((field) => (
                <CatalogItemCharacteristicInput
                  key={field.code}
                  control={control}
                  field={field}
                  value={characteristics[field.code]}
                />
              ))}
            </UiBox>
          )}
        </UiStack>
      </UiDialogContent>
      <UiDialogActions>
        <UiButton onClick={onClose}>Отмена</UiButton>
        <UiButton
          type="submit"
          form="create-catalog-item-form"
          variant="contained"
          disabled={!isValid || mutation.isPending}
        >
          Создать
        </UiButton>
      </UiDialogActions>
    </UiDialog>
  );
}

function CatalogItemCharacteristicInput({
  control,
  field,
  value,
}: {
  control: ReturnType<typeof useForm<CatalogItemFormValues>>['control'];
  field: CharacteristicDefinition;
  value: unknown;
}) {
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

function parseEnumValues(value: string): string[] {
  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

function createCatalogItemSchema(category?: ItemCategory) {
  return catalogItemFormSchema.superRefine((value, context) => {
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

function parentCategoryName(category: ItemCategory, categories: ItemCategory[]): string {
  return categories.find((item) => item.id === category.parent_id)?.name ?? '';
}

function categoryPath(category: ItemCategory, categories: ItemCategory[]): string {
  const parent = parentCategoryName(category, categories);
  return parent ? `${category.section_name} / ${parent} / ${category.name}` : `${category.section_name} / ${category.name}`;
}

function characteristicsLabel(characteristics: CharacteristicDefinition[]): string {
  if (!characteristics.length) {
    return '—';
  }

  return characteristics.map((field) => field.name).join(', ');
}

function safeCharacteristicsLabel(json: string): string {
  try {
    const parsed = JSON.parse(json);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return '—';
    }

    return Object.entries(parsed)
      .map(([key, value]) => `${key}: ${String(value)}`)
      .join(', ');
  } catch {
    return '—';
  }
}

function formatDate(value: string): string {
  if (!value) {
    return '—';
  }

  return new Intl.DateTimeFormat('ru-RU').format(new Date(value));
}
