import { describe, expect, it } from "vitest";

import { entityRelations } from "@/features/studio/utils/entityRelations";
import type { EntityItem } from "@/types/work";

function entity(id: string, foreignKeys: string[] = []): EntityItem {
  return {
    id,
    name: id,
    label: id,
    pageIds: [],
    fields: [
      { name: "id", type: "id", primaryKey: true, required: true },
      ...foreignKeys.map((foreignKey, index) => ({
        name: `fk_${index}`,
        type: "id" as const,
        primaryKey: false,
        foreignKey,
        required: true,
      })),
    ],
  };
}

describe("entityRelations", () => {
  it("[2402] 外部キーから、1と多の組を作る", () => {
    const relations = entityRelations([
      entity("users"),
      entity("reviews", ["users"]),
    ]);

    expect(
      relations.map(({ one, many, field }) => [one.id, many.id, field.name]),
    ).toEqual([["users", "reviews", "fk_0"]]);
  });

  it("[2402] 指すテーブルを消した外部キーは、関係にしない", () => {
    expect(entityRelations([entity("reviews", ["users"])])).toEqual([]);
  });
});
