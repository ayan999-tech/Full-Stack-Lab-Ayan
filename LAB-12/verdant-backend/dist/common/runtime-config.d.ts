export interface RuntimeConfig {
    nodeEnv: 'development' | 'test' | 'production';
    host: string;
    port: number;
    corsOrigins: string[];
}
export declare function validateRuntimeConfig(): RuntimeConfig;
