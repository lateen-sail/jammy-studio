import { Plus } from "lucide-react";
import {
  type ReactNode,
  type SubmitEvent,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";

import { Button } from "@/components/my/action/Button";
import { TextField } from "@/features/studio/components/TextField";
import { PAGE_KIND_LABELS } from "@/features/studio/utils/pageKinds";
import {
  NAME_MAX_LENGTH,
  validateText,
} from "@/features/studio/utils/validateText";
import type { PageItem } from "@/types/work";

type AddItemProps = {
  pages: PageItem[];
  onAdd: (item: PageItem) => void;
};

type Errors = { name?: string; purpose?: string };

type SelectFieldProps = {
  label: string;
  name: string;
  defaultValue?: string;
  children: ReactNode;
};

function SelectField({ label, children, ...props }: SelectFieldProps) {
  const id = useId();

  return (
    <div className="flex min-w-0 flex-col gap-2">
      <label htmlFor={id} className="text-body-sm font-bold">
        {label}
      </label>
      <select
        id={id}
        className="w-full min-w-0 border-2 bg-input px-3 py-2"
        {...props}
      >
        {children}
      </select>
    </div>
  );
}

function readText(data: FormData, name: string) {
  const value = data.get(name);
  return typeof value === "string" ? value.trim() : "";
}

function readKind(data: FormData): PageItem["kind"] {
  const value = readText(data, "kind");
  return value === "list" || value === "external" ? value : "page";
}

type AddFormProps = AddItemProps & { onCancel: () => void };

function AddForm({ pages, onAdd, onCancel }: AddFormProps) {
  const nameRef = useRef<HTMLInputElement>(null);
  const purposeRef = useRef<HTMLInputElement>(null);
  const [errors, setErrors] = useState<Errors>({});

  useEffect(() => {
    nameRef.current?.focus();
  }, []);

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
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
    <form
      noValidate
      aria-label="画面を足す"
      onSubmit={handleSubmit}
      className="flex flex-col gap-4 border-2 border-dashed p-4 md:p-6"
    >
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

/** 画面を手で足す */
export function AddItem({ pages, onAdd }: AddItemProps) {
  const [isOpen, setIsOpen] = useState(false);
  const openRef = useRef<HTMLButtonElement>(null);
  const shouldFocusRef = useRef(false);

  // 入力欄を閉じたら、開いたボタンへフォーカスを戻す
  useEffect(() => {
    if (!isOpen && shouldFocusRef.current) openRef.current?.focus();
    shouldFocusRef.current = isOpen;
  }, [isOpen]);

  if (isOpen)
    return (
      <AddForm
        pages={pages}
        onAdd={(item) => {
          onAdd(item);
          setIsOpen(false);
        }}
        onCancel={() => {
          setIsOpen(false);
        }}
      />
    );
  return (
    <Button
      ref={openRef}
      variant="line"
      icon={Plus}
      className="w-full border-dashed"
      onClick={() => {
        setIsOpen(true);
      }}
    >
      画面を足す
    </Button>
  );
}
