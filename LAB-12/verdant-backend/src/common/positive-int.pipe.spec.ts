import { BadRequestException } from '@nestjs/common';
import { PositiveIntPipe } from './positive-int.pipe.js';

describe('PositiveIntPipe', () => {
  const pipe = new PositiveIntPipe();

  it.each(['1', '2', '42', '9007199254740991'])(
    'transforms valid positive safe integer %s',
    (input) => {
      expect(pipe.transform(input)).toBe(Number(input));
    },
  );

  it.each([
    '0',
    '-1',
    '+1',
    '1.0',
    '1.5',
    '',
    ' ',
    ' 1',
    '1 ',
    'abc',
    '12a',
    '01',
    '1e2',
    'Infinity',
    '9007199254740992',
    '999999999999999999999999999999999999',
  ])('rejects malformed identifier %j', (input) => {
    expect(() => pipe.transform(input)).toThrow(BadRequestException);
  });

  it.each([null, undefined, 1, Number.NaN, Number.POSITIVE_INFINITY])(
    'rejects non-string boundary value %j',
    (input) => {
      expect(() => pipe.transform(input as unknown as string)).toThrow(
        BadRequestException,
      );
    },
  );
});
