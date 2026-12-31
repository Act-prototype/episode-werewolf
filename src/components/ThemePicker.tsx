import { useState } from "react";
import { Pressable, Text, View, StyleSheet } from "react-native";
import { episodeThemes, CUSTOM_THEME, SHUFFLE_THEME } from "@/game/episodeThemes";
import { topics, packForTopic } from "@/game/topicCatalog";
import { useTopicStore } from "@/game/TopicStore";
import { colors, radius, space, type } from "@/theme/tokens";
import { Icon } from "./Icon";
import { SketchStretch } from "./sketch/SketchStretch";
import { AppButton } from "./AppButton";
import { useRouter } from "expo-router";
import { TopicPurchaseSheet } from "./TopicPurchaseSheet";
interface Props {
  selected: string;
  onSelect: (theme: string, availableCategories?: string[]) => void;
  mode?: "setup" | "play";
}
export function ThemePicker({ selected, onSelect, mode = "setup" }: Props) {
  const store = useTopicStore();
  const router = useRouter();
  const [requested, setRequested] = useState<{ id: string; category: string } | null>(null);
  const canPurchase = mode === "setup";
  const visibleTopics = canPurchase ? topics : topics.filter((topic) => store.availableCategories.includes(topic.category));
  const actualSelected = selected === CUSTOM_THEME || selected === SHUFFLE_THEME || store.availableCategories.includes(selected) ? selected : episodeThemes[0].category;
  return <View style={styles.root}>
    <View style={styles.grid}>
      {[{ category: SHUFFLE_THEME, id: "shuffle", free: true }, ...visibleTopics].map((topic) => {
        const locked = !topic.free && !store.availableCategories.includes(topic.category);
        const active = actualSelected === topic.category && !locked;
        return <Pressable key={topic.id} accessibilityRole="button" accessibilityState={{ selected: active, disabled: !store.ready }}
          accessibilityLabel={`${topic.category === SHUFFLE_THEME ? "ランダム" : topic.category}${locked ? "、ロック中、パックの購入画面を開く" : ""}`}
          disabled={!store.ready} onPress={() => locked ? setRequested(topic) : onSelect(topic.category)}
          style={[styles.cell, active && styles.active]}>
          {!active && <SketchStretch name="pill" height={42} style={StyleSheet.absoluteFill} />}
          {locked && <Icon name="lock" size={14} color="#a95d08" />}
          <Text style={[styles.label, active && styles.activeText]}>{topic.category === SHUFFLE_THEME ? "ランダム" : topic.category}</Text>
        </Pressable>;
      })}
    </View>
    <Text style={styles.note}>ランダムは無料・購入済みのテーマから出題します。</Text>
    {canPurchase && <AppButton icon="shop" label="お得なパックを見る" onPress={() => router.push("/shop")} />}
    {canPurchase && requested && <TopicPurchaseSheet product={packForTopic(requested.id) ?? null}
      onClose={() => setRequested(null)} showShopLink requestedCategory={requested.category}
      onPurchased={(available) => onSelect(requested.category, available)} />}
  </View>;
}
const styles = StyleSheet.create({
  root: { width: "100%", gap: space.md }, grid: { flexDirection: "row", flexWrap: "wrap", gap: space.sm },
  cell: { width: "48%", minHeight: 44, flexDirection: "row", alignItems: "center", justifyContent: "center", paddingHorizontal: space.sm, paddingVertical: space.xs, gap: space.xs, borderRadius: radius.md },
  active: { backgroundColor: colors.ink, borderColor: colors.ink }, activeText: { color: colors.onInk },
  label: { ...type.small, color: colors.ink, flexShrink: 1, textAlign: "center", fontSize: 13, lineHeight: 16 },
  note: { ...type.caption, color: colors.inkSub, lineHeight: 18 },
});
