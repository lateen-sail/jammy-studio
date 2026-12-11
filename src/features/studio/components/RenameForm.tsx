import { type SubmitEvent, useEffect, useRef, useState } from "react";

import { Button } from "@/components/my/action/Button";
import { TextField } from "@/features/studio/components/TextField";
import {
  NAME_MAX_LENGTH,
  validateText,
} from "@/features/studio/utils/validateText";

type RenameFormProps = {
  name: string;
  onRename: (name: string) => void;
  onCancel: () => void;
};

/** 項目の名前を変える入力欄 */
export function RenameForm({ name, onRename, onCancel }: RenameFormProps) {
  const fieldRef = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState(name);
  const [error, setError] = useState<string>();

  useEffect(() => {
    fieldRef.current?.select();
  }, []);

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = value.trim();
    const reason = validateText("名前", trimmed, NAME_MAX_LENGTH);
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
        label="名前"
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
