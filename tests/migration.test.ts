
import {
  describe,
  expect,
  it,
} from 'vitest';

import { db } from '../src/infrastructure/database/db';
import { initializeDatabase } from '../src/infrastructure/database/initialize';

const DATABASE_NAME = 'BloodborneTable';
const BACKUP_DATABASE_NAME = 'BloodborneTableBackup';

async function deleteDatabase(name: string): Promise<void> {
  await new Promise<void>((resolve, reject) => {
    const request = indexedDB.deleteDatabase(name);

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
    request.onblocked = () => {
      reject(new Error(`Exclusão bloqueada: ${name}`));
    };
  });
}

describe('migração do banco v5 para v6', () => {
  it('cria backup, preserva dados e atualiza os índices', async () => {
    db.close();

    try {
      await deleteDatabase(DATABASE_NAME);
      await deleteDatabase(BACKUP_DATABASE_NAME);

      // Cria uma estrutura antiga, na versão nativa 50.
      const oldDatabase = await new Promise<IDBDatabase>(
        (resolve, reject) => {
          const request = indexedDB.open(DATABASE_NAME, 50);

          request.onupgradeneeded = () => {
            const database = request.result;

            for (const table of db.tables) {
              database.createObjectStore(table.name, {
                keyPath: table.schema.primKey.keyPath,
              });
            }
          };

          request.onsuccess = () => resolve(request.result);
          request.onerror = () => reject(request.error);
        },
      );

      // Insere dados anteriores à migração.
      await new Promise<void>((resolve, reject) => {
        const transaction = oldDatabase.transaction(
          ['hunters', 'equipmentImages'],
          'readwrite',
        );

        transaction.objectStore('hunters').put({
          id: 'hunter-migration-test',
          name: 'Caçador preservado',
        });

        transaction.objectStore('equipmentImages').put({
          id: 'image-migration-test',
          imagem: new Blob(['imagem preservada'], {
            type: 'image/png',
          }),
        });

        transaction.oncomplete = () => resolve();
        transaction.onerror = () => reject(transaction.error);
        transaction.onabort = () => reject(transaction.error);
      });

      oldDatabase.close();

      // Executa o processo real de inicialização.
      await initializeDatabase();

      expect(db.verno).toBe(6);

      const hunter = await db.hunters.get(
        'hunter-migration-test',
      );

      expect(hunter?.name).toBe('Caçador preservado');

      const image = await db.equipmentImages.get(
        'image-migration-test',
      );

      expect(image?.imagem).toBeInstanceOf(Blob);
      expect(await image?.imagem.text()).toBe(
        'imagem preservada',
      );

      const indexes = db.syncMetadata.schema.indexes.map(
        (index) => index.name,
      );

      expect(indexes).toContain('[campaignId+entityType+entityId]');
      expect(indexes).toContain('[campaignId+status]');

      // Confirma que o backup foi criado com a versão de origem 5.
      const backupDatabase = await new Promise<IDBDatabase>(
        (resolve, reject) => {
          const request = indexedDB.open(
            BACKUP_DATABASE_NAME,
            2,
          );

          request.onsuccess = () => resolve(request.result);
          request.onerror = () => reject(request.error);
        },
      );

      try {
        const backups = await new Promise<
          Array<{
            metadata: {
              sourceVersion: number;
              completed: boolean;
            };
            tables: Record<string, unknown[]>;
          }>
        >((resolve, reject) => {
          const transaction = backupDatabase.transaction(
            'backups',
            'readonly',
          );

          const request = transaction
            .objectStore('backups')
            .getAll();

          request.onsuccess = () => resolve(request.result);
          request.onerror = () => reject(request.error);
        });

        expect(backups).toHaveLength(1);
        expect(backups[0]?.metadata.sourceVersion).toBe(5);
        expect(backups[0]?.metadata.completed).toBe(true);
        expect(backups[0]?.tables.hunters).toHaveLength(1);
      } finally {
        backupDatabase.close();
      }
    } finally {
      db.close();

      await deleteDatabase(DATABASE_NAME);
      await deleteDatabase(BACKUP_DATABASE_NAME);
    }
  });
});
