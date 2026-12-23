import { describe, expect, it } from 'vitest';
import {
  validateEmail,
  validateInvitationCode,
  validateLocationName,
  validatePassword,
} from './validation';

describe('validation', () => {
  it.each(['a@b.co', ' ruth@example.com '])('accepts the email %s', (value) => {
    expect(validateEmail(value)).toBeUndefined();
  });

  it.each(['', 'ruth', 'ruth@example', 'a b@c.co'])('rejects the email "%s"', (value) => {
    expect(validateEmail(value)).toBeDefined();
  });

  it('requires 8 characters in a password', () => {
    expect(validatePassword('1234567')).toBeDefined();
    expect(validatePassword('12345678')).toBeUndefined();
  });

  it('checks required text after trimming, up to its limit', () => {
    expect(validateLocationName('   ')).toBeDefined();
    expect(validateLocationName('א'.repeat(41))).toBeDefined();
    expect(validateLocationName(` ${'א'.repeat(40)} `)).toBeUndefined();
  });

  it('accepts an invitation code however it was typed', () => {
    expect(validateInvitationCode('abcde-23456')).toBeUndefined();
    expect(validateInvitationCode('ABCDE 2345')).toBeDefined();
    expect(validateInvitationCode('ABCDE2345O')).toBeDefined();
  });
});
