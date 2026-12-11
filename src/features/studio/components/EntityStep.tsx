import { AddEntityForm } from "@/features/studio/components/AddEntityForm";
import { AddItem } from "@/features/studio/components/AddItem";
import { EntityView } from "@/features/studio/components/EntityView";
import {
  ProposalStep,
  type StepProps,
} from "@/features/studio/components/ProposalStep";

/** ジェニティのステップ */
export function EntityStep(props: StepProps) {
  const pages = props.work.proposals.mappy?.items ?? [];

  return (
    <ProposalStep {...props} jammy="jenity" label="データの提案">
      {({ onAdd, ...editor }) => (
        <>
          <EntityView {...editor} pages={pages} />
          <AddItem label="テーブルを足す">
            {(close) => (
              <AddEntityForm
                entities={editor.items}
                pages={pages}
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
