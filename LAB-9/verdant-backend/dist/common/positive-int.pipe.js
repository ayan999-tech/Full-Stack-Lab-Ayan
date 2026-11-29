var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { BadRequestException, Injectable, } from '@nestjs/common';
let PositiveIntPipe = class PositiveIntPipe {
    transform(value) {
        if (typeof value !== 'string' || !/^[1-9]\d*$/.test(value))
            throw new BadRequestException('Identifier must be a positive integer');
        const parsed = Number(value);
        if (!Number.isSafeInteger(parsed))
            throw new BadRequestException('Identifier is outside the supported range');
        return parsed;
    }
};
PositiveIntPipe = __decorate([
    Injectable()
], PositiveIntPipe);
export { PositiveIntPipe };
//# sourceMappingURL=positive-int.pipe.js.map