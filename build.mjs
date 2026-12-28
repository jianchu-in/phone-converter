import { mkdir, copyFile } from "node:fs/promises";
await mkdir("dist", { recursive: true });
for (const path of "admin.html admin.js index.html main.js guide.js ui.js mine.js vault.js inbox.js feedback.js worker.js nuo-files.mjs nuo-accounts.mjs nuo-recovery.html nuo-recovery.js float-history.mjs sully.mjs transfer.mjs formats.mjs word.mjs style.css brand.svg phone.svg miyou.svg icon-180.png icon-192.png icon-512.png manifest.webmanifest".split(
  " ",
))
  await copyFile(path, "dist/" + path);
