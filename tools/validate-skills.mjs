import { runCatalog } from './catalog.mjs';

console.log('Proudcat Forge Skill Validation\n');
try {
  const total = runCatalog(process.cwd(), { check: true });
  console.log(`Total Skills: ${total}\n`);
  for (const item of ['SKILL.md', 'Frontmatter', 'Metadata', 'Naming', 'Version', 'Category', 'References', 'Catalog']) {
    console.log(`[PASS] ${item}`);
  }
  console.log('\nResult: PASSED');
} catch (error) {
  console.error('[FAIL] ' + error.message + '\n\nResult: FAILED');
  process.exitCode = 1;
}
