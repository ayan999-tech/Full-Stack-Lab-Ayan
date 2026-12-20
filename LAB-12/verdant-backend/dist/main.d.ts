import type { INestApplication } from '@nestjs/common';
export declare function isMainModule(moduleUrl: string, executablePath?: string): boolean;
export declare function bootstrap(): Promise<INestApplication>;
