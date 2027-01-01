import {readFileSync, readdirSync, existsSync} from 'node:fs';
import {dirname, resolve, relative, sep} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import ts from 'typescript';

const root = fileURLToPath(new URL('../', import.meta.url));
const packageDirs = ['contracts', 'orchestrator', 'infrastructure', 'backend', 'worker', 'frontend',
  ...readdirSync(resolve(root, 'plugins')).map(name => `plugins/${name}`)];
const packages = packageDirs.map(dir => ({dir: resolve(root, dir), ...JSON.parse(readFileSync(resolve(root, dir, 'package.json'), 'utf8'))}));
const policy = {
  '@osint/contracts': [], '@osint/core': ['@osint/contracts'], '@osint/infrastructure': ['@osint/contracts', '@osint/contracts/http'],
  '@osint/backend': ['@osint/contracts', '@osint/core', '@osint/infrastructure'],
  '@osint/frontend': ['@osint/contracts/http'], '@osint/worker': packages.map(pkg => pkg.name).filter(name => name !== '@osint/frontend' && name !== '@osint/backend' && name !== '@osint/worker'),
};
const builtins = {'@osint/contracts': ['node:fs'], '@osint/core': ['node:crypto', 'node:net', 'node:url', 'node:module']};
const external = {'@osint/contracts': ['ajv', 'ajv-formats'], '@osint/core': ['canonicalize']};

function files(dir) {
  return readdirSync(dir, {withFileTypes: true}).flatMap(entry => entry.isDirectory() ? files(resolve(dir, entry.name)) : [resolve(dir, entry.name)]);
}

export function checkSpecifier(pkg, specifier, filename, dependencyOnly = false) {
  const allowed = policy[pkg.name] ?? (pkg.name.startsWith('@osint/plugin-') ? ['@osint/contracts'] : []);
  if (specifier.startsWith('.')) {
    const target = resolve(dirname(filename), specifier);
    if (pkg.name === '@osint/contracts' && filename.includes(`${sep}http${sep}`) &&
        !target.startsWith(resolve(pkg.dir, 'src/http') + sep) && target !== resolve(pkg.dir, 'src/error.js')) return 'HTTP export chỉ dùng module thuần trong http và DomainError.';
    if (relative(pkg.dir, target).startsWith(`..${sep}`) || relative(pkg.dir, target) === '..') return 'Import tương đối vượt ranh giới package.';
    return null;
  }
  if (pkg.name === '@osint/contracts' && filename.includes(`${sep}http${sep}`) && specifier.startsWith('node:')) return 'HTTP contract không được import Node runtime.';
  if (specifier.startsWith('node:')) {
    if (pkg.name === '@osint/frontend' || pkg.name.startsWith('@osint/plugin-')) return 'Package không được import Node runtime.';
    if (builtins[pkg.name] && !builtins[pkg.name].includes(specifier)) return 'Builtin vượt quyền của package.';
    return null;
  }
  if (specifier.startsWith('@osint/')) {
    const permitted = dependencyOnly ? allowed.some(item => item.split('/').slice(0, 2).join('/') === specifier) : allowed.includes(specifier);
    if (!permitted) return 'Import nội bộ sai tầng hoặc deep import.';
  } else {
    const allowedExternal = external[pkg.name] ?? (pkg.name.startsWith('@osint/plugin-') ? [] : undefined);
    if (allowedExternal && !allowedExternal.some(name => specifier === name || specifier.startsWith(`${name}/`))) {
      return 'Dependency ngoài vượt quyền của package.';
    }
  }
  const dependency = specifier.startsWith('@') ? specifier.split('/').slice(0, 2).join('/') : specifier.split('/')[0];
  if (!Object.hasOwn(pkg.dependencies ?? {}, dependency)) return 'Import chưa khai báo trong dependencies.';
  return null;
}

export function checkWorkspace() {
  const failures = [];
  for (const pkg of packages) {
    for (const dependency of Object.keys(pkg.dependencies ?? {})) {
      const reason = checkSpecifier(pkg, dependency, resolve(pkg.dir, 'src/index.ts'), true);
      if (reason) failures.push(`${pkg.name}: ${dependency}: ${reason}`);
    }
    for (const filename of existsSync(resolve(pkg.dir, 'src')) ? files(resolve(pkg.dir, 'src')).filter(name => /\.tsx?$/.test(name)) : []) {
      const source = ts.createSourceFile(filename, readFileSync(filename, 'utf8'), ts.ScriptTarget.Latest, true);
      const visit = node => {
        let specifier;
        if ((ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) && node.moduleSpecifier) specifier = node.moduleSpecifier;
        if (ts.isCallExpression(node) && (node.expression.kind === ts.SyntaxKind.ImportKeyword || node.expression.getText(source) === 'require')) {
          specifier = node.arguments[0];
          if (!specifier || !ts.isStringLiteral(specifier)) failures.push(`${relative(root, filename)}: Không nhận dynamic import/require từ dữ liệu.`);
        }
        if (specifier && ts.isStringLiteral(specifier)) {
          const reason = checkSpecifier(pkg, specifier.text, filename);
          if (reason) failures.push(`${relative(root, filename)}: ${specifier.text}: ${reason}`);
        }
        ts.forEachChild(node, visit);
      };
      visit(source);
    }
  }
  return failures;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const failures = checkWorkspace();
  if (failures.length) { process.stderr.write(failures.join('\n') + '\n'); process.exitCode = 1; }
  else process.stdout.write(`Đã kiểm tra dependency và import của ${packages.length} package.\n`);
}
