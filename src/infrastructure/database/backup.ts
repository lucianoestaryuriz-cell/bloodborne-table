
const DATABASE_NAME = 'BloodborneTable';
const BACKUP_DATABASE_NAME = 'BloodborneTableBackup';
const BACKUP_DATABASE_VERSION = 2;

export interface DatabaseBackupMetadata {
  id: string;
  sourceDatabase: string;
  sourceVersion: number;
  createdAt: string;
  completed: boolean;
  tableCounts: Record<string, number>;
}

interface DatabaseBackupRecord {
  metadata: DatabaseBackupMetadata;
  tables: Record<string, unknown[]>;
}

export class DatabaseBackupError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = 'DatabaseBackupError';
  }
}

function openBackupDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(
      BACKUP_DATABASE_NAME,
      BACKUP_DATABASE_VERSION,
    );

    request.onupgradeneeded = () => {
      const database = request.result;

      if (!database.objectStoreNames.contains('backups')) {
        database.createObjectStore('backups', {
          keyPath: 'metadata.id',
        });
      }
    };

    request.onsuccess = () => resolve(request.result);

    request.onerror = () => {
      reject(
        new DatabaseBackupError(
          'Não foi possível abrir o banco de backup.',
          { cause: request.error },
        ),
      );
    };

    request.onblocked = () => {
      reject(
        new DatabaseBackupError(
          'A abertura do banco de backup foi bloqueada.',
        ),
      );
    };
  });
}

async function databaseExists(): Promise<boolean> {
  if (typeof indexedDB.databases !== 'function') {
    throw new DatabaseBackupError(
      'Este navegador não permite verificar os bancos existentes com segurança.',
    );
  }

  const databases = await indexedDB.databases();

  return databases.some(
    (database) => database.name === DATABASE_NAME,
  );
}

async function openSourceDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE_NAME);

    request.onupgradeneeded = () => {
      request.transaction?.abort();
    };

    request.onsuccess = () => resolve(request.result);

    request.onerror = () => {
      reject(
        new DatabaseBackupError(
          'Não foi possível abrir o banco original sem alterar sua versão.',
          { cause: request.error },
        ),
      );
    };

    request.onblocked = () => {
      reject(
        new DatabaseBackupError(
          'O banco original está bloqueado por outra conexão.',
        ),
      );
    };
  });
}

function readDatabaseSnapshot(
  database: IDBDatabase,
): Promise<Record<string, unknown[]>> {
  const tableNames = Array.from(database.objectStoreNames);

  if (tableNames.length === 0) {
    return Promise.resolve({});
  }

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(
      tableNames,
      'readonly',
    );

    const snapshot: Record<string, unknown[]> = {};
    let failed = false;

    for (const tableName of tableNames) {
      const request = transaction
        .objectStore(tableName)
        .getAll();

      request.onsuccess = () => {
        snapshot[tableName] = request.result;
      };

      request.onerror = () => {
        if (failed) return;
        failed = true;

        reject(
          new DatabaseBackupError(
            `Falha ao ler a tabela ${tableName}.`,
            { cause: request.error },
          ),
        );
      };
    }

    transaction.oncomplete = () => {
      if (!failed) resolve(snapshot);
    };

    transaction.onerror = () => {
      if (failed) return;
      failed = true;

      reject(
        new DatabaseBackupError(
          'Falha ao ler os dados do banco original.',
          { cause: transaction.error },
        ),
      );
    };

    transaction.onabort = () => {
      if (failed) return;
      failed = true;

      reject(
        new DatabaseBackupError(
          'A leitura do banco original foi cancelada.',
          { cause: transaction.error },
        ),
      );
    };
  });
}

function saveBackupAtomically(
  database: IDBDatabase,
  backup: DatabaseBackupRecord,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(
      'backups',
      'readwrite',
    );

    transaction.objectStore('backups').put(backup);

    transaction.oncomplete = () => resolve();

    transaction.onerror = () => {
      reject(
        new DatabaseBackupError(
          'Não foi possível salvar o backup.',
          { cause: transaction.error },
        ),
      );
    };

    transaction.onabort = () => {
      reject(
        new DatabaseBackupError(
          'A gravação do backup foi cancelada.',
          { cause: transaction.error },
        ),
      );
    };
  });
}

