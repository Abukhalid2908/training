import React, { useEffect, useState } from 'react';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Download, FileText, Filter, LayoutGrid, Trophy } from 'lucide-react';
import * as XLSX from 'xlsx';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine,
    RadialBarChart, RadialBar
} from 'recharts';

export default function Reports() {
    const { user } = useAuth();
    const [data, setData] = useState([]);
    const [filteredData, setFilteredData] = useState([]);
    const [loading, setLoading] = useState(true);

    // Chart Data
    const [deptData, setDeptData] = useState([]);
    const [userData, setUserData] = useState([]);
    const [overallProgress, setOverallProgress] = useState(0);

    // Filters
    const [filterDiv, setFilterDiv] = useState('');
    const [filterDept, setFilterDept] = useState('');
    const [filterName, setFilterName] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');

    const [employeeSummary, setEmployeeSummary] = useState([]);

    // Stats
    const [stats, setStats] = useState({
        totalSubmissions: 0,
        totalHours: 0,
        uniqueEmployees: 0,
        byType: {}
    });

    const navigate = useNavigate();

    useEffect(() => {
        if (user && user.role !== 'admin') {
            navigate('/dashboard');
            return;
        }
        fetchData();
    }, [user]);

    useEffect(() => {
        applyFilters();
    }, [data, filterDiv, filterDept, filterName, startDate, endDate]);

    const fetchData = async () => {
        try {
            // Get ALL data as admin
            const response = await api.get(`/api/list.php?user_id=${user.id}&role=admin`);
            setData(response.data);
        } catch (error) {
            console.error("Error fetching report data:", error);
        } finally {
            setLoading(false);
        }
    };

    const applyFilters = () => {
        let result = data;

        if (filterDiv) {
            result = result.filter(item => item.division === filterDiv);
        }
        if (filterDept) {
            result = result.filter(item => item.department === filterDept);
        }
        if (filterName) {
            result = result.filter(item => item.full_name.toLowerCase().includes(filterName.toLowerCase()));
        }
        if (startDate) {
            result = result.filter(item => item.start_date >= startDate);
        }
        if (endDate) {
            result = result.filter(item => item.start_date <= endDate);
        }

        setFilteredData(result);
        calculateStats(result);
    };

    const calculateStats = (dataset) => {
        const totalSubmissions = dataset.length;
        const totalHours = dataset.reduce((sum, item) => sum + parseFloat(item.duration_hours || 0), 0);
        const uniqueEmployees = new Set(dataset.map(item => item.full_name)).size;

        // Group by Type
        const byType = dataset.reduce((acc, item) => {
            acc[item.training_type] = (acc[item.training_type] || 0) + 1;
            return acc;
        }, {});

        // Employee Summary
        const summaryMap = {};
        dataset.forEach(item => {
            if (!summaryMap[item.full_name]) {
                summaryMap[item.full_name] = {
                    name: item.full_name,
                    department: item.department,
                    totalHours: 0
                };
            }
            summaryMap[item.full_name].totalHours += parseFloat(item.duration_hours || 0);
        });
        setEmployeeSummary(Object.values(summaryMap).sort((a, b) => b.totalHours - a.totalHours));

        setStats({ totalSubmissions, totalHours, uniqueEmployees, byType });
        prepareCharts(dataset);
    };

    const prepareCharts = (dataset) => {
        const TARGET = 40;

        // 1. Department Performance (Avg Hours)
        const deptMap = {};
        dataset.forEach(item => {
            if (!deptMap[item.department]) deptMap[item.department] = { total: 0, users: new Set() };
            deptMap[item.department].total += parseFloat(item.duration_hours || 0);
            deptMap[item.department].users.add(item.full_name);
        });

        const dData = Object.keys(deptMap).map(dept => ({
            name: dept,
            avg: (deptMap[dept].total / (deptMap[dept].users.size || 1)).toFixed(1),
            target: TARGET
        })).sort((a, b) => b.avg - a.avg).slice(0, 10); // Top 10 Depts
        setDeptData(dData);

        // 2. Individual Performance (Total Hours)
        const userMap = {};
        dataset.forEach(item => {
            userMap[item.full_name] = (userMap[item.full_name] || 0) + parseFloat(item.duration_hours || 0);
        });

        const uData = Object.keys(userMap).map(u => ({
            name: u,
            hours: userMap[u].toFixed(1),
            target: TARGET
        })).sort((a, b) => b.hours - a.hours).slice(0, 10); // Top 10 Users
        setUserData(uData);

        // 3. Overall Average Gauge
        const avgAll = Object.values(userMap).reduce((a, b) => a + b, 0) / (Object.keys(userMap).length || 1);
        const progress = Math.min(100, (avgAll / TARGET) * 100);
        setOverallProgress(progress);
    };

    const exportToExcel = () => {
        const ws = XLSX.utils.json_to_sheet(filteredData);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Reports");
        XLSX.writeFile(wb, "Training_Report_" + new Date().toISOString().slice(0, 10) + ".xlsx");
    };

    if (loading) return <div className="p-10 text-center">Loading Report Data...</div>;

    return (
        <div className="min-h-screen bg-gray-50 font-sans p-4 sm:p-8">
            {/* Header */}
            <div className="max-w-7xl mx-auto mb-8 flex flex-col md:flex-row justify-between items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
                        <LayoutGrid className="text-teal-600" /> KPI Dashboard
                    </h1>
                    <p className="text-gray-500">Target: 40 Hours / Employee / Year</p>
                </div>
                <div className="flex gap-3">
                    <Link to="/dashboard" className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-md hover:bg-gray-50 text-gray-700 shadow-sm">
                        <ArrowLeft size={16} /> Dashboard
                    </Link>
                    <button onClick={exportToExcel} className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-md shadow-sm">
                        <Download size={16} /> Export
                    </button>
                </div>
            </div>

            <div className="max-w-7xl mx-auto space-y-8">

                {/* KPI Gauge & Stats */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-white p-6 rounded-lg shadow-sm flex items-center justify-center flex-col">
                        <h3 className="text-gray-500 text-sm mb-2 font-semibold">Average Achievement</h3>
                        <div className="relative w-40 h-40 flex items-center justify-center">
                            {/* Background Trophy (Gray/Outline) */}
                            <Trophy size={140} className="text-gray-200 absolute" strokeWidth={1} />

                            {/* Filled Trophy (Colored) - Clipped */}
                            <div className="absolute bottom-0 w-full flex items-center justify-center overflow-hidden transition-all duration-1000 ease-out"
                                style={{ height: `${Math.min(100, overallProgress)}%` }}>
                                <Trophy size={140} className={`text-yellow-500 drop-shadow-lg ${overallProgress >= 100 ? 'animate-pulse' : ''}`} fill="currentColor" strokeWidth={1} />
                            </div>

                            {/* Percentage Text */}
                            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center mt-4">
                                <span className={`text-2xl font-bold ${overallProgress >= 50 ? 'text-white drop-shadow-md' : 'text-gray-700'}`}>
                                    {overallProgress.toFixed(0)}%
                                </span>
                            </div>
                        </div>
                        <p className="text-sm text-gray-500 mt-2">of 40h Target</p>
                    </div>

                    <div className="col-span-1 md:col-span-2 grid grid-cols-2 gap-4">
                        <div className="bg-white p-6 rounded-lg shadow-sm border-l-4 border-blue-500">
                            <p className="text-gray-500 text-sm">Total Trainees</p>
                            <p className="text-3xl font-bold text-gray-900">{stats.uniqueEmployees}</p>
                        </div>
                        <div className="bg-white p-6 rounded-lg shadow-sm border-l-4 border-teal-500">
                            <p className="text-gray-500 text-sm">Total Hours</p>
                            <p className="text-3xl font-bold text-gray-900">{stats.totalHours.toFixed(1)} h</p>
                        </div>
                        <div className="bg-white p-6 rounded-lg shadow-sm border-l-4 border-purple-500">
                            <p className="text-gray-500 text-sm">Submissions</p>
                            <p className="text-3xl font-bold text-gray-900">{stats.totalSubmissions}</p>
                        </div>
                        <div className="bg-white p-6 rounded-lg shadow-sm border-l-4 border-orange-500">
                            <p className="text-gray-500 text-sm">Most Common Type</p>
                            <p className="text-xl font-bold text-gray-900 truncate">
                                {Object.entries(stats.byType).sort((a, b) => b[1] - a[1])[0]?.[0] || '-'}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Graphs Area */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                    {/* Department Chart */}
                    <div className="bg-white p-6 rounded-lg shadow-sm">
                        <h3 className="text-lg font-bold text-gray-800 mb-4">Top Departments (Avg Hours)</h3>
                        <div className="h-80">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={deptData} layout="vertical" margin={{ left: 40 }}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis type="number" domain={[0, 'auto']} />
                                    <YAxis dataKey="name" type="category" width={100} tick={{ fontSize: 12 }} />
                                    <Tooltip />
                                    <ReferenceLine x={40} stroke="red" strokeDasharray="3 3" label="Target" />
                                    <Bar dataKey="avg" fill="#0D9488" name="Avg Hours" radius={[0, 4, 4, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Individual Chart */}
                    <div className="bg-white p-6 rounded-lg shadow-sm">
                        <h3 className="text-lg font-bold text-gray-800 mb-4">Top Employees (Total Hours)</h3>
                        <div className="h-80">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={userData} layout="vertical" margin={{ left: 40 }}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis type="number" domain={[0, 'auto']} />
                                    <YAxis dataKey="name" type="category" width={100} tick={{ fontSize: 12 }} />
                                    <Tooltip />
                                    <ReferenceLine x={40} stroke="red" strokeDasharray="3 3" label="Target" />
                                    <Bar dataKey="hours" fill="#3B82F6" name="Total Hours" radius={[0, 4, 4, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>

                {/* Filters */}
                <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                    <h3 className="text-lg font-semibold mb-4 flex items-center gap-2"><Filter size={18} /> Data Filters</h3>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div>
                            <label className="text-sm text-gray-500 block mb-1">Division</label>
                            <select className="w-full border rounded p-2" value={filterDiv} onChange={e => setFilterDiv(e.target.value)}>
                                <option value="">All Divisions</option>
                                {[...new Set(data.map(i => i.division))].sort().map(d => <option key={d} value={d}>{d}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="text-sm text-gray-500 block mb-1">Department</label>
                            <select className="w-full border rounded p-2" value={filterDept} onChange={e => setFilterDept(e.target.value)}>
                                <option value="">All Departments</option>
                                {[...new Set(data.map(i => i.department))].sort().map(d => <option key={d} value={d}>{d}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="text-sm text-gray-500 block mb-1">Employee Name</label>
                            <input type="text" className="w-full border rounded p-2" placeholder="Search..." value={filterName} onChange={e => setFilterName(e.target.value)} />
                        </div>
                        <div>
                            <label className="text-sm text-gray-500 block mb-1">Start Date</label>
                            <input type="date" className="w-full border rounded p-2" value={startDate} onChange={e => setStartDate(e.target.value)} />
                        </div>
                        <div>
                            <label className="text-sm text-gray-500 block mb-1">End Date</label>
                            <input type="date" className="w-full border rounded p-2" value={endDate} onChange={e => setEndDate(e.target.value)} />
                        </div>
                    </div>
                </div>

                {/* Employee Summary Table */}
                <div className="bg-white shadow rounded-lg overflow-hidden border border-gray-200">
                    <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
                        <h3 className="text-lg font-bold text-gray-900">Employee Summary</h3>
                    </div>
                    <div className="overflow-x-auto max-h-96">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50 sticky top-0">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Participant Name</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Department</th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Total Hours</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {employeeSummary.map((item, idx) => (
                                    <tr key={idx} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900">{item.name}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-gray-500">{item.department}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-gray-900 font-bold">{item.totalHours.toFixed(1)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Detailed Table */}
                <div className="bg-white shadow rounded-lg overflow-hidden border border-gray-200">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    {['Date', 'Participant', 'Division', 'Department', 'Type', 'Training Title', 'Duration (h)'].map(h => (
                                        <th key={h} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {filteredData.map((item) => (
                                    <tr key={item.id} className="hover:bg-gray-50 text-sm">
                                        <td className="px-6 py-4 whitespace-nowrap text-gray-500">{item.start_date}</td>
                                        <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900">{item.full_name}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-gray-500">{item.division}</td>
                                        <td className="px-6 py-4 whitespace-normal break-words text-gray-500 max-w-xs">{item.department}</td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`px-2 py-1 text-xs rounded-full ${item.training_type.includes('Sertifikasi') ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'}`}>
                                                {item.training_type}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-normal break-words text-gray-900 max-w-xs">{item.training_title}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-gray-900 font-semibold text-right">{item.duration_hours}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {filteredData.length === 0 && <div className="p-6 text-center text-gray-500">No data found matching filters.</div>}
                    </div>
                </div>

            </div>
        </div>
    );
}
