import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

export function projectPath(...parts: string[]): string {
  return join(process.cwd(), ...parts);
}

export function assertOk(condition: unknown, message: string): void {
  if (!condition) {
    throw new Error(message);
  }
}

export function readText(path: string): string {
  return readFileSync(path, 'utf8');
}

export function walk(dir: string): string[] {
  if (!existsSync(dir)) {
    return [];
  }

  const output: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const stat = statSync(full);
    if (stat.isDirectory()) {
      output.push(...walk(full));
    } else {
      output.push(full);
    }
  }

  return output;
}

export function relativeProject(path: string): string {
  return relative(process.cwd(), path).replaceAll('\\', '/');
}

export function collectUserTextFiles(): string[] {
  return [
    ...walk(projectPath('src', 'game', 'data', 'i18n')).filter((file) => file.endsWith('ru.ts')),
    ...walk(projectPath('docs', 'publishing')).filter((file) => file.endsWith('.md')),
  ];
}

export function collectProductionTextFiles(): string[] {
  return [
    ...walk(projectPath('src')).filter((file) => file.endsWith('.ts') || file.endsWith('.css')),
    projectPath('index.html'),
  ];
}

export function totalSize(dir: string): number {
  return walk(dir).reduce((sum, file) => sum + statSync(file).size, 0);
}

export function extractStringLiterals(source: string): string[] {
  const literals: string[] = [];
  const pattern = /(['"`])((?:\\.|(?!\1).)*?)\1/gms;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(source))) {
    literals.push(match[2]);
  }
  return literals;
}

export function finish(name: string): void {
  console.log(`${name}: ok`);
}
