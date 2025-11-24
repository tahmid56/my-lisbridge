// lib/store.ts
import { v4 as uuidv4 } from 'uuid';

export type DeviceStatus = 'online' | 'offline';
export type TestStatus = 'normal' | 'abnormal';

export interface TestResult {
  timestamp: string;
  testType: string;
  value: number;
  unit: string;
  status: TestStatus;
}

export interface Device {
  uuid: string;
  deviceId: string;
  deviceName: string;
  deviceType: string;
  status: DeviceStatus;
  lastUpdated: string;
}

class DeviceStore {
  private devices: Map<string, Device> = new Map();

  register(device: Omit<Device, 'uuid' | 'lastUpdated'>): Device {
    const uuid = uuidv4();
    const newDevice: Device = {
      ...device,
      uuid,
      lastUpdated: new Date().toISOString(),
    };
    this.devices.set(uuid, newDevice);
    return newDevice;
  }

  getAll(status?: DeviceStatus): Device[] {
    const all = Array.from(this.devices.values());
    if (!status) return all;
    return all.filter((d) => d.status === status);
  }

  updateStatus(uuid: string, status: DeviceStatus): Device | null {
    const device = this.devices.get(uuid);
    if (!device) return null;
    const updated = { ...device, status, lastUpdated: new Date().toISOString() };
    this.devices.set(uuid, updated);
    return updated;
  }

  getMockTestResults(uuid: string): TestResult[] {
    const device = this.devices.get(uuid);
    if (!device) return [];

    const tests = [
      { type: 'Glucose', unit: 'mg/dL', normal: [70, 140] },
      { type: 'Hemoglobin', unit: 'g/dL', normal: [13, 17] },
      { type: 'WBC', unit: 'K/µL', normal: [4.5, 11] },
      { type: 'Platelets', unit: 'K/µL', normal: [150, 450] },
      { type: 'Creatinine', unit: 'mg/dL', normal: [0.7, 1.3] },
      { type: 'Sodium', unit: 'mEq/L', normal: [135, 145] },
      { type: 'Potassium', unit: 'mEq/L', normal: [3.5, 5.0] },
    ];

    return tests.map((t, i) => {
      const value = Math.random() * (t.normal[1] - t.normal[0] + 30) + (t.normal[0] - 15);
      const status: TestStatus = value >= t.normal[0] && value <= t.normal[1] ? 'normal' : 'abnormal';
      return {
        timestamp: new Date(Date.now() - i * 3600000).toISOString(),
        testType: t.type,
        value: Number(value.toFixed(2)),
        unit: t.unit,
        status,
      };
    });
  }
}

export const store = new DeviceStore();