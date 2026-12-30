// O desafio proíbe back-end próprio: este script falha se houver código de servidor.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const problems = [];

function walk(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) {
      walk(path);
      continue;
    }
    if (/^route\.(t|j)sx?$/.test(name)) {
      problems.push(`${path}: Route Handler (API) não é permitido`);
    }
    // Segredos nunca entram no código do navegador (o bundle é público).
    if (/security[_-]?key/i.test(content)) {
      problems.push(`${path}: referência a "security_key" (segredo) no front-end`);
    }
    if (/\.(t|j)sx?$/.test(name)) {
      const content = readFileSync(path, "utf8");
      if (/["']use server["']/.test(content)) {
        problems.push(`${path}: Server Action ("use server") não é permitida`);
      }
    }
  }
}

walk("src");

if (problems.length > 0) {
  console.error("Código de servidor encontrado:\n" + problems.map((p) => ` - ${p}`).join("\n"));
  process.exit(1);
}
console.log("OK: nenhum código de servidor encontrado.");
