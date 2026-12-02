import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import Ajv from 'ajv';

const repo = fileURLToPath(new URL('../', import.meta.url));
const build = 'build-catalog.mjs';
const validate = 'validate-skills.mjs';
const catalog = 'catalog/skills.json';
const metadata = {
  version: '1.2.3-beta.1+test.5',
  category: 'development',
  tags: ['fixture'],
  agents: ['codex'],
  status: 'experimental',
};
const description = 'Check a fixture when testing Skill discovery.';

async function workspace(t) {
  const root = await mkdtemp(join(tmpdir(), 'proudcat-forge-test-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  await mkdir(join(root, 'skills'));
  await mkdir(join(root, 'catalog'));
  await cp(join(repo, 'catalog/skills.schema.json'), join(root, 'catalog/skills.schema.json'));
  await writeFile(join(root, 'README.md'), '# Fixture\n\n<!-- skills:start -->\n<!-- skills:end -->\n\nEnd.\n');
  return root;
}

function instructions(name) {
  return `---\nname: ${name}\ndescription: >-\n  Check a fixture when\n  testing Skill discovery.\n---\n\n# Test skill\n`;
}

async function skill(root, name = 'sample-skill') {
  const dir = join(root, 'skills', name);
  await mkdir(dir);
  await writeFile(join(dir, 'SKILL.md'), instructions(name));
  await writeFile(join(dir, 'skill.json'), JSON.stringify(metadata));
  return dir;
}

function run(root, script, ...args) {
  const result = spawnSync(process.execPath, [join(repo, 'tools', script), ...args], {
    cwd: root, encoding: 'utf8', timeout: 15_000,
  });
  if (result.error) throw result.error;
  assert.equal(result.signal, null, `Process killed by ${result.signal}`);
  return { status: result.status, output: result.stdout + result.stderr };
}

function success(result) {
  assert.equal(result.status, 0, result.output);
}

function failure(result, ...details) {
  assert.notEqual(result.status, 0, result.output);
  for (const detail of details) assert.match(result.output, detail);
}

test('the published schema accepts optional extensions and checks its required interface', async () => {
  const schema = JSON.parse(await readFile(join(repo, 'catalog/skills.schema.json'), 'utf8'));
  const conforms = new Ajv().compile(schema);
  const entry = { name: 'sample-skill', description, ...metadata, path: 'skills/sample-skill' };
  assert.equal(conforms({
    schemaVersion: 1, extension: {}, skills: [{ ...entry, extension: true }],
  }), true);
  assert.equal(conforms({ schemaVersion: 2, skills: [entry] }), false);
  assert.equal(conforms({ schemaVersion: 1 }), false);
  for (const key of Object.keys(entry)) {
    const incomplete = { ...entry };
    delete incomplete[key];
    assert.equal(conforms({ schemaVersion: 1, skills: [incomplete] }), false, key);
  }
});

test('build discovers only distributable Skills, folds YAML, and produces sorted, stable output', async (t) => {
  const root = await workspace(t);
  const zeta = await skill(root, 'zeta');
  await skill(root, 'alpha');
  await cp(zeta, join(root, 'templates/skill-template'), { recursive: true });
  await writeFile(join(root, 'skills/README.md'), '# Documentation\n');
  await mkdir(join(zeta, 'references'));
  await writeFile(join(zeta, 'references/usage.md'), '[Section](#usage)\n');
  await writeFile(join(zeta, 'SKILL.md'), instructions('zeta') + '[Usage](references/usage.md)\n');

  success(run(root, build));
  const first = await readFile(join(root, catalog), 'utf8');
  assert.deepEqual(JSON.parse(first), {
    schemaVersion: 1,
    skills: ['alpha', 'zeta'].map(name => ({ name, description, ...metadata, path: `skills/${name}` })),
  });
  const readme = await readFile(join(root, 'README.md'), 'utf8');
  assert.match(readme, /alpha[\s\S]*zeta/);
  assert.ok(readme.startsWith('# Fixture\n\n<!-- skills:start -->'));
  assert.ok(readme.endsWith('<!-- skills:end -->\n\nEnd.\n'));
  success(run(root, build));
  assert.equal(await readFile(join(root, catalog), 'utf8'), first);
  assert.equal(await readFile(join(root, 'README.md'), 'utf8'), readme);
  success(run(root, build, '--check'));
  const result = run(root, validate);
  success(result);
  assert.match(result.output, /Total Skills:\s*2/);
  assert.match(result.output, /Result:\s*PASSED/);
});

const invalidFiles = [
  ['missing SKILL.md', 'SKILL.md', null, /SKILL\.md/],
  ['missing skill.json', 'skill.json', null, /skill\.json/],
  ['invalid frontmatter', 'SKILL.md', '---\nname: [\n---\n', /SKILL\.md/],
  ['missing description', 'SKILL.md', '---\nname: sample-skill\n---\n', /description/i],
  ['missing instruction body', 'SKILL.md', '---\nname: sample-skill\ndescription: Run the sample workflow on request.\n---\n\n  \n', /正文|body|instructions/i],
  ['invalid name', 'SKILL.md', instructions('Sample_Skill'), /name|命名|名称/i],
  ['name differs from directory', 'SKILL.md', instructions('renamed-skill'), /name|目录/i],
  ['malformed metadata JSON', 'skill.json', '{', /skill\.json/],
];
for (const [title, file, contents, reason] of invalidFiles) {
  test(title, async (t) => {
    const root = await workspace(t);
    const dir = await skill(root);
    const path = join(dir, file);
    if (contents === null) await rm(path);
    else await writeFile(path, contents);
    failure(run(root, validate), /sample-skill/, reason);
  });
}

for (const [field, value] of [
  ['version', '1.02.3'], ['version', '1.2.3-01'], ['category', 'unknown'],
  ['tags', ['valid', 2]], ['agents', 'codex'], ['status', 'ready'],
]) {
  test(`rejects invalid ${field} value ${JSON.stringify(value)}`, async (t) => {
    const root = await workspace(t);
    const dir = await skill(root);
    await writeFile(join(dir, 'skill.json'), JSON.stringify({ ...metadata, [field]: value }));
    failure(run(root, validate), /sample-skill/, /skill\.json/, new RegExp(field, 'i'));
  });
}

test('duplicate declared names are diagnosed independently of directory mismatches', async (t) => {
  const root = await workspace(t);
  await skill(root);
  const dir = await skill(root, 'second-skill');
  await writeFile(join(dir, 'SKILL.md'), instructions('sample-skill'));
  failure(run(root, validate), /sample-skill/, /重复|duplicate/i);
});

test('reports broken links in referenced Markdown and missing local script imports', async (t) => {
  const root = await workspace(t);
  const dir = await skill(root);
  await mkdir(join(dir, 'references'));
  await mkdir(join(dir, 'scripts'));
  await writeFile(join(dir, 'SKILL.md'), instructions('sample-skill') + '[Guide](references/guide.md)\n');
  await writeFile(join(dir, 'references/guide.md'), '[Usage](gone.md)\n');
  await writeFile(join(dir, 'scripts/run.mjs'), "import './gone.mjs';\n");
  failure(run(root, validate), /guide\.md/, /gone\.md/, /run\.mjs/, /gone\.mjs/);
});

test('rejects a link to an existing file outside the distributable Skill', async (t) => {
  const root = await workspace(t);
  const dir = await skill(root);
  await writeFile(join(dir, 'SKILL.md'), instructions('sample-skill') + '[Repo](../../README.md)\n');
  failure(run(root, validate), /SKILL\.md/, /README\.md/);
});

test('script validation checks command entry points and real imports, ignoring examples inside JS strings and comments', async (t) => {
  const root = await workspace(t);
  const dir = await skill(root);
  const script = join(dir, 'scripts/run.mjs');
  await mkdir(join(dir, 'scripts/helpers'), { recursive: true });
  await writeFile(script, [
    "// import './missing-comment.mjs';",
    `const example = "import './missing-example.mjs'";`,
  ].join('\n'));
  await writeFile(join(dir, 'SKILL.md'), instructions('sample-skill') + '\n`node scripts/run.mjs`\n');
  success(run(root, build));
  success(run(root, validate));

  await writeFile(script, "import './helpers';\n");
  await writeFile(join(dir, 'SKILL.md'), instructions('sample-skill') + '\n`node scripts/missing.mjs`\n');
  failure(run(root, validate), /SKILL\.md/, /scripts\/missing\.mjs/, /run\.mjs/, /helpers/);
});

test('read-only checks report stale artifacts and rebuilding fixes them', async (t) => {
  const root = await workspace(t);
  await skill(root);
  success(run(root, build));
  const path = join(root, catalog);
  const stale = JSON.stringify({ schemaVersion: 1, skills: [] }) + '\n';
  await writeFile(path, stale);
  failure(run(root, validate), /catalog\/skills\.json/);
  failure(run(root, build, '--check'), /catalog\/skills\.json/);
  assert.equal(await readFile(path, 'utf8'), stale);
  success(run(root, build));

  const readme = join(root, 'README.md');
  const original = await readFile(readme, 'utf8');
  const edited = original.replace('sample-skill', 'outdated-name');
  assert.notEqual(original, edited);
  await writeFile(readme, edited);
  failure(run(root, build, '--check'), /README\.md/);
  assert.equal(await readFile(readme, 'utf8'), edited);
  success(run(root, build));
  success(run(root, validate));
  assert.equal(await readFile(readme, 'utf8'), original);
});

test('a failed build preserves the last valid catalog and README', async (t) => {
  const root = await workspace(t);
  const dir = await skill(root);
  success(run(root, build));
  const artifacts = [join(root, catalog), join(root, 'README.md')];
  const before = await Promise.all(artifacts.map(path => readFile(path, 'utf8')));
  await writeFile(join(dir, 'skill.json'), '{}');
  failure(run(root, build), /skill\.json/);
  const after = await Promise.all(artifacts.map(path => readFile(path, 'utf8')));
  assert.deepEqual(after, before);
});
