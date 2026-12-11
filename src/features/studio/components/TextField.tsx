import { CircleAlert } from "lucide-react";
import { type ComponentProps, useId } from "react";

type TextFieldProps = Omit<ComponentProps<"input">, "id"> & {
  label: string;
  error?: string;
};

/** 1行の入力欄。エラーを欄の下に出す */
export function TextField({ label, error, ...props }: TextFieldProps) {
  const id = useId();
  const errorId = `${id}-error`;

  return (
    <div className="flex min-w-0 flex-col gap-2">
      <label htmlFor={id} className="text-body-sm font-bold">
        {label}
      </label>
      <input
        id={id}
        autoComplete="off"
        aria-required
        aria-invalid={error !== undefined}
        aria-describedby={error ? errorId : undefined}
        className="w-full min-w-0 border-2 bg-input px-3 py-2"
        {...props}
      />
      {error ? (
        <p
          id={errorId}
          role="alert"
          className="flex items-center gap-2 text-body-sm font-bold"
        >
          <CircleAlert className="size-5 shrink-0" aria-hidden />
          {error}
        </p>
      ) : null}
    </div>
  );
}
