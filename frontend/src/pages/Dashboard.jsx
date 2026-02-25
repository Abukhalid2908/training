import React, { useEffect, useState } from 'react';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Download, LogOut, User, FileText, Trash2, LayoutGrid, Lock, ShieldCheck } from 'lucide-react';

export default function Dashboard() {
    const { user, logout } = useAuth();
    const [submissions, setSubmissions] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        fetchSubmissions();
    }, [user]);

    const totalHours = submissions.reduce((sum, item) => sum + parseFloat(item.duration_hours || 0), 0);

    const fetchSubmissions = async () => {
        try {
            const response = await api.get(`/api/list.php?user_id=${user.id}&role=${user.role}`);
            setSubmissions(response.data);
        } catch (error) {
            console.error("Error fetching data:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this submission?")) return;

        try {
            const response = await api.post('/api/delete.php', { id, role: user.role });
            if (response.data.success) {
                setSubmissions(submissions.filter(sub => sub.id !== id));
            } else {
                alert("Failed to delete: " + response.data.message);
            }
        } catch (error) {
            console.error("Error deleting:", error);
            alert("Error deleting submission.");
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 font-sans">
            {/* Navbar */}
            <nav className="bg-white shadow-sm border-b border-gray-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16">
                        <div className="flex items-center">
                            <FileText className="h-8 w-8 text-teal-600" />
                            <span className="ml-2 text-xl font-bold text-gray-900 mr-8">Training Docs</span>
                            {user?.role === 'admin' && (
                                <Link to="/reports" className="flex items-center px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:text-teal-600 hover:bg-gray-100">
                                    <LayoutGrid className="h-4 w-4 mr-1" /> Reports
                                </Link>
                            )}
                        </div>
                        <div className="flex items-center space-x-6">
                            {user?.role === 'admin' && (
                                <Link to="/users" className="text-gray-500 hover:text-teal-600 flex items-center text-sm font-medium" title="Manage Users">
                                    <ShieldCheck className="h-5 w-5 mr-1" /> Users
                                </Link>
                            )}

                            <div className="flex items-center text-sm text-gray-500 gap-4">
                                <span className="flex items-center"><User className="h-4 w-4 mr-1" /> {user?.full_name}</span>
                                <Link to="/change-password" title="Change Password" className="text-gray-400 hover:text-teal-600">
                                    <Lock className="h-4 w-4" />
                                </Link>
                            </div>

                            <button onClick={handleLogout} className="text-red-500 hover:text-red-700 p-2 rounded-full hover:bg-red-50" title="Logout">
                                <LogOut className="h-5 w-5" />
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            {/* Content */}
            < div className="max-w-7xl mx-auto py-10 px-4 sm:px-6 lg:px-8" >
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
                    {user?.role !== 'admin' && (
                        <Link to="/add" className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-teal-600 hover:bg-teal-700">
                            <Plus className="mr-2 h-4 w-4" /> Add New
                        </Link>
                    )}
                </div>

                {/* Total Duration Banner */}
                {user.role !== 'admin' && (
                    <div className="bg-white overflow-hidden shadow rounded-lg mb-6">
                        <div className="px-4 py-5 sm:p-6 flex items-center">
                            <div className="p-3 rounded-full bg-teal-100 text-teal-600 mr-4">
                                <LayoutGrid className="h-6 w-6" />
                            </div>
                            <div>
                                <p className="text-sm font-medium text-gray-500 truncate">Total Training Hours</p>
                                <p className="mt-1 text-3xl font-semibold text-gray-900">{totalHours.toFixed(1)} <span className="text-sm text-gray-500 font-normal">hours</span></p>
                            </div>
                        </div>
                    </div>
                )}

                {
                    loading ? (
                        <div className="text-center py-10">Loading...</div>
                    ) : (
                        <div className="bg-white shadow overflow-hidden sm:rounded-lg">
                            {submissions.length === 0 ? (
                                <div className="p-6 text-center text-gray-500">
                                    No submissions found. Click "Add New" to certify your training.
                                </div>
                            ) : (
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                                            {user.role === 'admin' && <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Participant</th>}
                                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Training Title</th>
                                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                                            <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Duration (h)</th>
                                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {submissions.map((item) => (
                                            <tr key={item.id} className="hover:bg-gray-50">
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{item.start_date}</td>
                                                {user.role === 'admin' && <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{item.full_name}</td>}
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item.training_title}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${item.training_type.includes('Sertifikasi') ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'}`}>
                                                        {item.training_type}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-semibold text-gray-900">{parseFloat(item.duration_hours).toFixed(1)}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium flex gap-3">
                                                    {item.certificate_path ? (
                                                        <a href={`/${item.certificate_path}`} target="_blank" rel="noopener noreferrer" className="text-teal-600 hover:text-teal-900 flex items-center bg-teal-50 px-2 py-1 rounded border border-teal-200" title="View/Download">
                                                            <Download className="h-4 w-4 mr-1" /> View
                                                        </a>
                                                    ) : (
                                                        <span className="text-gray-400 text-xs italic">No File</span>
                                                    )}
                                                    {(user.role === 'admin' || user.id === item.user_id) && (
                                                        <Link to={`/edit/${item.id}`} className="text-blue-600 hover:text-blue-900 p-1" title="Edit">
                                                            <FileText className="h-4 w-4" />
                                                        </Link>
                                                    )}
                                                    {user.role === 'admin' && (
                                                        <button onClick={() => handleDelete(item.id)} className="text-red-400 hover:text-red-600 p-1" title="Delete">
                                                            <Trash2 className="h-4 w-4" />
                                                        </button>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    )
                }
            </div >
        </div >
    );
}
