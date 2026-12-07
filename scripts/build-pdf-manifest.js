const fs = require("node:fs");
const path = require("node:path");

const pdfDirectory = path.join(__dirname, "..", "pdfs");
const outputFile = path.join(__dirname, "..", "pdfs.json");

function findPdfs(directory) {
  return fs.readdirSync(directory, { withFileTypes: true })
    .sort((left, right) => left.name.localeCompare(right.name))
    .flatMap((entry) => {
      const fullPath = path.join(directory, entry.name);
      if (entry.isDirectory()) return findPdfs(fullPath);
      if (!entry.isFile() || !entry.name.toLowerCase().endsWith(".pdf")) return [];
      const relativePath = path.relative(path.join(__dirname, ".."), fullPath).split(path.sep).join("/");
      return [{ title: path.basename(entry.name, path.extname(entry.name)), file: relativePath }];
    });
}

if (!fs.existsSync(pdfDirectory)) {
  throw new Error("Der Ordner pdfs/ fehlt.");
}

fs.writeFileSync(outputFile, `${JSON.stringify(findPdfs(pdfDirectory), null, 2)}\n`);
