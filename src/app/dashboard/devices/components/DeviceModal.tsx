// components/DeviceModal.tsx
'use client';

import { clientStore } from '@/lib/clientStore';
import { StatusBadge } from './StatusBadge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useState, useEffect, useTransition } from 'react';
import { format } from 'date-fns';
import { Device, TestResult } from '@/app/lib/store';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceArea,
} from 'recharts';

interface Props {
  device: Device;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function DeviceModal({ device: initialDevice, open, onOpenChange }: Props) {
  const [testResults, setTestResults] = useState<TestResult[]>([]);
  const [isPending, startTransition] = useTransition();

  const device = clientStore.getDevices().find(d => d.uuid === initialDevice.uuid) || initialDevice;

  const toggleStatus = async () => {
    const newStatus = device.status === 'online' ? 'offline' : 'online';
    clientStore.updateDeviceStatus(device.uuid, newStatus);

    try {
      const res = await fetch(`/api/devices/${device.uuid}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) throw new Error();
    } catch {
      clientStore.updateDeviceStatus(device.uuid, device.status);
      alert('Failed to update status — reverted');
    }
  };

  useEffect(() => {
    if (!open) {
      setTestResults([]);
      return;
    }

    startTransition(() => {
      fetch(`/api/devices/${device.uuid}/data`)
        .then(r => r.json())
        .then(data => setTestResults(data))
        .catch(() => setTestResults([]));
    });
  }, [open, device.uuid]);

  const glucoseData = testResults
    .filter(t => t.testType === 'Glucose')
    .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
    .slice(-7)
    .map(t => ({
      value: t.value,
      time: format(new Date(t.timestamp), 'HH:mm'),
      fullTime: format(new Date(t.timestamp), 'MMM d, HH:mm'),
      status: t.status,
    }));

  const CustomDot = (props: { cx?: number; cy?: number; payload?: TestResult }) => {
    const { cx, cy, payload } = props;
    if (!cx || !cy) return null;
    return (
      <circle
        cx={cx}
        cy={cy}
        r={payload?.status === 'abnormal' ? 7 : 5}
        fill={payload?.status === 'abnormal' ? '#ef4444' : '#3b82f6'}
        stroke={payload?.status === 'abnormal' ? '#991b1b' : '#1e40af'}
        strokeWidth={payload?.status === 'abnormal' ? 3 : 2}
      />
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>

      <DialogContent className="max-w-[95vw] w-[1600px] max-h-[95vh] overflow-y-auto p-8">
        <DialogHeader>
          <DialogTitle className="text-3xl font-bold text-center">{device.deviceName}</DialogTitle>
        </DialogHeader>

        <div className="mt-8 space-y-10">


          <div className="max-w-xl bg-linear-to-br from-blue-50 to-indigo-50 p-8 rounded-2xl shadow-lg">
            <h3 className="text-2xl font-bold mb-6 text-gray-800">Device Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-1 gap-6 text-lg">
              <div className="flex justify-between"><span className="text-gray-600">Device ID</span><span className="font-semibold">{device.deviceId}</span></div>
              <div className="flex justify-between"><span className="text-gray-600">Type</span><span className="font-semibold">{device.deviceType}</span></div>
              <div className="flex justify-between items-center"><span className="text-gray-600">Status</span><StatusBadge status={device.status} /></div>
              <div className="flex justify-between"><span className="text-gray-600">Last Updated</span><span className="font-medium">{format(new Date(device.lastUpdated), 'PPP p')}</span></div>
            </div>

            <Button
              onClick={toggleStatus}
              disabled={isPending}
              variant={device.status === 'online' ? 'destructive' : 'default'}
              size="lg"
              className="w-full mt-8 text-xl py-7 font-semibold"
            >
              {isPending ? 'Updating Status...' : `Set as ${device.status === 'online' ? 'Offline' : 'Online'}`}
            </Button>
          </div>

          <div className="bg-white border-2 border-gray-200 rounded-2xl shadow-xl overflow-hidden">
            <div className="px-8 py-6 bg-linear-to-r from-blue-600 to-indigo-600 text-white">
              <h3 className="text-2xl font-bold">Recent Test Results</h3>
            </div>
            <div className="p-4">
              {testResults.length === 0 ? (
                <div className="text-center py-16 text-gray-500 text-xl">Loading test results...</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[700px] text-left">
                    <thead className="bg-gray-50 text-gray-700 font-bold text-lg">
                      <tr>
                        <th className="px-8 py-5">Time</th>
                        <th className="px-8 py-5">Test Type</th>
                        <th className="px-8 py-5">Value</th>
                        <th className="px-8 py-5">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {testResults.slice(0, 12).map((r, i) => (
                        <tr key={i} className="border-t hover:bg-gray-50 transition-all text-base">
                          <td className="px-8 py-5 text-gray-600">{format(new Date(r.timestamp), 'p')}</td>
                          <td className="px-8 py-5 font-semibold text-gray-800">{r.testType}</td>
                          <td className="px-8 py-5 font-medium">{r.value} {r.unit}</td>
                          <td className="px-8 py-5">
                            <span className={`px-5 py-2 rounded-full text-sm font-bold tracking-wider ${r.status === 'normal'
                                ? 'bg-green-100 text-green-800'
                                : 'bg-red-100 text-red-800'
                              }`}>
                              {r.status.toUpperCase()}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          {/* Glucose Trend Chart */}
          {glucoseData.length > 0 && (
            <div className="bg-white border-2 border-gray-200 rounded-2xl shadow-xl p-8">
              <h3 className="text-2xl font-bold mb-8 text-center text-gray-800">
                Glucose Trend (Last {glucoseData.length} tests)
              </h3>
              <div className="h-96 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={glucoseData} margin={{ top: 30, right: 60, left: 40, bottom: 40 }}>
                    <CartesianGrid strokeDasharray="5 5" stroke="#e0e0e0" />
                    <XAxis
                      dataKey="time"
                      tick={{ fontSize: 16, fill: '#555' }}
                      tickMargin={15}
                    />
                    <YAxis
                      domain={[40, 220]}
                      tick={{ fontSize: 16, fill: '#555' }}
                      label={{ value: 'mg/dL', angle: -90, position: 'insideLeft', style: { fontSize: 20, fill: '#333' } }}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'white',
                        border: '2px solid #3b82f6',
                        borderRadius: '12px',
                        padding: '12px',
                        boxShadow: '0 10px 30px rgba(0,0,0,0.15)'
                      }}
                      labelStyle={{ fontWeight: 'bold', color: '#1e40af' }}
                    />
                    <ReferenceArea y1={70} y2={140} fill="#d1fae5" opacity={0.5} />
                    <Line
                      type="monotone"
                      dataKey="value"
                      stroke="#3b82f6"
                      strokeWidth={6}
                      dot={<CustomDot />}
                      activeDot={{ r: 14, stroke: '#1e40af', strokeWidth: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-8 flex flex-col sm:flex-row justify-between items-center gap-4 text-lg">
                <div className="flex items-center gap-4">
                  <div className="w-6 h-6 bg-green-300 rounded-full"></div>
                  <span className="font-bold">Normal range: 70–140 mg/dL</span>
                </div>
                <div className="text-3xl font-bold text-blue-600">
                  Latest: {glucoseData[glucoseData.length - 1].value} mg/dL
                </div>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}