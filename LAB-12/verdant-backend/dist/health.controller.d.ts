export declare class HealthController {
    check(): {
        status: string;
        service: string;
        uptimeSeconds: number;
        timestamp: string;
    };
}
