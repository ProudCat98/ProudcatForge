import { readdirSync, readFileSync, realpathSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { join, sep } from 'node:path';
import Ajv from 'ajv';
import { parseDocument } from 'yaml';
import { checkReferences } from './check-references.mjs';

const schemaFile = 'catalog/skills.schema.json';
const catalogFile = 'catalog/skills.json';
const readmeFile = 'README.md';
const metadataFields = ['version', 'category', 'tags', 'agents', 'status'];

function readText(root, file, boundary) {
  const target = join(root, file);
  try {
    if (boundary && !realpathSync(target).startsWith(realpathSync(boundary) + sep)) {
      throw new Error(`${file} — 指向 Skill 外部。请将文件加入该 Skill。`);
    }
    return readFileSync(target, 'utf8');
  } catch (error) {
    if (!error.code) throw error;
    throw new Error(`${file} — 无法读取文件 (${error.code})。请检查路径和访问权限。`);
  }
}

function readObject(source, file) {
  try {
    const value = JSON.parse(source);
    if (value === null || Array.isArray(value) || typeof value !== 'object') throw new Error('顶层必须为对象');
    return value;
  } catch (error) {
    throw new Error(`${file} — JSON 无效 (${error.message})。请提供合法的 JSON 对象。`);
  }
}

function readFrontmatter(source, file) {
  const lines = source.replace(/^\uFEFF/, '').split(/\r?\n/);
  const end = lines.findIndex((line, index) => index > 0 && /^---[ \t]*$/.test(line));
  if (!/^---[ \t]*$/.test(lines[0]) || end < 0) {
    throw new Error(`${file} — 缺少 YAML Frontmatter。请在文件开头用两行 --- 包围 name 和 description。`);
  }
  const document = parseDocument(lines.slice(1, end).join('\n'));
  try {
    if (document.errors.length || document.warnings.length) throw document.errors[0] ?? document.warnings[0];
    const value = document.toJS();
    if (!value || Array.isArray(value) || typeof value !== 'object') throw new Error('顶层必须为映射');
    return { metadata: value, body: lines.slice(end + 1).join('\n') };
  } catch (error) {
    throw new Error(`${file} — YAML Frontmatter 无效 (${error.message})。请检查 YAML 语法与键名。`);
  }
}

function fieldHint(field, schema, error) {
  const allowed = schema.definitions.skill.properties[field]?.enum;
  if (allowed) return `请选择 ${allowed.join('、')} 之一。`;
  switch (field) {
    case 'version': return '请使用完整的 SemVer 版本号，例如 0.1.0。';
    case 'description': return '请填写非空描述并说明用途和触发条件，最多 1024 字符。';
    case 'name': return '请使用最多 64 字符的英文小写 kebab-case 名称。';
    case 'tags':
    case 'agents': return '请使用字符串数组，每个元素填写非空字符串。';
    case 'path': return '请使用 skills/<name> 形式的相对路径。';
    default: return `请对照 ${schemaFile} 修正字段 (${error.message})。`;
  }
}

function loadSchema(root) {
  const schema = readObject(readText(root, schemaFile), schemaFile);
  try {
    const ajv = new Ajv({ allErrors: true });
    ajv.addSchema(schema, 'forge');
    return { schema, checkItem: ajv.getSchema('forge#/definitions/skill'), checkCatalog: ajv.getSchema('forge') };
  } catch (error) {
    throw new Error(`${schemaFile} — Schema 无效。请修正 JSON Schema (${error.message})。`);
  }
}

function scanSkills(root, { schema, checkItem, checkCatalog }) {
  const errors = [];
  const names = new Map();
  const skills = [];
  let entries;
  try {
    entries = readdirSync(join(root, 'skills'), { withFileTypes: true });
  } catch (error) {
    throw new Error(`skills/ — 无法扫描分发目录 (${error.code})。请创建或修复 skills/。`);
  }
  for (const entry of entries) {
    if (entry.isFile()) continue;
    const path = `skills/${entry.name}`;
    if (!entry.isDirectory()) {
      errors.push(`${path} — Skill 目录必须是本仓库内的独立目录。请检查文件类型。`);
      continue;
    }
    const skillFile = `${path}/SKILL.md`;
    const metaFile = `${path}/skill.json`;
    try {
      const directory = join(root, path);
      const { metadata, body } = readFrontmatter(readText(root, skillFile, directory), skillFile);
      const { name, description } = metadata;
      if (typeof name === 'string' && typeof description === 'string' && !body.trim()) {
        errors.push(`${skillFile} — 正文为空。请在 Frontmatter 后补充执行步骤和预期输出。`);
      }
      if (typeof name === 'string') {
        if (names.has(name)) {
          errors.push(`${skillFile} — name “${name}” 与 ${names.get(name)} 重复。请为每个 Skill 选择唯一名称。`);
        }
        names.set(name, skillFile);
        if (entry.name !== name) {
          errors.push(`${skillFile} — name “${name}” 与目录名 “${entry.name}” 不一致。请统一为同一 kebab-case 名称。`);
        }
      }
      const meta = readObject(readText(root, metaFile, directory), metaFile);
      for (const field of ['name', 'description', 'path']) {
        if (Object.hasOwn(meta, field)) {
          errors.push(`${metaFile} — ${field} 是派生字段。请删除它并从 Frontmatter 或目录维护。`);
        }
      }
      const skill = { name, description };
      for (const field of metadataFields) skill[field] = meta[field];
      skill.path = path;
      if (!checkItem(skill)) {
        for (const error of checkItem.errors) {
          const field = error.params.missingProperty ?? error.instancePath.split('/')[1];
          const file = metadataFields.includes(field) ? metaFile : skillFile;
          errors.push(`${file} — ${field} 无效。${fieldHint(field, schema, error)}`);
        }
      }
      checkReferences(root, directory, errors);
      skills.push(skill);
    } catch (error) {
      errors.push(error.message);
    }
  }
  if (errors.length) throw new Error(errors.join('\n'));
  skills.sort((a, b) => a.name < b.name ? -1 : a.name > b.name ? 1 : 0);
  const catalog = { schemaVersion: 1, skills };
  if (!checkCatalog(catalog)) {
    throw new Error(`${schemaFile} — 生成的 Catalog 未通过 Schema 校验。请核对 Schema 和源数据 (${JSON.stringify(checkCatalog.errors)})。`);
  }
  return catalog;
}

function updateReadme(source, skills) {
  const start = '<!-- skills:start -->';
  const end = '<!-- skills:end -->';
  const openings = [...source.matchAll(/^<!-- skills:start -->\r?$/gm)];
  const closings = [...source.matchAll(/^<!-- skills:end -->\r?$/gm)];
  if (openings.length !== 1 || closings.length !== 1 || closings[0].index <= openings[0].index) {
    throw new Error(`README.md — 请在 Skill 列表两端各放置一行唯一的 ${start} 和 ${end}，供生成器定位。`);
  }
  const table = ['| Skill | 用途与触发条件 | 版本 | 分类 | 状态 |', '| --- | --- | --- | --- | --- |'];
  for (const { name, path, description, version, category, status } of skills) {
    const cell = description.replace(/\s+/g, ' ').trim().replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('\\', '\\\\').replaceAll('|', '\\|');
    table.push(`| [${name}](${path}/SKILL.md) | ${cell} | ${version} | ${category} | ${status} |`);
  }
  // Only replace the delimited block, preserving all bytes outside it.
  const startOffset = openings[0].index + start.length;
  const endOffset = closings[0].index;
  const newline = source.startsWith('\r\n', startOffset) ? '\r\n' : '\n';
  return source.slice(0, startOffset) + ['', '', ...table, '', ''].join(newline) + source.slice(endOffset);
}

function replaceFile(file, content) {
  const temporary = `${file}.${randomUUID()}.tmp`;
  try {
    writeFileSync(temporary, content, { flag: 'wx' });
    renameSync(temporary, file);
  } finally {
    rmSync(temporary, { force: true });
  }
}

export function runCatalog(project, { check }) {
  const root = realpathSync(project);
  const validators = loadSchema(root);
  const catalog = scanSkills(root, validators);
  const readme = readText(root, readmeFile);
  const expectedReadme = updateReadme(readme, catalog.skills);
  const expectedCatalog = JSON.stringify(catalog, null, 2) + '\n';
  let existing;
  try {
    existing = readFileSync(join(root, catalogFile), 'utf8');
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
  const changes = [];
  if (existing !== expectedCatalog) changes.push([catalogFile, expectedCatalog]);
  if (readme !== expectedReadme) changes.push([readmeFile, expectedReadme]);
  if (check && changes.length) {
    const stale = changes.map(([file]) => file).join('、');
    throw new Error(`${stale} — 与实际 Skill 不一致。请运行 npm run catalog:build 并提交生成结果。`);
  }
  for (const [file, content] of changes) replaceFile(join(root, file), content);
  return catalog.skills.length;
}
