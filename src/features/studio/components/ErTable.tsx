import { fieldKeys } from "@/features/studio/utils/fieldKeys";
import type { EntityItem } from "@/types/work";

type ErTableProps = Pick<EntityItem, "name" | "label" | "fields">;

/** ER図の1つのテーブル */
export function ErTable({ name, label, fields }: ErTableProps) {
  return (
    <div className="min-w-0 border-2 bg-input text-body-sm wrap-anywhere">
      <p className="flex flex-wrap items-baseline gap-x-2 border-b-2 bg-block-blue px-3 py-1.5">
        <span className="min-w-0 font-bold">{name}</span>
        <span className="min-w-0 text-xs">{label}</span>
      </p>
      <ul aria-label={`${name} の項目`} className="px-3 py-2 text-xs/relaxed">
        {fields.map((field) => (
          <li key={field.name}>
            {[field.name, ...fieldKeys(field)].join(" ")}
          </li>
        ))}
      </ul>
    </div>
  );
}
