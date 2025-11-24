// app/dashboard/devices/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { clientStore } from '@/lib/clientStore';
import DeviceTable from './components/DeviceTable';
import DeviceModal from './components/DeviceModal';
import AddDeviceForm from './components/AddDeviceForm';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { LogOut, Plus, Activity } from 'lucide-react';
import { Device } from '@/app/lib/store';

export default function DevicesPage() {
  const [devices, setDevices] = useState<Device[]>([]);
  const [filter, setFilter] = useState<'all' | 'online' | 'offline'>('all');
  const [selected, setSelected] = useState<Device | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchDevices = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/devices');
      if (res.ok) {
        const data = await res.json();
        clientStore.setDevices(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const unsubscribe = clientStore.subscribe(() => {
      setDevices(clientStore.getDevices());
    });

    fetchDevices();

    return unsubscribe;
  }, []);

  const filteredDevices = filter === 'all'
    ? devices
    : devices.filter(d => d.status === filter);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
    window.location.href = '/login';
  };

  return (
    <div className="flex h-screen bg-gray-100">
      <div className="w-64 bg-white shadow-md">
        <div className="p-6">
          <h1 className="text-2xl font-bold text-gray-800">LisBridge</h1>
        </div>
        <nav className="mt-6">
          <a href="#" className="flex items-center px-6 py-3 text-gray-700 bg-gray-200">
            <Activity className="w-6 h-6" />
            <span className="mx-3">Devices</span>
          </a>
        </nav>
        <div className="absolute bottom-0 w-full p-6">
          <Button variant="outline" className="w-full" onClick={handleLogout}>
            <LogOut className="w-5 h-5 mr-2" />
            Logout
          </Button>
        </div>
      </div>
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="flex justify-between items-center p-6 bg-white border-b">
          <div>
            <h2 className="text-2xl font-semibold text-gray-800">Device Management</h2>
            <p className="text-sm text-gray-600">Monitor, add, and manage your lab devices.</p>
          </div>
          <Button onClick={() => setShowForm(true)}>
            <Plus className="w-5 h-5 mr-2" />
            Add Device
          </Button>
        </header>

        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-100 p-6">
          <Card className="p-4">
            <div className="flex items-center space-x-2 mb-4">
              <Button variant={filter === 'all' ? 'secondary' : 'ghost'} onClick={() => setFilter('all')}>All</Button>
              <Button variant={filter === 'online' ? 'secondary' : 'ghost'} onClick={() => setFilter('online')}>Online</Button>
              <Button variant={filter === 'offline' ? 'secondary' : 'ghost'} onClick={() => setFilter('offline')}>Offline</Button>
            </div>
            {loading ? (
              <div className="text-center py-12">Loading devices...</div>
            ) : (
              <DeviceTable
                devices={filteredDevices}
                onSelect={setSelected}
                onRefresh={fetchDevices}
              />
            )}
          </Card>
        </main>
      </div>

      {selected && (
        <DeviceModal
          device={selected}
          open={!!selected}
          onOpenChange={(open) => !open && setSelected(null)}
        />
      )}

      <AddDeviceForm
        open={showForm}
        onOpenChange={setShowForm}
        onSuccess={() => {
          setShowForm(false);
          fetchDevices();
        }}
      />
    </div>
  );
}