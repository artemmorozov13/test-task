import { useMemo, useState } from 'react';
import PaymentsIcon from '@mui/icons-material/Payments';
import SearchIcon from '@mui/icons-material/Search';
import { Pledge, usePledges } from '@entities/pledge';
import { Redemption, RedemptionCalculation, useRedemptionPreviews } from '@entities/redemption';
import { RedeemPledgeDialog } from '@features/redeem-pledge';
import {
  UiBox,
  UiButton,
  UiChip,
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
  UiTypography,
} from '@shared/ui';

export function PledgesPage() {
  const [query, setQuery] = useState('');
  const [redeemingPledge, setRedeemingPledge] = useState<Pledge | undefined>();
  const { data, isFetching } = usePledges();
  const pledges = data?.pledges ?? [];
  const activePledges = useMemo(
    () => pledges.filter((pledge) => pledge.status === 'active'),
    [pledges],
  );
  const previewResults = useRedemptionPreviews(activePledges.map((pledge) => pledge.id));

  const previewByPledgeId = useMemo(() => {
    return activePledges.reduce<Record<string, RedemptionCalculation | undefined>>(
      (acc, pledge, index) => {
        acc[pledge.id] = previewResults[index]?.data;
        return acc;
      },
      {},
    );
  }, [activePledges, previewResults]);

  const filteredPledges = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) {
      return pledges;
    }

    return pledges.filter((pledge) => {
      const searchable = [
        pledge.consumer_full_name,
        pledge.consumer_phone,
        pledge.consumer_passport_number,
        pledge.id,
        pledge.items.map((item) => item.name).join(' '),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return searchable.includes(normalizedQuery);
    });
  }, [pledges, query]);

  return (
    <UiStack spacing={2.5}>
      <UiStack
        direction={{ xs: 'column', md: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'stretch', md: 'center' }}
        spacing={2}
      >
        <UiBox>
          <UiTypography variant="h4">Залоги</UiTypography>
          <UiTypography variant="body2" color="text.secondary">
            Список залогов, начисления и погашение
          </UiTypography>
        </UiBox>
        <UiChip
          label={`Всего: ${filteredPledges.length}`}
          color="primary"
          variant="outlined"
          sx={{ fontWeight: 700 }}
        />
      </UiStack>

      <UiPaper sx={{ p: 2 }}>
        <UiStack spacing={2}>
          <UiTextField
            label="Поиск по клиенту, телефону, паспорту или товару"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            sx={{ maxWidth: { md: 520 } }}
            InputProps={{
              startAdornment: (
                <UiInputAdornment position="start">
                  <SearchIcon color="action" />
                </UiInputAdornment>
              ),
            }}
          />

          {isFetching && <UiLinearProgress />}

          <UiTableContainer>
            <UiTable size="small">
              <UiTableHead>
                <UiTableRow>
                  <UiTableCell>Клиент</UiTableCell>
                  <UiTableCell>Дата</UiTableCell>
                  <UiTableCell>До</UiTableCell>
                  <UiTableCell>Товары</UiTableCell>
                  <UiTableCell>Статус</UiTableCell>
                  <UiTableCell align="right">Сумма</UiTableCell>
                  <UiTableCell align="right">Проценты</UiTableCell>
                  <UiTableCell align="right">Просрочка</UiTableCell>
                  <UiTableCell align="right">К выкупу</UiTableCell>
                  <UiTableCell align="right">Действия</UiTableCell>
                </UiTableRow>
              </UiTableHead>
              <UiTableBody>
                {filteredPledges.map((pledge) => {
                  const preview = previewByPledgeId[pledge.id];
                  const isActive = pledge.status === 'active';
                  const redemption = isActive ? preview : pledge.redemption;

                  return (
                    <UiTableRow key={pledge.id} hover>
                      <UiTableCell>
                        <UiStack spacing={0.25}>
                          <UiTypography variant="body2" fontWeight={700}>
                            {pledge.consumer_full_name}
                          </UiTypography>
                          <UiTypography variant="caption" color="text.secondary">
                            {pledge.consumer_phone}
                          </UiTypography>
                        </UiStack>
                      </UiTableCell>
                      <UiTableCell>{formatDate(pledge.created_date)}</UiTableCell>
                      <UiTableCell>{formatDate(pledge.base_period_end_date)}</UiTableCell>
                      <UiTableCell>{itemsLabel(pledge)}</UiTableCell>
                      <UiTableCell>
                        <UiChip
                          size="small"
                          color={isActive ? 'success' : 'default'}
                          label={isActive ? 'Активен' : 'Погашен'}
                        />
                      </UiTableCell>
                      <UiTableCell align="right">{pledge.principal_amount}</UiTableCell>
                      <UiTableCell align="right">
                        {redemption?.total_interest_amount ?? '—'}
                      </UiTableCell>
                      <UiTableCell align="right">
                        {redemption ? overdueLabel(redemption) : '—'}
                      </UiTableCell>
                      <UiTableCell align="right">
                        <UiTypography variant="body2" fontWeight={700}>
                          {redemption?.total_amount ?? (isActive ? 'Расчёт' : '—')}
                        </UiTypography>
                      </UiTableCell>
                      <UiTableCell align="right">
                        <UiButton
                          size="small"
                          variant="contained"
                          color="success"
                          startIcon={<PaymentsIcon />}
                          disabled={!isActive}
                          onClick={() => setRedeemingPledge(pledge)}
                        >
                          Погасить
                        </UiButton>
                      </UiTableCell>
                    </UiTableRow>
                  );
                })}
                {!filteredPledges.length && (
                  <UiTableRow>
                    <UiTableCell colSpan={10}>
                      <UiBox sx={{ py: 5, textAlign: 'center' }}>
                        <UiTypography color="text.secondary">Залоги не найдены</UiTypography>
                      </UiBox>
                    </UiTableCell>
                  </UiTableRow>
                )}
              </UiTableBody>
            </UiTable>
          </UiTableContainer>
        </UiStack>
      </UiPaper>

      <RedeemPledgeDialog
        open={Boolean(redeemingPledge)}
        pledge={redeemingPledge}
        onClose={() => setRedeemingPledge(undefined)}
      />
    </UiStack>
  );
}

function formatDate(value: string): string {
  if (!value) {
    return '-';
  }

  return new Intl.DateTimeFormat('ru-RU').format(new Date(value));
}

function itemsLabel(pledge: Pledge): string {
  if (!pledge.items.length) {
    return '-';
  }

  const [firstItem] = pledge.items;
  return pledge.items.length === 1 ? firstItem.name : `${firstItem.name} +${pledge.items.length - 1}`;
}

type RedemptionAmounts = Pick<
  Redemption | RedemptionCalculation,
  'overdue_interest_amount' | 'overdue_days' | 'total_amount' | 'total_interest_amount'
>;

function overdueLabel(redemption?: RedemptionAmounts): string {
  if (!redemption) {
    return 'Расчёт';
  }

  return `${redemption.overdue_days} дн. / ${redemption.overdue_interest_amount}`;
}
