import {
  BadRequestException,
  Injectable,
  type PipeTransform,
} from '@nestjs/common';

@Injectable()
export class PositiveIntPipe implements PipeTransform<string, number> {
  transform(value: string): number {
    if (typeof value !== 'string' || !/^[1-9]\d*$/.test(value))
      throw new BadRequestException('Identifier must be a positive integer');
    const parsed = Number(value);
    if (!Number.isSafeInteger(parsed))
      throw new BadRequestException(
        'Identifier is outside the supported range',
      );
    return parsed;
  }
}
