import { type ReactNode, useId } from "react";

type SelectFieldProps = {
  label: string;
  name: string;
  defaultValue?: string;
  children: ReactNode;
};

/** 1つを選ぶ欄 */
export function SelectField({ label, children, ...props }: SelectFieldProps) {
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
