import type { ReactNode } from "react";

import { Button } from "@/components/my/action/Button";

type AddFormProps = {
  label: string;
  onSubmit: (data: FormData) => void;
  onCancel: () => void;
  children: ReactNode;
};

/** 項目を足す入力欄の枠 */
export function AddForm({ label, onSubmit, onCancel, children }: AddFormProps) {
  return (
    <form
      noValidate
      aria-label={label}
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit(new FormData(event.currentTarget));
      }}
      className="flex flex-col gap-4 border-2 border-dashed p-4 md:p-6"
    >
      {children}
      <div className="flex flex-wrap gap-2">
        <Button variant="line" type="submit">
          足す
        </Button>
        <Button variant="line" onClick={onCancel}>
          やめる
        </Button>
      </div>
    </form>
  );
}
