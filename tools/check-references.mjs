import { existsSync, readdirSync, readFileSync, realpathSync, statSync } from 'node:fs';
import { createRequire, stripTypeScriptTypes } from 'node:module';
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { parse } from 'acorn';
import { marked } from 'marked';

function outside(root, file) {
  const path = relative(root, file);
  return path === '..' || path.startsWith('..' + sep) || isAbsolute(path);
}

// Markdown links resolve beside the document. Inline resource paths are
// portable names such as scripts/check.mjs, relative to the Skill root.
function markdownReferences(source) {
  const references = [];
  const body = source.replace(/^\uFEFF?---[ \t]*\r?\n[\s\S]*?\n---[ \t]*(?:\r?\n|$)/, '');
  marked.walkTokens(marked.lexer(body), (token) => {
    if (token.type === 'link' || token.type === 'image') {
      references.push({ path: token.href, url: true });
    } else if (token.type === 'codespan' && /^(references|scripts|assets|agents)\/[^<>{}*\s]+$/.test(token.text)) {
      references.push({ path: token.text, fromRoot: true });
    } else if (token.type === 'codespan') {
      const command = /^(?:node|python3?|bash|sh)\s+((?:\.\/)?scripts\/[\w./-]+)(?:\s|$)/.exec(token.text);
      if (command) references.push({ path: command[1], fromRoot: true, fileOnly: true });
    }
  });
  return references;
}

function* syntaxNodes(node) {
  if (!node || typeof node !== 'object') return;
  if (node.type) yield node;
  for (const value of Object.values(node)) yield* syntaxNodes(value);
}

// Collect static module specifiers and resources explicitly rooted at the
// script URL. Reading the syntax tree avoids interpreting examples as imports.
function scriptReferences(source, file) {
  const js = /\.[cm]?ts$/.test(file) ? stripTypeScriptTypes(source, { mode: 'transform' }) : source;
  const tree = parse(js, {
    ecmaVersion: 'latest', sourceType: 'script',
    allowImportExportEverywhere: true, allowReturnOutsideFunction: true, allowAwaitOutsideFunction: true,
  });
  const references = [];
  for (const node of syntaxNodes(tree)) {
    const commonJS = node.type === 'CallExpression' && node.callee.name === 'require';
    const specifier = commonJS ? node.arguments[0]?.value : node.source?.value;
    if (typeof specifier === 'string' && /^\.{1,2}\//.test(specifier)) {
      references.push({ path: specifier, commonJS, url: !commonJS, fileOnly: true });
    }
    if (node.type !== 'NewExpression' || node.callee.name !== 'URL') continue;
    const [resource, base] = node.arguments;
    if (typeof resource?.value === 'string' && base?.property?.name === 'url' &&
        base.object?.meta?.name === 'import' && base.object.property?.name === 'meta') {
      references.push({ path: resource.value, url: true });
    }
  }
  return references;
}

export function checkReferences(projectRoot, directory, errors) {
  const root = realpathSync(directory);
  for (const entry of readdirSync(directory, { recursive: true, withFileTypes: true })) {
    const file = join(entry.parentPath, entry.name);
    const display = relative(projectRoot, file);
    if (entry.isSymbolicLink() && (!existsSync(file) || outside(root, realpathSync(file)))) {
      errors.push(`${display} — 符号链接无效或指向 Skill 外部。请将资源随 Skill 分发。`);
      continue;
    }
    if (!entry.isFile()) continue;
    const markdown = /\.md$/i.test(file);
    const script = relative(root, file).startsWith('scripts' + sep) && /\.[cm]?[jt]s$/.test(file);
    if (!markdown && !script) continue;
    const source = readFileSync(file, 'utf8');
    let references;
    try {
      references = markdown ? markdownReferences(source) : scriptReferences(source, file);
    } catch (error) {
      errors.push(`${display} — 无法解析引用。请检查文件语法 (${error.message})。`);
      continue;
    }
    for (const ref of references) {
      let target = ref.path;
      if (ref.url) {
        if (/^[a-z][a-z0-9+.-]*:/i.test(target) && !/^(?:file:|[a-z]:[\\/])/i.test(target)) continue;
        if (target.startsWith('//')) continue;
        try {
          target = decodeURIComponent(target.split(/[?#]/, 1)[0]);
        } catch {
          errors.push(`${display} — 引用 ${ref.path} 的 URL 编码无效。请修正链接。`);
          continue;
        }
      }
      if (!target) continue;
      let path = resolve(ref.fromRoot ? root : dirname(file), target);
      if (outside(root, path) || /^(?:file:|~[\\/]|[a-z]:[\\/])/i.test(target)) {
        errors.push(`${display} — 引用 ${ref.path} 指向 Skill 外部。请改用随 Skill 分发的相对路径。`);
        continue;
      }
      if (ref.commonJS) {
        try {
          path = createRequire(file).resolve(target);
        } catch {
          errors.push(`${display} — 无法解析 CommonJS 模块 ${ref.path}。请检查模块路径与入口。`);
          continue;
        }
      }
      if (!existsSync(path) || outside(root, realpathSync(path)) || (ref.fileOnly && !statSync(path).isFile())) {
        errors.push(`${display} — 找不到 Skill 内的引用目标 ${ref.path}。请修正路径或补齐文件。`);
      }
    }
  }
}
