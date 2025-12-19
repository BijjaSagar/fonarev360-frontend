'use client';

import { useState, useEffect } from 'react';
import { io, Socket } from 'socket.io-client';
import { FiActivity, FiDatabase, FiRefreshCw, FiCheckCircle, FiXCircle, FiWifi, FiWifiOff } from 'react-icons/fi';

interface SyncEvent {
    configId: number;
    timestamp: string;
    status: string;
    message?: string;
    stats?: any;
}

interface BudgetData {
    id: number;
    config_id: number;
    data: any;
    synced_at: string;
}

export default function DashboardPage() {
    const [socket, setSocket] = useState<Socket | null>(null);
    const [connected, setConnected] = useState(false);
    const [syncEvents, setSyncEvents] = useState<SyncEvent[]>([]);
    const [budgetData, setBudgetData] = useState<BudgetData[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const newSocket = io('http://localhost:8005/google-sheets', {
            transports: ['websocket'],
            reconnection: true,
            reconnectionDelay: 1000,
            reconnectionAttempts: 3,
        });

        newSocket.on('connect', () => {
            setConnected(true);
        });

        newSocket.on('disconnect', () => {
            setConnected(false);
        });

        newSocket.on('connect_error', () => {
            setConnected(false);
        });

        newSocket.on('sync:started', (data: SyncEvent) => {
            setSyncEvents((prev) => [data, ...prev].slice(0, 10));
        });

        newSocket.on('sync:completed', (data: SyncEvent) => {
            setSyncEvents((prev) => [data, ...prev].slice(0, 10));
            fetchBudgetData();
        });

        newSocket.on('sync:failed', (data: SyncEvent) => {
            setSyncEvents((prev) => [data, ...prev].slice(0, 10));
        });

        newSocket.on('data:updated', (data: any) => {
            fetchBudgetData();
        });

        setSocket(newSocket);

        fetchBudgetData();

        return () => {
            newSocket.close();
        };
    }, []);

    const fetchBudgetData = async () => {
        try {
            const response = await fetch('http://localhost:8005/google-sheets/logs');
            if (response.ok) {
                const data = await response.json();
                setBudgetData(data);
            }
        } catch (error) {
            // Silently handle error - backend might not be running
            setBudgetData([]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 via-gray-100 to-gray-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
            <div className="w-full px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
                {/* Header */}
                <div className="mb-6 sm:mb-8">
                    <div className="flex flex-col gap-3 sm:gap-4">
                        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                            <div className="flex-1">
                                <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white">
                                    Google Sheets Dashboard
                                </h1>
                                <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 mt-1">
                                    Real-time sync status and budget data monitoring
                                </p>
                            </div>
                            <div className="flex items-center gap-2 px-3 py-1.5 sm:px-4 sm:py-2 rounded-full bg-white dark:bg-gray-800 shadow-md self-start">
                                {connected ? (
                                    <>
                                        <FiWifi className="h-4 w-4 sm:h-5 sm:w-5 text-green-500 animate-pulse" />
                                        <span className="text-xs sm:text-sm font-medium text-green-600 dark:text-green-400">Live</span>
                                    </>
                                ) : (
                                    <>
                                        <FiWifiOff className="h-4 w-4 sm:h-5 sm:w-5 text-red-500" />
                                        <span className="text-xs sm:text-sm font-medium text-red-600 dark:text-red-400">Offline</span>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 lg:gap-6 mb-6 sm:mb-8">
                    {/* Connection Status Card */}
                    <div className="group relative bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl sm:rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 p-4 sm:p-6 overflow-hidden">
                        <div className="absolute top-0 right-0 w-24 h-24 sm:w-32 sm:h-32 bg-white opacity-10 rounded-full -mr-12 sm:-mr-16 -mt-12 sm:-mt-16"></div>
                        <div className="relative">
                            <div className="flex items-center justify-between mb-3 sm:mb-4">
                                <div className="p-2 sm:p-3 bg-white bg-opacity-20 rounded-lg sm:rounded-xl backdrop-blur-sm">
                                    {connected ? (
                                        <FiCheckCircle className="h-5 w-5 sm:h-6 sm:w-6 lg:h-8 lg:w-8 text-white" />
                                    ) : (
                                        <FiXCircle className="h-5 w-5 sm:h-6 sm:w-6 lg:h-8 lg:w-8 text-white" />
                                    )}
                                </div>
                            </div>
                            <p className="text-white text-opacity-90 text-xs font-medium mb-1">Connection Status</p>
                            <p className="text-xl sm:text-2xl lg:text-3xl font-bold text-white">
                                {connected ? 'Connected' : 'Disconnected'}
                            </p>
                        </div>
                    </div>

                    {/* Total Records Card */}
                    <div className="group relative bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl sm:rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 p-4 sm:p-6 overflow-hidden">
                        <div className="absolute top-0 right-0 w-24 h-24 sm:w-32 sm:h-32 bg-white opacity-10 rounded-full -mr-12 sm:-mr-16 -mt-12 sm:-mt-16"></div>
                        <div className="relative">
                            <div className="flex items-center justify-between mb-3 sm:mb-4">
                                <div className="p-2 sm:p-3 bg-white bg-opacity-20 rounded-lg sm:rounded-xl backdrop-blur-sm">
                                    <FiDatabase className="h-5 w-5 sm:h-6 sm:w-6 lg:h-8 lg:w-8 text-white" />
                                </div>
                            </div>
                            <p className="text-white text-opacity-90 text-xs font-medium mb-1">Total Records</p>
                            <p className="text-xl sm:text-2xl lg:text-3xl font-bold text-white">
                                {budgetData.length}
                            </p>
                        </div>
                    </div>

                    {/* Recent Syncs Card */}
                    <div className="group relative bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl sm:rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 p-4 sm:p-6 overflow-hidden sm:col-span-2 lg:col-span-1">
                        <div className="absolute top-0 right-0 w-24 h-24 sm:w-32 sm:h-32 bg-white opacity-10 rounded-full -mr-12 sm:-mr-16 -mt-12 sm:-mt-16"></div>
                        <div className="relative">
                            <div className="flex items-center justify-between mb-3 sm:mb-4">
                                <div className="p-2 sm:p-3 bg-white bg-opacity-20 rounded-lg sm:rounded-xl backdrop-blur-sm">
                                    <FiActivity className="h-5 w-5 sm:h-6 sm:w-6 lg:h-8 lg:w-8 text-white" />
                                </div>
                            </div>
                            <p className="text-white text-opacity-90 text-xs font-medium mb-1">Recent Syncs</p>
                            <p className="text-xl sm:text-2xl lg:text-3xl font-bold text-white">
                                {syncEvents.length}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Data Sections */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Recent Sync Events */}
                    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg hover:shadow-xl transition-shadow duration-300 p-6">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
                                <FiRefreshCw className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                            </div>
                            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                                Recent Sync Events
                            </h2>
                        </div>
                        <div className="space-y-3 max-h-96 overflow-y-auto">
                            {syncEvents.length === 0 ? (
                                <div className="text-center py-12">
                                    <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-full mb-4">
                                        <FiRefreshCw className="h-8 w-8 text-gray-400" />
                                    </div>
                                    <p className="text-gray-500 dark:text-gray-400 text-sm">No sync events yet</p>
                                    <p className="text-gray-400 dark:text-gray-500 text-xs mt-1">Events will appear here when syncing starts</p>
                                </div>
                            ) : (
                                syncEvents.map((event, index) => (
                                    <div
                                        key={index}
                                        className="flex items-start gap-3 p-4 bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-750 rounded-xl hover:shadow-md transition-all duration-200"
                                    >
                                        <div className={`mt-1 p-2 rounded-lg ${event.status === 'completed' ? 'bg-green-100 dark:bg-green-900 text-green-600 dark:text-green-400' :
                                            event.status === 'failed' ? 'bg-red-100 dark:bg-red-900 text-red-600 dark:text-red-400' :
                                                'bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-400'
                                            }`}>
                                            {event.status === 'completed' ? <FiCheckCircle className="h-4 w-4" /> :
                                                event.status === 'failed' ? <FiXCircle className="h-4 w-4" /> :
                                                    <FiRefreshCw className="h-4 w-4" />}
                                        </div>
                                        <div className="flex-1">
                                            <p className="text-sm font-semibold text-gray-900 dark:text-white">
                                                Config #{event.configId} - {event.status}
                                            </p>
                                            {event.message && (
                                                <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                                                    {event.message}
                                                </p>
                                            )}
                                            <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                                                {new Date(event.timestamp).toLocaleString()}
                                            </p>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    {/* Latest Budget Data */}
                    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg hover:shadow-xl transition-shadow duration-300 p-6">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-2 bg-purple-100 dark:bg-purple-900 rounded-lg">
                                <FiDatabase className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                            </div>
                            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                                Latest Budget Data
                            </h2>
                        </div>
                        <div className="space-y-3 max-h-96 overflow-y-auto">
                            {loading ? (
                                <div className="flex flex-col items-center justify-center py-12">
                                    <div className="animate-spin rounded-full h-12 w-12 border-4 border-purple-200 border-t-purple-600 mb-4"></div>
                                    <p className="text-gray-500 dark:text-gray-400 text-sm">Loading data...</p>
                                </div>
                            ) : budgetData.length === 0 ? (
                                <div className="text-center py-12">
                                    <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-full mb-4">
                                        <FiDatabase className="h-8 w-8 text-gray-400" />
                                    </div>
                                    <p className="text-gray-500 dark:text-gray-400 text-sm">No data synced yet</p>
                                    <p className="text-gray-400 dark:text-gray-500 text-xs mt-1">Data will appear here after first sync</p>
                                </div>
                            ) : (
                                budgetData.slice(0, 10).map((item) => (
                                    <div
                                        key={item.id}
                                        className="p-4 bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-750 rounded-xl hover:shadow-md transition-all duration-200"
                                    >
                                        <div className="flex justify-between items-start">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                                                    <p className="text-sm font-semibold text-gray-900 dark:text-white">
                                                        Record #{item.id}
                                                    </p>
                                                </div>
                                                <p className="text-xs text-gray-600 dark:text-gray-400 mt-1 ml-4">
                                                    Config: {item.config_id}
                                                </p>
                                            </div>
                                            <p className="text-xs text-gray-500 dark:text-gray-500">
                                                {new Date(item.synced_at).toLocaleString()}
                                            </p>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
