// A small OOXML document with visible, editable two-column tables. No hidden credential fields.
const xml = (s) =>
  String(s ?? "")
    .replace(/[\x00-\x08\x0B-\x0C\x0E-\x1F]/g, "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
const fields = {
  category: "分类",
  name: "预设名称",
  provider: "服务厂商",
  baseUrl: "API 地址",
  apiKey: "API 密钥",
  defaultModel: "默认模型",
  voice: "音色 ID",
  group: "自定义分组",
  note: "备注",
};
export async function word(Zip, { docx, rows, full, file }) {
  if (docx === "read") {
    if (file.size > 8 * 1024 * 1024) throw Error("请选择小于 8 MB 的方案文档。");
    const input = await Zip.loadAsync(await file.arrayBuffer());
    const body = input.file("word/document.xml");
    if (!body || body._data.uncompressedSize > 12 * 1024 * 1024) throw Error("没有找到 Word 方案表格。");
    return body.async("string");
  }
  const z = new Zip();
  const head = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  z.file(
    "[Content_Types].xml",
    head +
      '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>',
  );
  z.file(
    "_rels/.rels",
    head +
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>',
  );
  const p = (v, size = 22) =>
    `<w:p><w:r><w:rPr><w:color w:val="244777"/><w:sz w:val="${size}"/></w:rPr><w:t xml:space="preserve">${xml(v).replaceAll("\n", '</w:t><w:br/><w:t xml:space="preserve">')}</w:t></w:r></w:p>`;
  let doc =
    p("yumo站    /    我的 API 库", 38) +
    p(full ? "个人备份 · 包含明文密钥，请勿分享" : "未导出密钥 · 分享前请检查地址和备注是否含敏感信息");
  for (const [i, r] of rows.entries()) {
    doc +=
      p(String(i + 1).padStart(2, "0") + "   " + (r.category || "模型") + " API", 28) +
      '<w:tbl><w:tblPr><w:tblW w:w="8800" w:type="dxa"/></w:tblPr><w:tblGrid><w:gridCol w:w="2150"/><w:gridCol w:w="6650"/></w:tblGrid>';
    for (const [k, title] of Object.entries(fields)) {
      const value = k === "apiKey" && !full ? "" : r[k];
      doc +=
        '<w:tr><w:tc><w:tcPr><w:shd w:fill="E3EDFF"/></w:tcPr>' +
        p(title) +
        "</w:tc><w:tc>" +
        p(value) +
        "</w:tc></w:tr>";
    }
    doc += "</w:tbl>" + p("");
  }
  z.file(
    "word/document.xml",
    head +
      '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>' +
      doc +
      "</w:body></w:document>",
  );
  return z.generateAsync({ type: "arraybuffer", compression: "DEFLATE" });
}
export function parseTables(s) {
  const doc = new DOMParser().parseFromString(s, "application/xml");
  if (doc.querySelector("parsererror") || doc.doctype) throw Error("无效的 Word 文档");
  const el = (n, key) => Array.from(n.getElementsByTagNameNS("*", key));
  const result = [];
  for (const table of el(doc, "tbl")) {
    const row = {};
    for (const tr of el(table, "tr")) {
      const [label, v] = el(tr, "tc").map((cell) =>
        el(cell, "p")
          .map((p) =>
            el(p, "t")
              .map((t) => t.textContent)
              .join(""),
          )
          .join("\n"),
      );
      const k = Object.keys(fields).find((key) => fields[key] === label?.trim());
      if (k) row[k] = v || "";
    }
    if (row.name && ["模型", "语音", "图像"].includes(row.category)) result.push(row);
  }
  return result;
}
