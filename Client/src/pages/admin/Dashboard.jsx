import React, { useEffect } from 'react';
import {
    Building2,
    Users,
    ClipboardList,
    AlertCircle,
    TrendingUp,
    Video,
    ExternalLink,
    ChevronRight,
    Home,
    Bell
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import toast from 'react-hot-toast';

import { apiConnector } from '../../services/apiConnector';
import { DASHBOARD_API, FLAT_REQUEST_API, NOTICE_API } from '../../services/apis';

import { updateStats, setRecentRequests, setLoading, setError } from '../../store/slices/dashboardSlice';

// COMMON UI COMPONENTS
import StatCard from '../../components/common/StatCard';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';

const Dashboard = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { stats, recentRequests, loading, error } = useSelector((state) => state.dashboard);
    const [recentNotices, setRecentNotices] = React.useState([]);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                dispatch(setLoading(true));
                console.log('Fetching dashboard data...');

                const res = await apiConnector("GET", DASHBOARD_API.GET_STATS);
                console.log('Dashboard API Response:', res);

                if (res && res.success) {
                    console.log('Stats data:', res.data?.stats);
                    dispatch(updateStats(res.data.stats || {}));

                    if (res.data.recentActivities) {
                        console.log('Recent activities:', res.data.recentActivities);
                        setRecentNotices(res.data.recentActivities.notices || []);
                    }

                    // Fetch Recent Requests (Flat Requests)
                    try {
                        const requestsRes = await apiConnector("GET", FLAT_REQUEST_API.GET_ALL);
                        if (requestsRes.success) {
                            const sortedRequests = (requestsRes.data || []).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
                            dispatch(setRecentRequests(sortedRequests));
                        }
                    } catch (reqErr) {
                        console.error("Failed to fetch recent requests:", reqErr);
                    }

                    // Fetch Recent Notices
                    try {
                        const noticesRes = await apiConnector("GET", NOTICE_API.GET_ALL);
                        if (noticesRes.success) {
                            setRecentNotices(noticesRes.data || []);
                        }
                    } catch (noticeErr) {
                        console.error("Failed to fetch notices:", noticeErr);
                    }
                } else {
                    console.warn('API response not successful:', res);
                    dispatch(setError('Failed to fetch dashboard data'));
                    toast.error('Failed to load dashboard data');
                }
            } catch (err) {
                console.error("Dashboard Fetch Error:", err);
                dispatch(setError(err.message || 'Failed to fetch dashboard data'));
                toast.error('Unable to load dashboard data. Please refresh the page.');
            }
        };
        fetchDashboardData();
    }, [dispatch]);

    const statsConfig = [
        {
            label: 'Total Flats',
            value: stats.totalFlats || 0,
            icon: Building2,
            path: '/admin/flats',
            colorClass: 'bg-blue-50 text-blue-600',
            subStats: [
                { label: 'Occupied', value: stats.occupiedFlats || 0, color: 'text-blue-500' },
                { label: 'Vacant', value: stats.availableFlats || 0, color: 'text-slate-400' },
                { label: 'Wings', value: '4', color: 'text-indigo-400' }
            ]
        },
        {
            label: 'Total Residents',
            value: stats.totalResidents || 0,
            icon: Users,
            path: '/admin/residents',
            colorClass: 'bg-emerald-50 text-emerald-600',
            subStats: [
                { label: 'Owners', value: stats.totalResidents || 0, color: 'text-emerald-500' },
                { label: 'Verified', value: stats.totalResidents || 0, color: 'text-teal-400' },
                { label: 'New', value: '0', color: 'text-slate-400' }
            ]
        },
        {
            label: 'Maintenance',
            value: `₹${stats.totalMaintenanceAmount || 0}`,
            icon: ClipboardList,
            path: '/admin/maintenance',
            colorClass: 'bg-amber-50 text-amber-600',
            subStats: [
                { label: 'Paid', value: `₹${stats.paidMaintenanceAmount || 0}`, color: 'text-emerald-500' },
                { label: 'Unpaid', value: `₹${stats.unpaidMaintenanceAmount || 0}`, color: 'text-amber-500' },
                { label: 'Records', value: stats.totalMaintenance || 0, color: 'text-slate-400' }
            ]
        },
        {
            label: 'Notices',
            value: stats.totalNotices || 0,
            icon: Bell,
            path: '/admin/notices',
            colorClass: 'bg-purple-50 text-purple-600',
            subStats: [
                { label: 'Total', value: stats.totalNotices || 0, color: 'text-purple-500' },
                { label: 'Recent', value: recentNotices.length || 0, color: 'text-indigo-400' },
                { label: 'Active', value: stats.totalNotices || 0, color: 'text-slate-400' }
            ]
        },
        {
            label: 'Complaints',
            value: stats.totalComplaints || 0,
            icon: AlertCircle,
            path: '/admin/complaints',
            colorClass: 'bg-rose-50 text-rose-600',
            subStats: [
                { label: 'Pending', value: stats.pendingComplaints || 0, color: 'text-rose-500' },
                { label: 'Resolved', value: stats.resolvedComplaints || 0, color: 'text-emerald-500' },
                { label: 'Total', value: stats.totalComplaints || 0, color: 'text-slate-400' }
            ]
        }
    ];

    return (
        <div className="animate-in fade-in duration-700 pb-10">
            {loading && (
                <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-blue-600 font-medium">Loading dashboard data...</p>
                </div>
            )}

            {error && (
                <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-red-600 font-medium">Error: {error}</p>
                    <button
                        onClick={() => window.location.reload()}
                        className="mt-2 px-3 py-1 bg-red-600 text-white rounded text-sm hover:bg-red-700"
                    >
                        Retry
                    </button>
                </div>
            )}

            <div className="mb-8">
                <h1 className="text-3xl font-black text-slate-800 tracking-tight">Welcome, Secretary</h1>
                <p className="text-slate-500 mt-1 flex items-center gap-2 font-medium">
                    <TrendingUp className="w-4 h-4 text-emerald-500" />
                    Everything looks good in Gokuldham today.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
                {statsConfig.map((stat, index) => {
                    console.log(`Stat ${stat.label}:`, stat.value); // Debug log
                    return (
                        <StatCard
                            key={index}
                            {...stat}
                            onClick={() => navigate(stat.path)}
                            delay={0.1 * index}
                        />
                    );
                })}
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-10">
                {/* Recent Requests */}
                <Card className="lg:col-span-2 p-4 sm:p-8 relative transition-all hover:shadow-indigo-100/50">
                    <div className="flex items-center justify-between flex-wrap gap-3 mb-8">
                        <h2 className="text-xl font-black text-slate-800 flex items-center gap-2 uppercase tracking-tight">
                            Recent Requests
                            {stats.pendingComplaints > 0 && (
                                <span className="text-[10px] bg-amber-50 text-amber-600 px-2.5 py-1 rounded-full border border-amber-100 font-black">Review Required</span>
                            )}
                        </h2>
                        <button
                            onClick={() => navigate('/admin/requests')}
                            className="text-indigo-600 font-bold text-xs hover:underline flex items-center gap-1 group"
                        >
                            View All <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                        </button>
                    </div>
                    <div className="space-y-4">
                        {(recentRequests || []).slice(0, 3).map((req) => (
                            <div key={req._id || req.id} className="group flex items-center gap-5 p-4 rounded-2xl sm:rounded-[2rem] hover:bg-slate-50 transition-all border border-transparent hover:border-slate-100">
                                <div className="w-14 h-14 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600 font-black text-xl shadow-sm group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                                    {(req.user?.name || req.resident?.name || req.name || 'U')[0]}
                                </div>
                                <div className="flex-1">
                                    <div className="flex items-center gap-3">
                                        <h4 className="font-black text-slate-800 group-hover:text-indigo-600 transition-colors uppercase tracking-tight">{req.user?.name || req.resident?.name || req.name || 'Unknown'}</h4>
                                        <span className={`text-[9px] px-2 py-0.5 rounded-full font-black uppercase tracking-widest ${req.status === 'Pending' ? 'bg-amber-100 text-amber-500' : (req.status === 'Approved' ? 'bg-emerald-100 text-emerald-500' : 'bg-slate-100 text-slate-500')}`}>
                                            {req.status || 'Pending'}
                                        </span>

                                    </div>
                                    <div className="flex gap-4 mt-1">
                                        <p className="text-xs text-slate-400 font-black flex items-center gap-1.5 uppercase tracking-tighter">
                                            <Home className="w-3.5 h-3.5" />
                                            {req.flat ? `Flat ${req.flat.wing?.name || ''}-${req.flat.flatNumber}` : (req.title || req.subject || 'Request')}
                                        </p>
                                        <p className="text-xs text-slate-300 font-black flex items-center gap-1.5 uppercase tracking-tighter">
                                            <AlertCircle className="w-3.5 h-3.5" /> {req.createdAt ? new Date(req.createdAt).toLocaleDateString() : '-'}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => navigate('/admin/requests')}
                                        className="w-10 h-10 rounded-full bg-white border border-slate-100 flex items-center justify-center text-slate-400 hover:text-emerald-500 hover:border-emerald-100 hover:bg-emerald-50 transition-all shadow-sm"
                                    >
                                        <ExternalLink className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                    {(recentRequests || []).length === 0 && (
                        <div className="py-20 text-center">
                            <ClipboardList className="w-12 h-12 text-slate-100 mx-auto mb-4" />
                            <p className="text-slate-400 font-black uppercase tracking-widest text-[10px]">No recent requests to review.</p>
                        </div>
                    )}
                </Card>
                <div className="bg-gradient-to-br from-indigo-600 to-violet-700 p-4 sm:p-8 rounded-3xl sm:rounded-[2.5rem] shadow-xl shadow-indigo-100 text-white relative overflow-hidden">
                    <div className="relative z-10 h-full flex flex-col">
                        <div className="flex items-center justify-between flex-wrap gap-3 mb-6">
                            <div className="flex items-center gap-3">
                                <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-md">
                                    <Bell className="w-6 h-6 text-white" />
                                </div>
                                <div>
                                    <h2 className="text-xl font-black uppercase tracking-tight">Latest Notice</h2>
                                    <p className="text-indigo-200 text-xs font-medium">Recent announcements</p>
                                </div>
                            </div>
                        </div>
                        
                        {recentNotices.length > 0 ? (
                            <div className="flex-1 space-y-3 mb-6">
                                {recentNotices.slice(0, 2).map((notice) => (
                                    <div key={notice._id} className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-4 hover:bg-white/15 transition-all">
                                        <h3 className="font-black text-white text-sm mb-1 uppercase tracking-tight">{notice.title}</h3>
                                        <p className="text-indigo-100 text-xs font-medium line-clamp-2 leading-relaxed">{notice.message}</p>
                                        <p className="text-indigo-300 text-[10px] font-bold mt-2 uppercase tracking-widest">
                                            {notice.createdAt ? new Date(notice.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : 'Today'}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="flex-1 flex flex-col items-center justify-center py-8">
                                <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center mb-4">
                                    <Bell className="w-8 h-8 text-white/50" />
                                </div>
                                <p className="text-white/70 text-sm font-bold text-center mb-2">No notices yet</p>
                                <p className="text-indigo-200 text-xs font-medium text-center">Create your first announcement for the society</p>
                            </div>
                        )}
                        
                        <Button
                            variant="secondary"
                            fullWidth
                            className="py-4"
                            onClick={() => navigate('/admin/notices')}
                        >
                            {recentNotices.length > 0 ? 'View All Notices' : 'Create Notice'}
                        </Button>
                    </div>
                    <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-white/10 rounded-full blur-3xl" />
                </div>
            </div>
        </div>
    );
};

export default Dashboard;