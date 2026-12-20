import dataSource from './data-source.js';
import { seedCatalog } from './seed.js';
await dataSource.initialize();
try {
    await seedCatalog(dataSource);
}
finally {
    await dataSource.destroy();
}
//# sourceMappingURL=seed-runner.js.map