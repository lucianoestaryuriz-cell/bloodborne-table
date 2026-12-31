
import {
  createDatabaseBackup,
  getExistingDatabaseVersion,
} from './backup';

import { db } from './db';

export async function initializeDatabase(): Promise<void> {
  const existingVersion = await getExistingDatabaseVersion();
  const expectedVersion = db.verno * 10;

  if (existingVersion !== null) {
    if (existingVersion > expectedVersion) {
      throw new Error(
        `O banco está na versão ${existingVersion}, ` +
        `mas esta aplicação suporta até a versão ${expectedVersion}.`,
      );
    }

    if (existingVersion < expectedVersion) {
      const backup = await createDatabaseBackup();

      if (!backup || !backup.completed) {
        throw new Error(
          'A migração foi bloqueada porque o backup não foi concluído.',
        );
      }
    }
  }

  await db.open();
}
