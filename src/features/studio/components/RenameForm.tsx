import { type SubmitEvent, useEffect, useRef, useState } from "react";

import { Button } from "@/components/my/action/Button";
import { TextField } from "@/features/studio/components/TextField";
import {
  NAME_MAX_LENGTH,
  validateText,
} from "@/features/studio/utils/validateText";

export type NameField = {
  label: string;
  /** 入力できない理由を返す。できるときは undefined を返す */
  validate: (name: string) => string | undefined;
};

const NAME_FIELD: NameField = {
  label: "名前",
  validate: (name) => validateText("名前", name, NAME_MAX_LENGTH),
};

type RenameFormProps = {
  name: string;
  field?: NameField;
  onRename: (name: string) => void;
  onCancel: () => void;
};

/** 項目の名前を変える入力欄 */
export function RenameForm({
  name,
  field = NAME_FIELD,
  onRename,
  onCancel,
}: RenameFormProps) {
  const fieldRef = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState(name);
  const [error, setError] = useState<string>();

  useEffect(() => {
    fieldRef.current?.select();
  }, []);

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = value.trim();
    const reason = field.validate(trimmed);
    setError(reason);
    if (reason) fieldRef.current?.focus();
    else onRename(trimmed);
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className="flex min-w-0 flex-1 flex-col gap-3"
    >
      <TextField
        ref={fieldRef}
        label={field.label}
        autoCapitalize="none"
        value={value}
        error={error}
        onKeyDown={(event) => {
          // 変換の取り消しの Escape では、やめない
          if (event.key === "Escape" && !event.nativeEvent.isComposing)
            onCancel();
        }}
        onChange={(event) => {
          setValue(event.target.value);
          setError(undefined);
        }}
      />
      <div className="flex flex-wrap gap-2">
        <Button variant="line" type="submit">
          保存する
        </Button>
        <Button variant="line" onClick={onCancel}>
          やめる
        </Button>
      </div>
    </form>
  );
}
