type DownloadFile = {
  name: string;
  /** MIME タイプ */
  type: string;
  text: string;
};

/** 文をファイルにして、ダウンロードする */
export function downloadFile({ name, type, text }: DownloadFile) {
  const url = URL.createObjectURL(
    new Blob([text], { type: `${type};charset=utf-8` }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  // ブラウザが読み始める前に消さない
  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);
}
