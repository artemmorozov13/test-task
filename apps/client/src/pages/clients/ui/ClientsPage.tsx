import { useMemo, useState } from 'react';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import Inventory2Icon from '@mui/icons-material/Inventory2';
import SearchIcon from '@mui/icons-material/Search';
import { Consumer, useConsumers } from '@entities/consumer';
import { CreatePledgeDialog } from '@features/create-pledge';
import { ConsumerDialog } from '@features/manage-consumer';
import {
  UiBox,
  UiButton,
  UiChip,
  UiIconButton,
  UiInputAdornment,
  UiLinearProgress,
  UiPaper,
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

export function ClientsPage() {
  const [query, setQuery] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingConsumer, setEditingConsumer] = useState<Consumer | undefined>();
  const [pledgeConsumer, setPledgeConsumer] = useState<Consumer | undefined>();
  const { data, isFetching } = useConsumers(query, 100);
  const consumers = data?.consumers ?? [];

  const title = useMemo(
    () => (query.trim() ? `Найдено: ${consumers.length}` : `Всего клиентов: ${consumers.length}`),
    [consumers.length, query],
  );

  const handleCreate = () => {
    setEditingConsumer(undefined);
    setDialogOpen(true);
  };

  const handleEdit = (consumer: Consumer) => {
    setEditingConsumer(consumer);
    setDialogOpen(true);
  };

  const handleCreatePledge = (consumer: Consumer) => {
    setPledgeConsumer(consumer);
  };

  return (
    <UiStack spacing={2.5}>
      <UiStack
        direction={{ xs: 'column', md: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'stretch', md: 'center' }}
        spacing={2}
      >
        <UiBox>
          <UiTypography variant="h4">Клиенты</UiTypography>
          <UiTypography variant="body2" color="text.secondary">
            Управление карточками клиентов ломбарда
          </UiTypography>
        </UiBox>
        <UiButton variant="contained" startIcon={<AddIcon />} onClick={handleCreate}>
          Новый клиент
        </UiButton>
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
              label="Поиск по ФИО, телефону или паспорту"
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
            <UiChip label={title} color="primary" variant="outlined" sx={{ fontWeight: 700 }} />
          </UiStack>

          {isFetching && <UiLinearProgress />}

          <UiTableContainer>
            <UiTable size="small">
              <UiTableHead>
                <UiTableRow>
                  <UiTableCell>ФИО</UiTableCell>
                  <UiTableCell>Телефон</UiTableCell>
                  <UiTableCell>Нормализованный телефон</UiTableCell>
                  <UiTableCell>Паспорт</UiTableCell>
                  <UiTableCell>Создан</UiTableCell>
                  <UiTableCell align="right">Действия</UiTableCell>
                </UiTableRow>
              </UiTableHead>
              <UiTableBody>
                {consumers.map((consumer) => (
                  <UiTableRow key={consumer.id} hover>
                    <UiTableCell>
                      <UiTypography variant="body2" fontWeight={700}>
                        {consumer.full_name}
                      </UiTypography>
                    </UiTableCell>
                    <UiTableCell>{consumer.phone}</UiTableCell>
                    <UiTableCell>{consumer.normalized_phone}</UiTableCell>
                    <UiTableCell>{consumer.passport_number || '—'}</UiTableCell>
                    <UiTableCell>{formatDate(consumer.created_at)}</UiTableCell>
                    <UiTableCell align="right">
                      <UiStack direction="row" spacing={0.5} justifyContent="flex-end">
                        <UiTooltip title="Создать залог">
                          <UiIconButton color="success" onClick={() => handleCreatePledge(consumer)}>
                            <Inventory2Icon />
                          </UiIconButton>
                        </UiTooltip>
                        <UiTooltip title="Редактировать">
                          <UiIconButton color="primary" onClick={() => handleEdit(consumer)}>
                            <EditIcon />
                          </UiIconButton>
                        </UiTooltip>
                      </UiStack>
                    </UiTableCell>
                  </UiTableRow>
                ))}
                {!consumers.length && (
                  <UiTableRow>
                    <UiTableCell colSpan={6}>
                      <UiBox sx={{ py: 5, textAlign: 'center' }}>
                        <UiTypography color="text.secondary">Клиенты не найдены</UiTypography>
                      </UiBox>
                    </UiTableCell>
                  </UiTableRow>
                )}
              </UiTableBody>
            </UiTable>
          </UiTableContainer>
        </UiStack>
      </UiPaper>

      <ConsumerDialog
        open={dialogOpen}
        consumer={editingConsumer}
        onClose={() => setDialogOpen(false)}
      />
      <CreatePledgeDialog
        open={Boolean(pledgeConsumer)}
        consumer={pledgeConsumer}
        onClose={() => setPledgeConsumer(undefined)}
      />
    </UiStack>
  );
}

function formatDate(value: string): string {
  if (!value) {
    return '—';
  }

  return new Intl.DateTimeFormat('ru-RU').format(new Date(value));
}
