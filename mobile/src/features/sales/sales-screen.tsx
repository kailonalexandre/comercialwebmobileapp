import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, View } from 'react-native';

import { useSession } from '@/features/auth/session-context';
import { formatLocal } from '@/features/dashboard/dashboard-model';
import { PendingSales } from '@/features/sales/pending-sales';
import { fetchSales, type SaleStatusFilter } from '@/features/sales/sales-api';
import { statusLabel, statusTone, type SaleListItem } from '@/features/sales/sales-model';
import { ListScreen } from '@/features/shell/list-screen';
import { ChipRow } from '@/shared/components/chip-row';
import { Icon } from '@/shared/components/icon';
import { ListRow } from '@/shared/components/list-row';
import { StatusPill } from '@/shared/components/status-pill';
import { Text } from '@/shared/components/text';
import { radius, spacing } from '@/shared/theme/tokens';
import { makeStyles, useTheme } from '@/shared/theme/theme-context';
import { formatCents } from '@/shared/utils/format';

const FILTERS: { key: SaleStatusFilter; label: string }[] = [
  { key: 'all', label: 'Todas' },
  { key: 'finalizada', label: 'Finalizadas' },
  { key: 'pre_venda', label: 'Pré-vendas' },
  { key: 'devolucao', label: 'Devoluções' },
  { key: 'condicional_aberto', label: 'Condicionais' },
];

function SaleRow({ sale }: { sale: SaleListItem }) {
  const styles = useStyles();
  return (
    <ListRow
      title={sale.customerName ?? 'Consumidor final'}
      lines={[]}
      label={`${sale.customerName ?? 'Consumidor final'}, ${formatCents(sale.totalCents)}`}
      onPress={() => router.push({ pathname: '/venda/[id]', params: { id: String(sale.id) } })}
      subtitle={
        <Text variant="monoSmall" color="textMuted">
          {sale.number} · {formatLocal(sale.createdAt).slice(11)}
        </Text>
      }
      trailing={
        <View style={styles.trailing}>
          <Text variant="label">{formatCents(sale.totalCents)}</Text>
          <StatusPill label={statusLabel(sale.status)} tone={statusTone(sale.status)} />
        </View>
      }
    />
  );
}

export function SalesScreen() {
  const styles = useStyles();
  const { colors } = useTheme();
  const { profile } = useSession();
  // Atalhos (ex.: card de condicionais do Início) abrem a lista já filtrada.
  const { status } = useLocalSearchParams<{ status?: string }>();
  const [filter, setFilter] = useState<SaleStatusFilter>(FILTERS.some((f) => f.key === status) ? (status as SaleStatusFilter) : 'all');
  // A aba Vendas continua montada: um atalho novo (outro `status`) troca o filtro durante a renderização.
  const [seen, setSeen] = useState(status);
  if (seen !== status) {
    setSeen(status);
    const next = FILTERS.find((f) => f.key === status);
    if (next) setFilter(next.key);
  }
  const conditional = filter === 'condicional_aberto';
  const fetchPage = useCallback((page: number, search: string) => fetchSales(page, search, filter), [filter]);

  return (
    <ListScreen
      // `key`: outro filtro recomeça a lista na página 1.
      key={filter}
      title="Vendas"
      searchPlaceholder="Número ou cliente"
      emptyMessage="Nenhuma venda encontrada."
      fetchPage={fetchPage}
      keyOf={(s) => String(s.id)}
      renderRow={(s) => <SaleRow sale={s} />}
      sectionOf={(s) => formatLocal(s.createdAt).slice(0, 10)}
      header={<PendingSales />}
      filters={<ChipRow options={FILTERS} selected={filter} onSelect={setFilter} />}
      action={
        // Na lista de condicionais o atalho abre um condicional novo; nas outras, uma pré-venda.
        conditional ? (profile?.permissions.includes('sales.access') ? (
          <Pressable accessibilityRole="button" accessibilityLabel="Novo condicional" onPress={() => router.push('/novo-condicional')} style={styles.newButton}>
            <Icon name="add" size={18} color={colors.primary} />
            <Text variant="label" color="primary">
              Condicional
            </Text>
          </Pressable>
        ) : undefined) : profile?.permissions.includes('sales.create') ? (
          <Pressable accessibilityRole="button" accessibilityLabel="Nova pré-venda" onPress={() => router.push('/nova-venda')} style={styles.newButton}>
            <Icon name="add" size={18} color={colors.primary} />
            <Text variant="label" color="primary">
              Pré-venda
            </Text>
          </Pressable>
        ) : undefined
      }
      tabScreen
    />
  );
}

const useStyles = makeStyles((colors) => ({
  trailing: { alignItems: 'flex-end', gap: spacing.xs },
  newButton: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, paddingHorizontal: spacing.lg, minHeight: 44, borderRadius: radius.lg, backgroundColor: colors.primarySoft },
}));
