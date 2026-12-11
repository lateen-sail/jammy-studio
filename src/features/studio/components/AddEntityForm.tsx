import { useEffect, useRef, useState } from "react";

import { AddForm } from "@/features/studio/components/AddForm";
import { PagesField } from "@/features/studio/components/PagesField";
import { TextField } from "@/features/studio/components/TextField";
import { readPageIds } from "@/features/studio/utils/readPageIds";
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
        pageIds: readPageIds(data, pages),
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
      <PagesField pages={pages} />
    </AddForm>
  );
}
