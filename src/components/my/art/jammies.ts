import type { BlockColor } from "@/types/blockColor";
import type { JammyKey } from "@/types/work";

export type JammyProfile = {
  key: JammyKey;
  name: string;
  jam: string;
  /** 担当する設計 */
  role: string;
  /** 立たせる区画の色 */
  color: BlockColor;
  /** 性格 */
  traits: string[];
  /** 大事にしている考え方 */
  motto: string;
};

export const JAMMIES: Record<JammyKey, JammyProfile> = {
  mappy: {
    key: "mappy",
    name: "マッピー",
    jam: "マーマレード",
    role: "画面構成",
    color: "green",
    traits: [
      "みんなの位置関係を整理するのが得意",
      "ポジティブで明るいが、実はかなり几帳面",
      "全体像を俯瞰して考える戦略家",
    ],
    motto:
      "まずは、使う人が何をしたいか。そこから順番に、迷子ゼロの道をボクが引くよ！",
  },
  jenity: {
    key: "jenity",
    name: "ジェニティ",
    jam: "いちご",
    role: "データ構造",
    color: "blue",
    traits: [
      "褒められると調子に乗る",
      "飽きっぽいけど切り替え早い",
      "失敗しても3秒で立ち直る",
    ],
    motto:
      "君は、同じことを2回書いちゃった？いいのいいの、よくある！データを1か所にまとめれば、直すのも1回だよ！",
  },
  rb: {
    key: "rb",
    name: "アールビー",
    jam: "ブルーベリー",
    role: "API",
    color: "pink",
    traits: [
      "クールで落ち着いているが、内側は情熱的",
      "相手の気持ちを察して最適な返答を返す聞き上手",
      "ロジカル思考で無駄が嫌い",
    ],
    motto:
      "何がほしいか、先に聞く。……あとは、必要なものだけを、決まった形で返す。",
  },
};
