import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useSession } from '@/features/auth/session-context';
import { moduleLinks } from '@/features/menu/modules';
import { Icon } from '@/shared/components/icon';
import { IconTile } from '@/shared/components/icon-tile';
import { StateView } from '@/shared/components/state-view';
import { Text } from '@/shared/components/text';
import { layout, radius, shadow, spacing, touchTarget } from '@/shared/theme/tokens';
import { makeStyles, useTheme } from '@/shared/theme/theme-context';

// Telas de um módulo do Menu (ex.: Comercial): atalhos para as telas reais do app. `moduleKey` fixo = aba própria
// (sem voltar), como Cadastros na barra inferior.
export function ModuleScreen({ moduleKey }: { moduleKey?: string }) {
  const styles = useStyles();
  const { colors } = useTheme();
  const { key } = useLocalSearchParams<{ key: string }>();
  const { profile } = useSession();
  const module = moduleLinks[moduleKey ?? key];
  const links = module?.links.filter((l) => !l.permissions || l.permissions.some((p) => profile?.permissions.includes(p)));
  return (
    <SafeAreaView edges={['top']} style={styles.root}>
      <View style={styles.top}>
        {!moduleKey && (
          <Pressable accessibilityRole="button" accessibilityLabel="Voltar" onPress={() => router.back()} style={styles.back}>
            <Icon name="chevron-back" size={26} color={colors.text} />
          </Pressable>
        )}
        <Text variant="title">{module?.title ?? 'Módulo'}</Text>
      </View>
      {module ? (
        <ScrollView contentContainerStyle={styles.content}>
          {/* Mesma grade de quadrados com ícone do Menu. */}
          <View style={styles.grid}>
            {links?.map((l) => (
              <Pressable key={l.title} accessibilityRole="button" accessibilityLabel={`${l.title}. ${l.description}`} onPress={() => router.push(l.href)}
                style={({ pressed }) => [styles.item, pressed && styles.pressed]}>
                <IconTile icon={l.icon} size={40} />
                <Text variant="label">{l.title}</Text>
                <Text variant="caption" color="textMuted">{l.description}</Text>
              </Pressable>
            ))}
          </View>
        </ScrollView>
      ) : (
        <StateView kind="empty" message="Módulo não encontrado." />
      )}
    </SafeAreaView>
  );
}

const useStyles = makeStyles((colors) => ({
  root: { flex: 1, backgroundColor: colors.page },
  top: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingHorizontal: spacing.lg, paddingTop: spacing.sm },
  back: { width: touchTarget, height: touchTarget, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', marginLeft: -spacing.sm },
  content: { ...layout.content, padding: spacing.lg, gap: spacing.md, paddingBottom: spacing.xxl * 2 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  item: { flexBasis: '47%', flexGrow: 1, gap: spacing.sm, padding: spacing.lg, borderRadius: radius.lg, backgroundColor: colors.background, ...shadow.card },
  pressed: { opacity: 0.7 },
}));
