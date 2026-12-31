    import {
    registerSyncDevice,
    updateSyncDeviceActivity,
    } from './syncService';

    const DEVICE_STORAGE_KEY = 'bloodborne-table-device-id';

    export async function getCurrentDeviceId(
    userId: string,
    ): Promise<string> {
    let deviceId = localStorage.getItem(DEVICE_STORAGE_KEY);

    if (deviceId) {
        try {
        const { db } = await import(
            '../../../infrastructure/database/db'
        );

        const device = await db.syncDevices.get(deviceId);

        if (device && device.userId === userId) {
            await updateSyncDeviceActivity(deviceId);
            return deviceId;
        }
        } catch {
        // Se o dispositivo não for encontrado, registra outro.
        }
    }

    const newDevice = await registerSyncDevice(
        userId,
        'Dispositivo principal',
    );

    localStorage.setItem(DEVICE_STORAGE_KEY, newDevice.id);

    return newDevice.id;
    }