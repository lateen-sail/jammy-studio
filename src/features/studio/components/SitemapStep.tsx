import { AddItem } from "@/features/studio/components/AddItem";
import { AddPageForm } from "@/features/studio/components/AddPageForm";
import {
  ProposalStep,
  type StepProps,
} from "@/features/studio/components/ProposalStep";
import { SitemapView } from "@/features/studio/components/SitemapView";

/** マッピーのステップ */
export function SitemapStep(props: StepProps) {
  return (
    <ProposalStep {...props} jammy="mappy" label="画面の提案">
      {({ onAdd, ...editor }) => (
        <>
          <SitemapView {...editor} />
          <AddItem label="画面を足す">
            {(close) => (
              <AddPageForm
                pages={editor.items}
                onAdd={(item) => {
                  onAdd(item);
                  close();
                }}
                onCancel={close}
              />
            )}
          </AddItem>
        </>
      )}
    </ProposalStep>
  );
}