function readBackupRecord(
  database: IDBDatabase,
  backupId: string,
): Promise<DatabaseBackupRecord | undefined> {
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(
      'backups',
      'readonly',
    );

    const request = transaction
      .objectStore('backups')
      .get(backupId);

    request.onsuccess = () => {
      resolve(request.result as DatabaseBackupRecord | undefined);
    };

    request.onerror = () => {
      reject(
        new DatabaseBackupError(
          'Não foi possível consultar o backup.',
          { cause: request.error },
        ),
      );
    };
  });
}

function listBackupRecords(
  database: IDBDatabase,
): Promise<DatabaseBackupMetadata[]> {
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(
      'backups',
      'readonly',
    );

    const request = transaction
      .objectStore('backups')
      .getAll();

    request.onsuccess = () => {
      const records = request.result as DatabaseBackupRecord[];

      resolve(
        records
          .map((record) => record.metadata)
          .filter((metadata) => metadata.completed)
          .sort(
            (a, b) =>
              new Date(b.createdAt).getTime() -
              new Date(a.createdAt).getTime(),
          ),
      );
    };

    request.onerror = () => {
      reject(
        new DatabaseBackupError(
          'Não foi possível listar os backups.',
          { cause: request.error },
        ),
      );
    };
  });
}

function deleteBackupRecord(
  database: IDBDatabase,
  backupId: string,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(
      'backups',
      'readwrite',
    );

    transaction.objectStore('backups').delete(backupId);

    transaction.oncomplete = () => resolve();

    transaction.onerror = () => {
      reject(
        new DatabaseBackupError(
          'Não foi possível excluir o backup.',
          { cause: transaction.error },
        ),
      );
    };

    transaction.onabort = () => {
      reject(
        new DatabaseBackupError(
          'A exclusão do backup foi cancelada.',
          { cause: transaction.error },
        ),
      );
    };
  });
}

function validateBackup(
  backup: DatabaseBackupRecord,
): void {
  if (
    !backup ||
    !backup.metadata ||
    !backup.metadata.id ||
    !backup.metadata.completed ||
    !backup.metadata.sourceDatabase ||
    !Number.isInteger(backup.metadata.sourceVersion) ||
    backup.metadata.sourceVersion <= 0 ||
    !backup.tables ||
    typeof backup.tables !== 'object'
  ) {
    throw new DatabaseBackupError(
      'O backup está incompleto ou possui uma estrutura inválida.',
    );
  }

  for (const [tableName, records] of Object.entries(backup.tables)) {
    if (!tableName || !Array.isArray(records)) {
      throw new DatabaseBackupError(
        'O backup contém uma tabela inválida.',
      );
    }
  }

  for (const [tableName, count] of Object.entries(
    backup.metadata.tableCounts,
  )) {
    if (
      !Array.isArray(backup.tables[tableName]) ||
      backup.tables[tableName].length !== count
    ) {
      throw new DatabaseBackupError(
        `A contagem de registros da tabela ${tableName} não confere.`,
      );
    }
  }
}

export async function getExistingDatabaseVersion(): Promise<number | null> {
  if (!(await databaseExists())) {
    return null;
  }

  const database = await openSourceDatabase();

  try {
    return database.version;
  } finally {
    database.close();
  }
}

