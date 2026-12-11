import { WorksCover } from "@/features/works/components/WorksCover";
import { WorksList } from "@/features/works/components/WorksList";

/** 作品の一覧 */
export function WorksPage() {
  return (
    <>
      <WorksCover />
      <WorksList />
    </>
  );
}
