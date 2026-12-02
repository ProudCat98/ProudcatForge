import { runCatalog } from './catalog.mjs';

const args = process.argv.slice(2);
try {
  if (args.length > 1 || (args.length && args[0] !== '--check')) {
    throw new Error('用法：node tools/build-catalog.mjs [--check]');
  }
  const check = args[0] === '--check';
  const total = runCatalog(process.cwd(), { check });
  console.log(`Catalog ${check ? '检查通过' : '已生成'}，共 ${total} 个 Skill。`);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
