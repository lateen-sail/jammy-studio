import { useEffect, useRef, useState } from "react";

import { AddForm } from "@/features/studio/components/AddForm";
import { TextField } from "@/features/studio/components/TextField";
import { readText } from "@/features/studio/utils/readText";
import { validateTableName } from "@/features/studio/utils/validateTableName";
import {
  NAME_MAX_LENGTH,
  validateText,
} from "@/features/studio/utils/validateText";
import type { EntityItem, PageItem } from "@/types/work";

type AddEntityFormProps = {
  entities: EntityItem[];
  pages: PageItem[];
  onAdd: (item: EntityItem) => void;
  onCancel: () => void;
};

type Errors = { label?: string; name?: string };

/** テーブルを手で足す入力欄。項目は主キーの id だけで始める */
export function AddEntityForm({
  entities,
  pages,
  onAdd,
  onCancel,
}: AddEntityFormProps) {
  const labelRef = useRef<HTMLInputElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const [errors, setErrors] = useState<Errors>({});

  useEffect(() => {
    labelRef.current?.focus();
  }, []);

  function handleSubmit(data: FormData) {
    const label = readText(data, "label");
    const name = readText(data, "name");
    const found = {
      label: validateText("名前", label, NAME_MAX_LENGTH),
      name: validateTableName(
        name,
        entities.map((entity) => entity.name),
      ),
    };
    setErrors(found);
    if (found.label) labelRef.current?.focus();
    else if (found.name) nameRef.current?.focus();
    else
      onAdd({
        id: crypto.randomUUID(),
        name,
        label,
        fields: [{ name: "id", type: "id", primaryKey: true, required: true }],
        pageIds: pages
          .map(({ id }) => id)
          .filter((id) => data.getAll("pageIds").includes(id)),
      });
  }

  return (
    <AddForm label="テーブルを足す" onSubmit={handleSubmit} onCancel={onCancel}>
      <TextField
        ref={labelRef}
        label="名前"
        name="label"
        error={errors.label}
      />
      <TextField
        ref={nameRef}
        label="テーブル名（例：reviews）"
        name="name"
        autoCapitalize="none"
        spellCheck={false}
        error={errors.name}
      />
      {pages.length > 0 ? (
        <fieldset className="flex min-w-0 flex-col gap-2">
          <legend className="mb-2 text-body-sm font-bold">使う画面</legend>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            {pages.map(({ id, name }) => (
              <label
                key={id}
                className="flex min-w-0 items-center gap-2 text-body-sm wrap-anywhere"
              >
                <input
                  type="checkbox"
                  name="pageIds"
                  value={id}
                  className="size-6 shrink-0 accent-block-black"
                />
                {name}
              </label>
            ))}
          </div>
        </fieldset>
      ) : null}
    </AddForm>
  );
}
