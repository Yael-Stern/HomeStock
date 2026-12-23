import { describe, expect, it } from 'vitest';
import { AppError, toAppError } from './errors';

describe('toAppError', () => {
  it.each([
    [{ code: '23505' }, 'duplicate'],
    [{ code: '23514' }, 'invalid'],
    [{ code: '42501' }, 'forbidden'],
    [{ code: 'PGRST116' }, 'not_found'],
    [{ code: '23503' }, 'in_use'],
    [{ code: 'HS002' }, 'invalid_invitation'],
    [{ code: 'user_already_exists', status: 422 }, 'signup_failed'],
    [{ status: 401 }, 'unauthenticated'],
    [new TypeError('Failed to fetch'), 'network'],
    [{ message: 'TypeError: Failed to fetch', code: '' }, 'network'],
    [{ name: 'AuthRetryableFetchError', message: '{}', status: 0 }, 'network'],
    [new Error('boom'), 'unknown'],
    [null, 'unknown'],
  ])('maps %o to %s', (input, code) => {
    expect(toAppError(input).code).toBe(code);
  });

  it('does not wrap an AppError again', () => {
    const error = new AppError('forbidden');
    expect(toAppError(error)).toBe(error);
  });

  it('hides technical details from the message and keeps them as the cause', () => {
    const original = new Error('relation "products" does not exist');
    const result = toAppError(original);
    expect(result.message).not.toContain('products');
    expect(result.cause).toBe(original);
  });
});
