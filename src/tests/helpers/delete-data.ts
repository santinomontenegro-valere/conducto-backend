import { INestApplication } from '@nestjs/common';
import { EntityManager } from 'typeorm';

/**
 * Deletes all data in the databases.
 * @param app - Nest application
 */
export async function deleteData(app: INestApplication): Promise<void> {
  await Promise.all([deleteRelationalData(app)]);
}

/**
 * Delete all data in the relational database.
 * @param app
 */
async function deleteRelationalData(app: INestApplication): Promise<void> {
  const entityManager = app.get<EntityManager>(EntityManager);
  const tableNames = entityManager.connection.entityMetadatas
    .map((entity) => '"' + entity.tableName + '"')
    .join(', ');

  await entityManager.query(`truncate ${tableNames} restart identity cascade;`);
}