export async function createDatabaseBackup(): Promise<DatabaseBackupMetadata | null> {
  if (!(await databaseExists())) {
    return null;
  }

  const sourceDatabase = await openSourceDatabase();

  let backupDatabase: IDBDatabase | null = null;

  try {
    if (
      sourceDatabase.version <= 0 ||
      sourceDatabase.version % 10 !== 0
    ) {
      throw new DatabaseBackupError(
        `Versão nativa inesperada do banco: ${sourceDatabase.version}.`,
      );
    }

    const tables = await readDatabaseSnapshot(sourceDatabase);
    const tableCounts: Record<string, number> = {};

    for (const [tableName, records] of Object.entries(tables)) {
      tableCounts[tableName] = records.length;
    }

    const metadata: DatabaseBackupMetadata = {
      id: crypto.randomUUID(),
      sourceDatabase: DATABASE_NAME,
      sourceVersion: sourceDatabase.version / 10,
      createdAt: new Date().toISOString(),
      completed: true,
      tableCounts,
    };

    backupDatabase = await openBackupDatabase();

    await saveBackupAtomically(backupDatabase, {
      metadata,
      tables,
    });

    return metadata;
  } catch (error) {
    if (error instanceof DatabaseBackupError) {
      throw error;
    }

    throw new DatabaseBackupError(
      'O backup do banco de dados não foi concluído.',
      { cause: error },
    );
  } finally {
    sourceDatabase.close();
    backupDatabase?.close();
  }
}

export async function listDatabaseBackups(): Promise<DatabaseBackupMetadata[]> {
  const database = await openBackupDatabase();

  try {
    return await listBackupRecords(database);
  } finally {
    database.close();
  }
}

export async function getDatabaseBackup(
  backupId: string,
): Promise<DatabaseBackupRecord | null> {
  const database = await openBackupDatabase();

  try {
    const backup = await readBackupRecord(database, backupId);

    if (!backup) return null;

    validateBackup(backup);

    return backup;
  } finally {
    database.close();
  }
}

export async function deleteDatabaseBackup(
  backupId: string,
): Promise<void> {
  const database = await openBackupDatabase();

  try {
    const backup = await readBackupRecord(database, backupId);

    if (!backup) {
      throw new DatabaseBackupError('Backup não encontrado.');
    }

    await deleteBackupRecord(database, backupId);
  } finally {
    database.close();
  }
}

export async function restoreDatabaseBackup(
  backupId: string,
): Promise<void> {
  if (typeof indexedDB.databases !== 'function') {
    throw new DatabaseBackupError(
      'Este navegador não permite verificar os bancos existentes com segurança.',
    );
  }

  const backup = await getDatabaseBackup(backupId);

  if (!backup) {
    throw new DatabaseBackupError('Backup não encontrado.');
  }

  validateBackup(backup);

  const currentVersion = await getExistingDatabaseVersion();

  if (currentVersion === null) {
    throw new DatabaseBackupError(
      'O banco original não existe.',
    );
  }

  if (backup.metadata.sourceVersion > currentVersion / 10) {
    throw new DatabaseBackupError(
      'O backup pertence a uma versão mais recente que a suportada pela aplicação.',
    );
  }

  const source = await openSourceDatabase();

  try {
    const currentTableNames = Array.from(source.objectStoreNames);
    const backupTableNames = Object.keys(backup.tables);

    const missingTables = currentTableNames.filter(
      (tableName) => !backupTableNames.includes(tableName),
    );

    if (missingTables.length > 0) {
      throw new DatabaseBackupError(
        `O backup não contém as tabelas: ${missingTables.join(', ')}.`,
      );
    }

    const transaction = source.transaction(
      currentTableNames,
      'readwrite',
    );

    for (const tableName of currentTableNames) {
      const store = transaction.objectStore(tableName);

      store.clear();

      for (const record of backup.tables[tableName]) {
        store.put(record);
      }
    }

    await new Promise<void>((resolve, reject) => {
      transaction.oncomplete = () => resolve();

      transaction.onerror = () => {
        reject(
          new DatabaseBackupError(
            'Falha ao restaurar o banco de dados.',
            { cause: transaction.error },
          ),
        );
      };

      transaction.onabort = () => {
        reject(
          new DatabaseBackupError(
            'A restauração foi cancelada. O banco não foi alterado parcialmente.',
            { cause: transaction.error },
          ),
        );
      };
    });
  } finally {
    source.close();
  }
}
