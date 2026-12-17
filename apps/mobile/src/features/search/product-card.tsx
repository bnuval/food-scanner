import { StyleSheet, View } from 'react-native';

import { useShowMessage } from '@/components/alert';
import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Skeleton } from '@/components/skeleton';
import { Card } from '@/components/surfaces';
import { fmt, useStrings } from '@/i18n';
import { common } from '@/i18n/common';
import { openProductPage } from '@/lib/open-link';
import type { Product } from '@/shared/api-schema';
import { useTheme } from '@/theme';

import { searchStrings } from './strings';

/**
 * One search-informed product suggestion. AI-generated details are rendered as plain text;
 * the grounded product page is opened only after HTTPS URL validation.
 */
export function ProductCard({ product }: { product: Product }) {
  const { colors, radii, spacing } = useTheme();
  const t = useStrings(searchStrings);
  const c = useStrings(common);
  const showMessage = useShowMessage();
  const displayName = product.brand ? `${product.brand} ${product.productName}` : product.productName;

  const openSource = async (url: string) => {
    const opened = await openProductPage(url, colors.surface);
    if (!opened) showMessage(c.linkBlocked);
  };

  return (
    <Card variant="outlined" style={{ gap: spacing.md }}>
      <View style={[styles.header, { gap: spacing.md }]}>
        <View style={styles.fill}>
          {product.brand ? (
            <AppText variant="labelMedium" color="primary" style={styles.brand}>
              {product.brand}
            </AppText>
          ) : null}
          <AppText variant="titleMedium" accessibilityRole="header">
            {product.productName}
          </AppText>
        </View>
      </View>

      {product.verdictReason ? (
        <View style={{ gap: spacing.xs }}>
          <AppText variant="labelMedium" color="onSurfaceVariant">
            {t.whyItMayMatch}
          </AppText>
          <AppText variant="bodyMedium" color="onSurfaceVariant">
            {product.verdictReason}
          </AppText>
        </View>
      ) : null}

      {product.highlights.length > 0 ? (
        <View style={{ gap: spacing.sm }}>
          <AppText variant="labelMedium" color="onSurfaceVariant">
            {t.reportedHighlights}
          </AppText>
          <View
            accessible
            accessibilityLabel={fmt(t.highlightsA11y, { list: product.highlights.join(', ') })}
            style={[styles.wrap, { gap: spacing.sm }]}>
            {product.highlights.map((highlight, i) => (
              <View
                key={`${i}-${highlight}`}
                style={[
                  styles.tag,
                  {
                    backgroundColor: colors.surfaceContainerHigh,
                    borderRadius: radii.sm,
                    paddingHorizontal: spacing.sm,
                    paddingVertical: spacing.xs,
                  },
                ]}>
                <AppText variant="labelMedium" color="onSurfaceVariant" style={styles.tagText}>
                  {highlight}
                </AppText>
              </View>
            ))}
          </View>
        </View>
      ) : null}

      {product.keyIngredients.length > 0 ? (
        <AppText variant="bodySmall" color="onSurfaceVariant">
          {fmt(t.keyIngredients, { list: product.keyIngredients.join(', ') })}
        </AppText>
      ) : null}

      <View style={[styles.stores, { borderTopColor: colors.outlineVariant, paddingTop: spacing.md, gap: spacing.sm }]}>
        {product.requirementsEvidence.length > 0 ? (
          <AppText variant="bodySmall" color="onSurfaceVariant">
            {fmt(t.searchDetails, { list: product.requirementsEvidence.join('; ') })}
          </AppText>
        ) : null}
        <View>
          <AppText variant="labelMedium" color="onSurfaceVariant">
            {t.verifyDetails}
          </AppText>
          <AppText variant="bodySmall" color="onSurfaceVariant">
            {t.notLabelVerified}
          </AppText>
        </View>
        <Button
          label={t.openProductPage}
          icon="openInNew"
          variant="tonal"
          accessibilityLabel={fmt(t.productPageA11y, { product: displayName })}
          accessibilityRole="link"
          onPress={() => void openSource(product.productUrl)}
        />
      </View>
    </Card>
  );
}

/** Placeholder with the same rough shape as ProductCard. */
export function ProductCardSkeleton() {
  const { radii, spacing } = useTheme();
  return (
    <Card variant="outlined" style={{ gap: spacing.md }}>
      <View style={[styles.header, { gap: spacing.md }]}>
        <View style={[styles.fill, { gap: spacing.sm }]}>
          <Skeleton width="30%" height={12} />
          <Skeleton width="75%" height={18} />
        </View>
      </View>
      <View style={{ gap: spacing.xs }}>
        <Skeleton height={14} />
        <Skeleton width="85%" height={14} />
      </View>
      <View style={[styles.wrap, { gap: spacing.sm }]}>
        <Skeleton width={96} height={24} radius={radii.sm} />
        <Skeleton width={120} height={24} radius={radii.sm} />
      </View>
      <Skeleton width="70%" height={40} radius={radii.full} />
    </Card>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'flex-start' },
  brand: { textTransform: 'uppercase' },
  wrap: { flexDirection: 'row', flexWrap: 'wrap' },
  tag: { flexDirection: 'row', alignItems: 'center', maxWidth: '100%' },
  tagText: { flexShrink: 1 },
  stores: { borderTopWidth: StyleSheet.hairlineWidth },
});
