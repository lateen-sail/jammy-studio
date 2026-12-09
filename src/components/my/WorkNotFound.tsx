import { Link } from "@tanstack/react-router";

/** スタジオと設計書で、URL の作品がこのブラウザに保存されていないときの表示 */
export function WorkNotFound() {
  return (
    <>
      <h1>作品が見つかりません</h1>
      <p>
        作品はこのブラウザにだけ保存されます。ほかのブラウザで作った作品や、消した作品は開けません。
      </p>
      <Link to="/works">作品の一覧へ</Link>
    </>
  );
}
