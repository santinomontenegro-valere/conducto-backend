import { INestApplication } from '@nestjs/common';
import { DataSource } from 'typeorm';

/**
 * Cleans the test module by closing connections to the database.
 * @param app
 */
export async function cleanTestModule(app: INestApplication): Promise<void> {
  const dataSource = app.get<DataSource>(DataSource);
  await dataSource.destroy();

  await app.close();
}
