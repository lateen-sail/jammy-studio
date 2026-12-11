import type { SampleId } from "@/types/sample";

/** 担当の順に並べたジャミー。マッピー、ジェニティ、アールビー */
export const JAMMY_KEYS = ["mappy", "jenity", "rb"] as const;

export type JammyKey = (typeof JAMMY_KEYS)[number];

export type PageItem = {
  id: string;
  /** 1〜30文字 */
  name: string;
  purpose: string;
  /** トップの画面では省く */
  parentId?: string;
  kind: "page" | "list" | "external";
  /** 利用者が足した項目では省く */
  reason?: string;
  /** 利用者が名前を変えた。作り直しても残す */
  isRenamed?: true;
};

export type EntityField = {
  /** スネークケース */
  name: string;
  type: "string" | "number" | "boolean" | "date" | "id";
  primaryKey: boolean;
  /** 指すテーブルの EntityItem.id */
  foreignKey?: string;
  required: boolean;
};

export type EntityItem = {
  id: string;
  /** スネークケースの複数形 */
  name: string;
  label: string;
  fields: EntityField[];
  /** 使う画面の PageItem.id */
  pageIds: string[];
  reason?: string;
  isRenamed?: true;
};

export type EndpointItem = {
  id: string;
  method: "GET" | "POST" | "PATCH" | "DELETE";
  /** /reviews/{id} の形 */
  path: string;
  purpose: string;
  pageIds: string[];
  /** JSON の文字列。GET では省く */
  requestExample?: string;
  /** JSON の文字列 */
  responseExample: string;
  reason?: string;
  isRenamed?: true;
};

export type ProposalItems = {
  mappy: PageItem[];
  jenity: EntityItem[];
  rb: EndpointItem[];
};

export type Proposal<K extends JammyKey = JammyKey> = {
  [Key in K]: {
    jammy: Key;
    items: ProposalItems[Key];
    message: string;
    /** stale は、前のステップが直されたあと */
    status: "proposed" | "confirmed" | "stale";
  };
}[K];

export type Takeaway = {
  jammy: JammyKey;
  /** 1〜2文 */
  text: string;
};

export type Work = {
  /** UUID */
  id: string;
  /** 1〜400文字 */
  idea: string;
  /** アイデアの最初の20文字 */
  title: string;
  sampleId: SampleId;
  current: JammyKey;
  proposals: { [K in JammyKey]?: Proposal<K> };
  takeaways?: Takeaway[];
  /** ISO 8601 */
  createdAt: string;
  /** ISO 8601 */
  updatedAt: string;
};
