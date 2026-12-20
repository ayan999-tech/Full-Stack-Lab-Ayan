import { DataSource } from 'typeorm';
export declare class HealthController {
    private readonly dataSource;
    constructor(dataSource: DataSource);
    check(): Promise<{
        status: string;
        service: string;
        uptimeSeconds: number;
        timestamp: string;
    }>;
    live(): {
        status: string;
        service: string;
        timestamp: string;
    };
}
