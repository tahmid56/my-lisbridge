// lib/clientStore.ts
import { Device } from './store';

class ClientStore {
  private devices: Device[] = [];
  private listeners: (() => void)[] = [];

  setDevices(devices: Device[]) {
    this.devices = devices;
    this.notify();
  }

  updateDeviceStatus(uuid: string, status: 'online' | 'offline') {
    const device = this.devices.find(d => d.uuid === uuid);
    if (device) {
      device.status = status;
      device.lastUpdated = new Date().toISOString();
      this.notify();
    }
  }

  getDevices() {
    return [...this.devices];
  }

  subscribe(listener: () => void) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private notify() {
    this.listeners.forEach(l => l());
  }
}

export const clientStore = new ClientStore();