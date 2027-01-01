import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import {DomainError} from '@osint/contracts';

// Package canonicalize xuất CommonJS; nạp trực tiếp để giữ đúng hàm runtime dưới NodeNext.
const canonicalize: (value: unknown) => string | undefined = createRequire(import.meta.url)('canonicalize');

export function hashCanonical(value: unknown): string {
  const encoded = canonicalize(value);
  if (encoded === undefined) throw new DomainError('INVALID_JSON', 'Không thể tạo hash cho dữ liệu ngoài JSON.');
  return createHash('sha256').update(encoded).digest('hex');
}

export function immutableCopy<T>(value: T): T {
  const copy = structuredClone(value);
  const freeze = (node: unknown): void => {
    if (node !== null && typeof node === 'object') {
      for (const item of Object.values(node)) freeze(item);
      Object.freeze(node);
    }
  };
  freeze(copy);
  return copy;
}
