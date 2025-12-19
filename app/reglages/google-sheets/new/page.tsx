'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { FiSave, FiX } from 'react-icons/fi';
import Link from 'next/link';

export default function NewConfigPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        sheet_url: '',
        worksheet_name: 'Sheet1',
        auth_type: 'oauth',
        is_active: true,
        use_polling: false,
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const response = await fetch('http://localhost:8005/google-sheets/config', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('tkn')}`,
                },
                body: JSON.stringify({
                    name: formData.name,
                    spreadsheetId: formData.sheet_url.match(/\/d\/([a-zA-Z0-9-_]+)/)?.[1] || '',
                    range: 'A1:Z1000',
                    sheetName: formData.worksheet_name,
                    isActive: formData.is_active,
                    syncInterval: formData.use_polling ? 5 : 10,
                }),
            });

            if (response.ok) {
                router.push('/reglages/google-sheets');
            } else {
                const error = await response.json();
                alert(`Error: ${error.message}`);
            }
        } catch (error) {
            console.error('Error creating config:', error);
            alert('Failed to create configuration');
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value,
        }));
    };

    return (
        <div className="p-6 max-w-4xl mx-auto">
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                    New Google Sheets Configuration
                </h1>
                <p className="text-gray-600 dark:text-gray-400 mt-1">
                    Connect a Google Sheet to sync data automatically
                </p>
            </div>

            <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-800 shadow-md rounded-lg p-6">
                <div className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Configuration Name *
                        </label>
                        <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            required
                            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                            placeholder="e.g., Budget 2024"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Google Sheet URL *
                        </label>
                        <input
                            type="text"
                            name="sheet_url"
                            value={formData.sheet_url}
                            onChange={handleChange}
                            required
                            pattern="https://docs\.google\.com/spreadsheets/.*"
                            title="Please enter a valid Google Sheets URL"
                            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                            placeholder="https://docs.google.com/spreadsheets/d/..."
                        />
                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                            Paste the full URL of your Google Sheet
                        </p>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Worksheet Name
                        </label>
                        <input
                            type="text"
                            name="worksheet_name"
                            value={formData.worksheet_name}
                            onChange={handleChange}
                            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                            placeholder="Sheet1"
                        />
                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                            The name of the specific worksheet/tab to sync
                        </p>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Authentication Type
                        </label>
                        <select
                            name="auth_type"
                            value={formData.auth_type}
                            onChange={handleChange}
                            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                        >
                            <option value="oauth">OAuth 2.0</option>
                            <option value="service_account">Service Account</option>
                        </select>
                    </div>

                    <div className="flex items-center gap-4">
                        <label className="flex items-center">
                            <input
                                type="checkbox"
                                name="is_active"
                                checked={formData.is_active}
                                onChange={handleChange}
                                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                            />
                            <span className="ml-2 text-sm text-gray-700 dark:text-gray-300">
                                Active
                            </span>
                        </label>

                        <label className="flex items-center">
                            <input
                                type="checkbox"
                                name="use_polling"
                                checked={formData.use_polling}
                                onChange={handleChange}
                                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                            />
                            <span className="ml-2 text-sm text-gray-700 dark:text-gray-300">
                                Enable Polling (Check every 5 minutes)
                            </span>
                        </label>
                    </div>
                </div>

                <div className="mt-8 flex justify-end gap-4">
                    <Link
                        href="/reglages/google-sheets"
                        className="px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center gap-2"
                    >
                        <FiX />
                        Cancel
                    </Link>
                    <button
                        type="submit"
                        disabled={loading}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2"
                    >
                        <FiSave />
                        {loading ? 'Saving...' : 'Save Configuration'}
                    </button>
                </div>
            </form>
        </div>
    );
}
