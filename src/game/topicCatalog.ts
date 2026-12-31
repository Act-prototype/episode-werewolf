import type { StorePrice } from "./billingTypes";
import { episodeThemes, FREE_CATEGORIES } from "./episodeThemes";

export const topics = episodeThemes.map(theme => ({
  ...theme,
  entitlement: `topic_${theme.id}`,
  free: FREE_CATEGORIES.includes(theme.category),
}));
export type Topic = (typeof topics)[number];
export interface TopicProduct {
  id: string;
  title: string;
  description: string;
  topicIds: string[];
  preview?: string;
  price: number;
  kind: "pack" | "all";
}

export const packs: TopicProduct[] = [
  {
    id: "pack_private",
    title: "ここだけの話パック",
    description: "ひとりの楽しみ、こっそり張った見栄。どこまで本当？",
    topicIds: ["alone", "pride", "honest"],
    preview: "人がいたら絶対やらない、ひとりの楽しみ",
    price: 300,
    kind: "pack"
  },
  {
    id: "pack_love",
    title: "それ、恋じゃない？パック",
    description: "仲良くなったきっかけから、好きな人にしか見せない一面まで。",
    topicIds: ["friends", "crush", "romance"],
    preview: "好きな人ともう少し一緒にいたくて、時間を稼いだ話",
    price: 300,
    kind: "pack"
  },
  {
    id: "pack_oops",
    title: "やっちゃった！パック",
    description: "勢いでやったこと、魔が差した瞬間。お出かけ先の珍事件も。",
    topicIds: ["impulse", "mischief", "awkward", "travel"],
    preview: "友達に話すとき、ちょっと大げさに伝えたこと",
    price: 300,
    kind: "pack"
  },
  {
    id: "pack_ordinary",
    title: "それって普通？パック",
    description: "お金をかけるところも、ハマり方も。自分の普通はみんなと同じ？",
    topicIds: ["habits", "money", "interests"],
    preview: "少額なのに、払うのが妙に惜しかった話",
    price: 300,
    kind: "pack"
  },
  {
    id: "pack_throwback",
    title: "あの頃は本気だったパック",
    description: "昔はかっこいいと思ってた。今なら笑える、あの頃の自分。",
    topicIds: ["childhood", "firsts", "changes"],
    preview: "昔、かっこいいと思ってやっていたこと",
    price: 300,
    kind: "pack"
  }
];

export const allTopicsProduct: TopicProduct = {
  id: "all_topics_v2", title: "全部入りセット", description: "5つのパックをまとめて解放。",
  topicIds: packs.flatMap(pack => pack.topicIds), price: 980, kind: "all",
};
export const topicProducts = [...packs, allTopicsProduct];

export function packForTopic(id: string) {
  return packs.find(pack => pack.topicIds.includes(id));
}

export function includedTopics(product: TopicProduct) {
  return topics.filter(topic => product.topicIds.includes(topic.id));
}

export function promptCount(product: TopicProduct) {
  return includedTopics(product).reduce((count, topic) => count + topic.topics.length, 0);
}

export function categoriesForEntitlements(entitlements: readonly string[]): string[] {
  return topics.filter(topic => topic.free || entitlements.includes(topic.entitlement)).map(topic => topic.category);
}

export function missingTopics(product: TopicProduct, available: readonly string[]) {
  return includedTopics(product).filter(topic => !available.includes(topic.category));
}

export function productPriceLabel(product: TopicProduct, prices: readonly StorePrice[]) {
  return prices.find(price => price.id === product.id)?.formatted ?? `¥${product.price}（予定）`;
}

// Only compare packs still needed, and only when the store quotes the same currency.
export function compareBundle(available: readonly string[], prices: readonly StorePrice[]) {
  const remaining = packs.filter(pack => missingTopics(pack, available).length);
  const bundle = prices.find(price => price.id === allTopicsProduct.id);
  const parts = remaining.map(pack => prices.find(price => price.id === pack.id));
  if (!remaining.length || (prices.length && (!bundle || parts.some(p => !p || p.currency !== bundle.currency)))) {
    return { cheaperSeparately: false, label: "" };
  }
  const total = remaining.reduce((sum, pack, i) => sum + (parts[i]?.amount ?? pack.price), 0);
  const savings = total - (bundle?.amount ?? allTopicsProduct.price);
  if (savings <= 0) return { cheaperSeparately: true, label: savings === 0 ? "残りのパックと同額です" : "残りのパックを個別に買う方がお得です" };
  const amount = bundle
    ? new Intl.NumberFormat("ja-JP", { style: "currency", currency: bundle.currency }).format(savings)
    : `${savings}円`;
  return { cheaperSeparately: false, label: `パック別の購入より${amount}お得${bundle ? "" : "（予定）"}` };
}
