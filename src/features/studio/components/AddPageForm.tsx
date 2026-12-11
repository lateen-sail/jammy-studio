import { useEffect, useRef, useState } from "react";

import { AddForm } from "@/features/studio/components/AddForm";
import { SelectField } from "@/features/studio/components/SelectField";
import { TextField } from "@/features/studio/components/TextField";
import { PAGE_KIND_LABELS } from "@/features/studio/utils/pageKinds";
import { readText } from "@/features/studio/utils/readText";
import {
  NAME_MAX_LENGTH,
  validateText,
} from "@/features/studio/utils/validateText";
import type { PageItem } from "@/types/work";

type AddPageFormProps = {
  pages: PageItem[];
  onAdd: (item: PageItem) => void;
  onCancel: () => void;
};

type Errors = { name?: string; purpose?: string };

function readKind(data: FormData): PageItem["kind"] {
  const value = readText(data, "kind");
  return value === "list" || value === "external" ? value : "page";
}

/** 画面を手で足す入力欄 */
export function AddPageForm({ pages, onAdd, onCancel }: AddPageFormProps) {
  const nameRef = useRef<HTMLInputElement>(null);
  const purposeRef = useRef<HTMLInputElement>(null);
  const [errors, setErrors] = useState<Errors>({});

  useEffect(() => {
    nameRef.current?.focus();
  }, []);

  function handleSubmit(data: FormData) {
    const name = readText(data, "name");
    const purpose = readText(data, "purpose");
    const parentId = readText(data, "parentId");
    const found = {
      name: validateText("名前", name, NAME_MAX_LENGTH),
      purpose: validateText("目的", purpose),
    };
    setErrors(found);
    if (found.name) nameRef.current?.focus();
    else if (found.purpose) purposeRef.current?.focus();
    else
      onAdd({
        id: crypto.randomUUID(),
        name,
        purpose,
        kind: readKind(data),
        ...(parentId ? { parentId } : {}),
      });
  }

  return (
    <AddForm label="画面を足す" onSubmit={handleSubmit} onCancel={onCancel}>
      <TextField ref={nameRef} label="名前" name="name" error={errors.name} />
      <TextField
        ref={purposeRef}
        label="目的"
        name="purpose"
        error={errors.purpose}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField
          label="親の画面"
          name="parentId"
          defaultValue={pages[0]?.id}
        >
          <option value="">なし</option>
          {pages.map(({ id, name }) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </SelectField>
        <SelectField label="種類" name="kind">
          {Object.entries(PAGE_KIND_LABELS).map(([kind, label]) => (
            <option key={kind} value={kind}>
              {label}
            </option>
          ))}
        </SelectField>
      </div>
    </AddForm>
  );
}
