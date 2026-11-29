import { RequestValidationPipe } from './request-validation.pipe.js';
import { validateRuntimeConfig } from './runtime-config.js';
export function configureHttpApplication(app) {
    const config = validateRuntimeConfig();
    app.useGlobalPipes(new RequestValidationPipe());
    app.enableCors({
        origin: config.corsOrigins,
        credentials: false,
    });
    const express = app.getHttpAdapter().getInstance();
    express.disable('x-powered-by');
    express.use((_req, res, next) => {
        res.setHeader('X-Content-Type-Options', 'nosniff');
        res.setHeader('X-Frame-Options', 'DENY');
        res.setHeader('Referrer-Policy', 'no-referrer');
        next();
    });
}
//# sourceMappingURL=configure-http.js.map