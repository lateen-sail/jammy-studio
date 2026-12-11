import type { EntityField, EntityItem } from "@/types/work";

export type EntityRelation = {
  one: EntityItem;
  many: EntityItem;
  /** many が持つ外部キー */
  field: EntityField;
};

/** 外部キーから、1対多の関係を作る */
export function entityRelations(items: EntityItem[]): EntityRelation[] {
  const entities = new Map(items.map((item) => [item.id, item]));
  return items.flatMap((many) =>
    many.fields.flatMap((field) => {
      const one = field.foreignKey && entities.get(field.foreignKey);
      return one ? [{ one, many, field }] : [];
    }),
  );
}
