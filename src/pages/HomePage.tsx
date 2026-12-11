import { HomeHero } from "@/features/home/components/HomeHero";
import { HomeIdea } from "@/features/home/components/HomeIdea";
import { HomeJammies } from "@/features/home/components/HomeJammies";
import { IdeaField } from "@/features/works/components/IdeaField";
import { useCreateWork } from "@/features/works/hooks/useCreateWork";

/** ホーム */
export function HomePage() {
  const { create, isCreating, hasFailed } = useCreateWork();

  return (
    <>
      <section className="grid border-b-2 lg:grid-cols-[7fr_5fr]">
        <HomeHero />
        <HomeIdea>
          <IdeaField
            onSubmit={(idea) => void create(idea)}
            submitting={isCreating}
          />
          {hasFailed ? (
            <p role="alert" className="mt-4 text-body-sm font-bold">
              保存できませんでした。入力内容は残っています。時間をおいて、もう一度お試しください。
            </p>
          ) : null}
        </HomeIdea>
      </section>
      <HomeJammies />
    </>
  );
}
