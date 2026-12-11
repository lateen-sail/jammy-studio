import { createContext, use } from "react";

type Ask = {
  /** 項目についての質問を聞く。質問がなければ undefined */
  findAsk: (itemId: string) => (() => void) | undefined;
  isAnswering: boolean;
};

export const AskContext = createContext<Ask | undefined>(undefined);

/** 一覧の項目から「なぜ？」を聞く */
export function useAsk() {
  return use(AskContext);
}
