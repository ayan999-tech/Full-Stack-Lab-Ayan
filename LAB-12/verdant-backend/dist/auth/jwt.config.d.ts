export interface JwtRuntimeConfig {
    secret: string;
    accessTtlSeconds: number;
    issuer: string;
    audience: string;
}
export declare function jwtRuntimeConfig(): JwtRuntimeConfig;
