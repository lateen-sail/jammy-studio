import { useEffect, useRef, useState } from "react";

import { AddForm } from "@/features/studio/components/AddForm";
import { PagesField } from "@/features/studio/components/PagesField";
import { SelectField } from "@/features/studio/components/SelectField";
import { TextField } from "@/features/studio/components/TextField";
import { readPageIds } from "@/features/studio/utils/readPageIds";
import { readText } from "@/features/studio/utils/readText";
import { validatePath } from "@/features/studio/utils/validatePath";
import {
  NAME_MAX_LENGTH,
  validateText,
} from "@/features/studio/utils/validateText";
import type { EndpointItem, PageItem } from "@/types/work";

type AddEndpointFormProps = {
  endpoints: EndpointItem[];
  pages: PageItem[];
  onAdd: (item: EndpointItem) => void;
  onCancel: () => void;
};

type Errors = { purpose?: string; path?: string };

const METHODS = ["GET", "POST", "PATCH", "DELETE"] as const;

/** API を手で足す入力欄。レスポンスの例は空で始める */
export function AddEndpointForm({
  endpoints,
  pages,
  onAdd,
  onCancel,
}: AddEndpointFormProps) {
  const purposeRef = useRef<HTMLInputElement>(null);
  const pathRef = useRef<HTMLInputElement>(null);
  const [errors, setErrors] = useState<Errors>({});

  useEffect(() => {
    purposeRef.current?.focus();
  }, []);

  function handleSubmit(data: FormData) {
    const purpose = readText(data, "purpose");
    const path = readText(data, "path");
    const selected = readText(data, "method");
    const method = METHODS.find((key) => key === selected) ?? "GET";
    const found = {
      purpose: validateText("目的", purpose, NAME_MAX_LENGTH),
      path: validatePath({ method, path }, endpoints),
    };
    setErrors(found);
    if (found.purpose) purposeRef.current?.focus();
    else if (found.path) pathRef.current?.focus();
    else
      onAdd({
        id: crypto.randomUUID(),
        method,
        path,
        purpose,
        pageIds: readPageIds(data, pages),
        responseExample: "{}",
      });
  }

  return (
    <AddForm label="APIを足す" onSubmit={handleSubmit} onCancel={onCancel}>
      <TextField
        ref={purposeRef}
        label="目的"
        name="purpose"
        error={errors.purpose}
      />
      <SelectField label="メソッド" name="method">
        {METHODS.map((method) => (
          <option key={method} value={method}>
            {method}
          </option>
        ))}
      </SelectField>
      <TextField
        ref={pathRef}
        label="パス（例：/reviews）"
        name="path"
        autoCapitalize="none"
        spellCheck={false}
        error={errors.path}
      />
      <PagesField pages={pages} />
    </AddForm>
  );
}
