import { DataSource } from 'typeorm';

import { DbConfigService } from './pg-config.service';

const dbConfigService = new DbConfigService(process.env);
export const AppDataSource = new DataSource(dbConfigService.typeOrmConfig);
