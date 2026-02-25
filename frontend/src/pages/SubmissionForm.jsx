import React, { useState } from 'react';
import api from '../api';
import { Upload, Calendar, CheckCircle, AlertCircle, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

function SubmissionForm() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        full_name: user?.full_name || '',
        email: '',
        division: '',
        department: '',
        training_type: '',
        competency_type: '',
        training_title: '',
        organizer: '',
        start_date: '',
        end_date: '',
        duration_hours: '',
    });
    const [file, setFile] = useState(null);
    const [status, setStatus] = useState({ type: '', message: '' });
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleFileChange = (e) => {
        if (e.target.files[0]) {
            setFile(e.target.files[0]);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        setStatus({ type: '', message: '' });

        const data = new FormData();
        Object.keys(formData).forEach(key => data.append(key, formData[key]));
        if (file) {
            data.append('certificate', file);
        }
        // Add User ID
        if (user) {
            data.append('user_id', user.id);
        }

        try {
            const response = await api.post('/api/submit.php', data, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            if (response.data.success) {
                setStatus({ type: 'success', message: 'Data berhasil disimpan!' });
                setTimeout(() => navigate('/dashboard'), 1500); // Redirect to dashboard
            } else {
                setStatus({ type: 'error', message: response.data.message || 'Terjadi kesalahan.' });
            }
        } catch (error) {
            console.error(error);
            setStatus({ type: 'error', message: 'Gagal menghubungi server.' });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-befa-teal py-8 px-4 sm:px-6 lg:px-8 font-sans">
            <div className="max-w-3xl mx-auto bg-white/80 backdrop-blur-md rounded-lg shadow-xl overflow-hidden border border-white/50">

                {/* Header */}
                <div className="bg-gradient-to-r from-teal-600 to-cyan-600 p-6 text-white flex justify-between items-center">
                    <div>
                        <h1 className="text-2xl font-bold">Input Data Training</h1>
                        <p className="mt-2 text-teal-100 text-sm">Welcome, {user?.full_name}</p>
                    </div>
                    <Link to="/dashboard" className="text-white hover:text-teal-200 flex items-center gap-1 text-sm bg-white/20 px-3 py-1 rounded">
                        <ArrowLeft size={16} /> Back
                    </Link>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="p-6 md:p-8 space-y-6">

                    {status.message && (
                        <div className={`p-4 rounded-md flex items-center gap-2 ${status.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                            {status.type === 'success' ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
                            <span>{status.message}</span>
                        </div>
                    )}

                    {/* Fields... (Keeping same logic) */}
                    {/* 1. Nama Lengkap (Auto-filled but editable) */}
                    <div>
                        <label className="label">1. Nama Lengkap sesuai KTP <span className="text-red-500">*</span></label>
                        <input required type="text" name="full_name" value={formData.full_name} onChange={handleChange} className="input-field" />
                    </div>

                    {/* 2. Email BEFA */}
                    <div>
                        <label className="label">2. Email BEFA <span className="text-red-500">*</span></label>
                        <input required type="email" name="email" value={formData.email} onChange={handleChange} className="input-field" />
                    </div>

                    {/* 3. Divisi */}
                    <div>
                        <label className="label">3. Divisi</label>
                        <select name="division" value={formData.division} onChange={handleChange} className="input-field">
                            <option value="">Select your answer</option>
                            {['Audit Compliance', 'Asset Management', 'Business Development', 'Commercial', 'Corporate Secretary', 'Estate Management', 'Finance, Accounting, Tax', 'Gov. & Com. Relations', 'HCGA', 'Land Acquisition', 'Legal', 'Project Development', 'Sales & Marketing', 'Strategic Management Office'].map(opt => (
                                <option key={opt} value={opt}>{opt}</option>
                            ))}
                        </select>
                    </div>

                    {/* 4. Departemen */}
                    <div>
                        <label className="label">4. Departemen <span className="text-red-500">*</span></label>
                        <select required name="department" value={formData.department} onChange={handleChange} className="input-field">
                            <option value="">Select your answer</option>
                            {[
                                'Accounting', 'Asset Management', 'Audit & Compliance', 'Budget', 'Business Development Tech',
                                'Community Relations', 'Corporate Secretary', 'Engineering & Construction', 'Estate Maintenance & Security',
                                'Estate Management', 'Finance', 'General Affairs', 'Government Relations', 'Human Capital', 'HSE',
                                'Information, Communication, & Technology', 'Investor Relation & Corp. Finance', 'Land Acquisition',
                                'Legal Corporate, Commercial, & Banking', 'Legal Land', 'Marketing & Communication', 'Planning',
                                'Procurement', 'Resto Madoka', 'Sales', 'Strategic Management Office', 'Supporting Property Management',
                                'Tax', 'Tenant Relations', 'External Affairs'
                            ].map(opt => (
                                <option key={opt} value={opt}>{opt}</option>
                            ))}
                        </select>
                    </div>

                    {/* 5. Tipe Training */}
                    <div>
                        <label className="label">5. Tipe Training <span className="text-red-500">*</span></label>
                        <div className="radio-group">
                            {['Training Tanpa Sertifikasi', 'Training Bersertifikasi', 'Coaching'].map((opt) => (
                                <label key={opt} className="radio-item cursor-pointer">
                                    <input required type="radio" name="training_type" value={opt} checked={formData.training_type === opt} onChange={handleChange} className="text-teal-600 focus:ring-teal-500" />
                                    <span className="text-gray-700">{opt}</span>
                                </label>
                            ))}
                        </div>
                    </div>

                    {/* 6. Jenis Kompetensi */}
                    <div>
                        <label className="label">6. Jenis Kompetensi Training <span className="text-red-500">*</span></label>
                        <div className="radio-group">
                            {['Kompetensi K3', 'Kompetensi Lainnya'].map((opt) => (
                                <label key={opt} className="radio-item cursor-pointer">
                                    <input required type="radio" name="competency_type" value={opt} checked={formData.competency_type === opt} onChange={handleChange} className="text-teal-600 focus:ring-teal-500" />
                                    <span className="text-gray-700">{opt}</span>
                                </label>
                            ))}
                        </div>
                    </div>

                    {/* 7. Judul Training */}
                    <div>
                        <label className="label">7. Judul Training <span className="text-red-500">*</span></label>
                        <input required type="text" name="training_title" value={formData.training_title} onChange={handleChange} className="input-field" />
                    </div>

                    {/* 8. Penyelenggara */}
                    <div>
                        <label className="label">8. Penyelenggara Training <span className="text-red-500">*</span></label>
                        <input required type="text" name="organizer" value={formData.organizer} onChange={handleChange} className="input-field" />
                    </div>

                    {/* 9 & 10. Tanggal */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="label">9. Tanggal Mulai <span className="text-red-500">*</span></label>
                            <div className="relative">
                                <input required type="date" name="start_date" value={formData.start_date} onChange={handleChange} className="input-field pr-10" />
                                <Calendar className="absolute right-3 top-3 text-gray-400 pointer-events-none" size={18} />
                            </div>
                        </div>
                        <div>
                            <label className="label">10. Tanggal Selesai <span className="text-red-500">*</span></label>
                            <div className="relative">
                                <input required type="date" name="end_date" value={formData.end_date} onChange={handleChange} className="input-field pr-10" />
                                <Calendar className="absolute right-3 top-3 text-gray-400 pointer-events-none" size={18} />
                            </div>
                        </div>
                    </div>

                    {/* 11. Durasi */}
                    <div>
                        <label className="label">11. Durasi Training (Jam) <span className="text-red-500">*</span></label>
                        <p className="text-xs text-gray-500 mb-2">Total jam (Contoh: 2 hari @ 4 jam = 8)</p>
                        <input required type="number" name="duration_hours" value={formData.duration_hours} onChange={handleChange} className="input-field" min="0" step="0.5" />
                    </div>

                    {/* 12. Upload */}
                    <div>
                        <label className="label">12. Upload sertifikat / daftar hadir <span className="text-red-500">*</span></label>
                        <div className="mt-2 border-2 border-dashed border-gray-300 rounded-lg p-6 flex flex-col items-center justify-center bg-gray-50 hover:bg-gray-100 transition-colors">
                            <Upload className="text-gray-400 mb-2" size={32} />
                            <input type="file" name="certificate" onChange={handleFileChange} className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-teal-50 file:text-teal-700 hover:file:bg-teal-100 cursor-pointer" />
                            <p className="text-xs text-gray-500 mt-2">Max limit: 10MB. Allowed: Word, Excel, PPT, PDF, Image</p>
                        </div>
                    </div>

                    {/* Submit */}
                    <div className="pt-4">
                        <button type="submit" disabled={isSubmitting} className="w-full md:w-auto bg-teal-600 hover:bg-teal-700 text-white font-bold py-2 px-6 rounded shadow-md transition-transform transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed">
                            {isSubmitting ? 'Submitting...' : 'Submit'}
                        </button>
                    </div>

                </form>
            </div>
        </div>
    );
}

export default SubmissionForm;
