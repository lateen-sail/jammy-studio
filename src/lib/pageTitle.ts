/** 画面の名前に、アプリの名前を添えたタブの名前 */
export function pageTitle(name: string) {
  return { meta: [{ title: `${name} | Jammy Studio` }] };
}
