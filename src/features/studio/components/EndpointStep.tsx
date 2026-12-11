import { AddEndpointForm } from "@/features/studio/components/AddEndpointForm";
import { AddItem } from "@/features/studio/components/AddItem";
import { EndpointView } from "@/features/studio/components/EndpointView";
import {
  ProposalStep,
  type StepProps,
} from "@/features/studio/components/ProposalStep";

/** アールビーのステップ */
export function EndpointStep(props: StepProps) {
  const pages = props.work.proposals.mappy?.items ?? [];

  return (
    <ProposalStep {...props} jammy="rb" label="APIの提案">
      {({ onAdd, ...editor }) => (
        <>
          <EndpointView {...editor} pages={pages} />
          <AddItem label="APIを足す">
            {(close) => (
              <AddEndpointForm
                endpoints={editor.items}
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
