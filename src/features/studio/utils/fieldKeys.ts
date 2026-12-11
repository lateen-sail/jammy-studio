import type { EntityField } from "@/types/work";

/** 主キーなら PK、外部キーなら FK */
export function fieldKeys({ primaryKey, foreignKey }: EntityField): string[] {
  return [
    ...(primaryKey ? ["PK"] : []),
    ...(foreignKey === undefined ? [] : ["FK"]),
  ];
}
