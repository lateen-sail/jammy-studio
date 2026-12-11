import { Plus } from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";

import { Button } from "@/components/my/action/Button";

type AddItemProps = {
  label: string;
  /** 入力欄。close で閉じる */
  children: (close: () => void) => ReactNode;
};

/** 押すと、項目を手で足す入力欄が開くボタン */
export function AddItem({ label, children }: AddItemProps) {
  const [isOpen, setIsOpen] = useState(false);
  const openRef = useRef<HTMLButtonElement>(null);
  const shouldFocusRef = useRef(false);

  // 入力欄を閉じたら、開いたボタンへフォーカスを戻す
  useEffect(() => {
    if (!isOpen && shouldFocusRef.current) openRef.current?.focus();
    shouldFocusRef.current = isOpen;
  }, [isOpen]);

  if (isOpen)
    return children(() => {
      setIsOpen(false);
    });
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
      {label}
    </Button>
  );
}
