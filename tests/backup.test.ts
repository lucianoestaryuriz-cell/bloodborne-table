
import {
  beforeEach,
  describe,
  expect,
  it,
} from 'vitest';

import { createDatabaseBackup } from '../src/infrastructure/database/backup';
import { db } from '../src/infrastructure/database/db';

const BACKUP_DATABASE_NAME = 'BloodborneTableBackup';

interface StoredBackup {
  metadata: {
    id: string;
    sourceVersion: number;
    completed: boolean;
    tableCounts: Record<string, number>;
  };
  tables: Record<string, unknown[]>;
}

async function deleteBackupDatabase(): Promise<void> {
  await new Promise<void>((resolve, reject) => {
    const request = indexedDB.deleteDatabase(
      BACKUP_DATABASE_NAME,
    );

    request.onsuccess = () => resolve();

    request.onerror = () => {
      reject(request.error);
    };

    request.onblocked = () => {
      reject(
        new Error('A exclusão do banco de backup foi bloqueada.'),
      );
    };
  });
}

async function getStoredBackups(): Promise<StoredBackup[]> {
  const database = await new Promise<IDBDatabase>(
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
    return await new Promise((resolve, reject) => {
      const transaction = database.transaction(
        'backups',
        'readonly',
      );

      const request = transaction
        .objectStore('backups')
        .getAll();

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  } finally {
    database.close();
  }
}

describe('backup do banco de dados', () => {
  beforeEach(async () => {
    await db.open();

    await Promise.all([
      db.hunters.clear(),
      db.creatureTemplates.clear(),
      db.creatureInstances.clear(),
      db.npcTemplates.clear(),
      db.npcInstances.clear(),
      db.equipmentImages.clear(),
      db.maps.clear(),
      db.mapMarkers.clear(),
    ]);

    await deleteBackupDatabase();
  });

  it('cria um backup completo da estrutura atual', async () => {
    const metadata = await createDatabaseBackup();

    expect(metadata).not.toBeNull();
    expect(metadata?.completed).toBe(true);
    expect(metadata?.sourceVersion).toBe(6);

    const backups = await getStoredBackups();

    expect(backups).toHaveLength(1);
    expect(backups[0]?.metadata.id).toBe(metadata?.id);

    expect(
      Object.keys(backups[0]?.tables ?? {}),
    ).toHaveLength(30);
  });

  it('preserva imagens Blob no backup', async () => {
    const image = new Blob(
      ['imagem original de teste'],
      { type: 'image/png' },
    );

    await db.equipmentImages.put({
      id: 'imagem-teste',
      imagem: image,
    });

    await createDatabaseBackup();

    const backups = await getStoredBackups();

    const images = backups[0]?.tables.equipmentImages as
      | Array<{ id: string; imagem: Blob }>
      | undefined;

    expect(images).toHaveLength(1);
    expect(images?.[0]?.id).toBe('imagem-teste');
    expect(images?.[0]?.imagem).toBeInstanceOf(Blob);

    expect(await images?.[0]?.imagem.text()).toBe(
      'imagem original de teste',
    );
  });

  it('não modifica os dados do banco original', async () => {
    await db.equipmentImages.put({
      id: 'imagem-original',
      imagem: new Blob(
        ['dados preservados'],
        { type: 'image/png' },
      ),
    });

    await createDatabaseBackup();

    const original = await db.equipmentImages.get(
      'imagem-original',
    );

    expect(original).toBeDefined();
    expect(await original?.imagem.text()).toBe(
      'dados preservados',
    );
  });

  it('preserva backups anteriores ao criar outro backup', async () => {
    await createDatabaseBackup();
    await createDatabaseBackup();

    const backups = await getStoredBackups();

    expect(backups).toHaveLength(2);

    expect(
      backups.every((backup) => backup.metadata.completed),
    ).toBe(true);
  });
});
