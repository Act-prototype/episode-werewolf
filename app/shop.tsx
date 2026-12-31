import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { Screen } from "@/components/Screen";
import { Icon } from "@/components/Icon";
import { AppButton } from "@/components/AppButton";
import { TopicPurchaseSheet } from "@/components/TopicPurchaseSheet";
import { SketchDivider } from "@/components/sketch/SketchDivider";
import { useTopicStore } from "@/game/TopicStore";
import { allTopicsProduct, missingTopics, packs, TopicProduct, includedTopics, compareBundle, productPriceLabel, promptCount } from "@/game/topicCatalog";
import { colors, space, type } from "@/theme/tokens";

export default function Shop() {
  const router = useRouter();
  const [selected, setSelected] = useState<TopicProduct | null>(null);
  const [notice, setNotice] = useState("");
  const store = useTopicStore();
  const owned = (product: TopicProduct) => missingTopics(product, store.availableCategories).length === 0;
  const price = (product: TopicProduct) => owned(product) ? "購入済み" : productPriceLabel(product, store.prices);
  const bundle = compareBundle(store.availableCategories, store.prices);
  const restore = async () => {
    setNotice("");
    try { const count = await store.restore(); setNotice(count ? `${count}テーマの購入を復元しました。` : "復元できる購入はありませんでした。"); }
    catch { setNotice("購入を復元できませんでした。購入時のストアアカウントと通信状況をご確認ください。"); }
  };
  return <Screen scroll contentContainerStyle={styles.content}>
    <View style={styles.nav}>
      <Pressable accessibilityRole="button" accessibilityLabel="前の画面に戻る" hitSlop={12} onPress={() => router.canGoBack() ? router.back() : router.replace("/mode-select")} style={styles.back}><Icon name="back" /></Pressable>
      <View style={styles.row}><Icon name="shop" /><Text style={styles.heading}>TOPIC SHOP</Text></View>
      <View style={{ width: 44 }} />
    </View>
    <Pressable accessibilityRole="button" accessibilityLabel="全部入りセットを見る" onPress={() => setSelected(allTopicsProduct)} style={styles.hero}>
      <View style={styles.row}>
        <View style={styles.grow}>
          <Text style={styles.note}>COMPLETE PACK</Text>
          <Text style={styles.heroTitle}>全部入りセット</Text>
        </View>
        <Text style={styles.price}>{price(allTopicsProduct)}</Text>
      </View>
      <View style={styles.row}>
        <View style={styles.grow}>
          <Text style={styles.note}>{allTopicsProduct.topicIds.length}テーマ・{promptCount(allTopicsProduct)}問</Text>
          {!!bundle.label && <Text style={styles.note}>{bundle.label}</Text>}
        </View>
        <View style={styles.arrow}><Icon name="forward" color={colors.onInk} /></View>
      </View>
    </Pressable>
    <View style={styles.section}>
      <Text style={styles.heading}>テーマパック</Text>
      <SketchDivider weight="medium" width={150} height={5} />
    </View>
    {packs.map(pack => (
      <Pressable key={pack.id} accessibilityRole="button" accessibilityLabel={`${pack.title}、${price(pack)}、試し読み`}
        onPress={() => setSelected(pack)} style={styles.pack}>
        <View style={styles.row}>
          <Text style={styles.packTitle}>{pack.title}</Text>
          <Text style={styles.price}>{price(pack)}</Text>
        </View>
        <View style={styles.grid}>
          {includedTopics(pack).map(topic => (
            <View key={topic.id} style={[styles.tile, pack.topicIds.length === 4 && styles.half]}>
              <Text style={styles.label}>{topic.category}</Text>
            </View>
          ))}
        </View>
        <Text style={styles.note}>{promptCount(pack)}問収録　・　試し読みする →</Text>
      </Pressable>
    ))}
    <View style={styles.footer}><Text style={styles.note}>買い切りで両モードに対応。全部入りには上記の全パックが含まれます。</Text>
      {!!store.unavailable && <Text style={styles.note}>{store.unavailable}</Text>}
      {!store.prices.length && <Text style={styles.note}>表示価格は予定価格です。販売開始後はストアの価格が表示されます。</Text>}
      <AppButton label="購入を復元" variant="outline" size="sm" disabled={!!store.unavailable} loading={store.busy} onPress={restore} />
      {!!store.unavailable && <AppButton label="ストアを再読み込み" variant="outline" size="sm" onPress={() => { void store.refresh(); }} />}
      {!!notice && <Text accessibilityLiveRegion="polite" style={styles.note}>{notice}</Text>}
    </View>
    <TopicPurchaseSheet product={selected} onClose={() => setSelected(null)} onPurchased={() => setNotice("テーマを追加しました。前の画面に戻って遊べます。")} />
  </Screen>;
}
const styles = StyleSheet.create({
  content: { padding: space.xl, paddingBottom: space['3xl'], gap: space.xl },
  nav: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  back: { height: 44, width: 44, justifyContent: "center" },
  row: { flexDirection: "row", alignItems: "center", gap: space.sm },
  grow: { flex: 1 },
  heading: { ...type.displaySm, fontSize: 19, color: colors.ink },
  note: { ...type.caption, lineHeight: 19, color: colors.inkSub },
  hero: { borderWidth: 2, borderColor: colors.villager, borderRadius: 32, padding: space.xl, gap: space.md },
  heroTitle: { ...type.title, fontSize: 21, color: colors.ink },
  price: { ...type.body, color: colors.ink },
  arrow: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.ink, alignItems: "center", justifyContent: "center" },
  section: { alignItems: "center", gap: space.xs },
  pack: { padding: space.lg, gap: space.md, borderWidth: 2, borderColor: colors.ink700, borderRadius: 26 },
  packTitle: { ...type.body, color: colors.ink, flex: 1 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: space.sm },
  tile: { flexGrow: 1, flexBasis: "29%", minHeight: 54, padding: space.xs, justifyContent: "center", backgroundColor: "#dedbd7" },
  half: { flexBasis: "45%" },
  label: { ...type.small, fontSize: 13, textAlign: "center", color: colors.ink },
  footer: { gap: space.md, borderTopWidth: 1, borderColor: colors.ink300, paddingTop: space.xl },
});
