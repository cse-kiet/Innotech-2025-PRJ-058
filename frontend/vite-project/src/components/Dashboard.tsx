import React, { useState, useEffect } from 'react';
import {
  AlertTriangle,
  TrendingUp,
  Users,
  Clock,
  MapPin,
  ExternalLink,
  PieChart as PieIcon,
  LineChart as LineIcon,
  BarChart3,
  MapIcon,
} from 'lucide-react';
import type { Report, SocialPost } from '../types';
import { apiService } from '../services/api';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Legend,
} from 'recharts';
import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet';

// ✅ Tailwind-safe color map
const colorMap: Record<string, { bg: string; text: string }> = {
  red: { bg: 'bg-red-100', text: 'text-red-600' },
  orange: { bg: 'bg-orange-100', text: 'text-orange-600' },
  blue: { bg: 'bg-blue-100', text: 'text-blue-600' },
  purple: { bg: 'bg-purple-100', text: 'text-purple-600' },
};

export const Dashboard: React.FC = () => {
  const [reports, setReports] = useState<Report[]>([]);
  const [socialPosts, setSocialPosts] = useState<SocialPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [reportsData, socialData] = await Promise.all([
        apiService.getReports(),
        apiService.getSocialPosts(),
      ]);
      setReports(reportsData);
      setSocialPosts(socialData);
    } catch (err) {
      setError('Failed to load dashboard data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getUrgencyColor = (urgency?: string) => {
    switch (urgency) {
      case 'high':
        return 'text-red-600 bg-red-50 border-red-200';
      case 'medium':
        return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'low':
        return 'text-green-600 bg-green-50 border-green-200';
      default:
        return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getSentimentColor = (sentiment?: string) => {
    switch (sentiment) {
      case 'critical':
        return 'text-red-600';
      case 'negative':
        return 'text-orange-600';
      case 'neutral':
        return 'text-gray-600';
      case 'positive':
        return 'text-blue-600';
      default:
        return 'text-gray-500';
    }
  };

  const hazardReports = reports.filter((r) => r.is_hazard);
  const highUrgencyReports = reports.filter((r) => r.urgency === 'high');
  const criticalSocialPosts = socialPosts.filter((p) => p.sentiment === 'critical');

  // 📊 Chart Data (grouped by date)
  const hazardTrendMap: Record<string, number> = {};
  reports.forEach((r) => {
    const date = new Date(r.timestamp ?? Date.now()).toLocaleDateString();
    hazardTrendMap[date] = (hazardTrendMap[date] || 0) + 1;
  });
  const hazardTrendData = Object.entries(hazardTrendMap).map(([date, count]) => ({
    date,
    count,
  }));

  const urgencyData = [
    { name: 'High', value: reports.filter((r) => r.urgency === 'high').length, color: '#EF4444' },
    { name: 'Medium', value: reports.filter((r) => r.urgency === 'medium').length, color: '#F59E0B' },
    { name: 'Low', value: reports.filter((r) => r.urgency === 'low').length, color: '#10B981' },
  ];

  const sentimentData = [
    { name: 'Critical', value: socialPosts.filter((p) => p.sentiment === 'critical').length, color: '#DC2626' },
    { name: 'Negative', value: socialPosts.filter((p) => p.sentiment === 'negative').length, color: '#F97316' },
    { name: 'Neutral', value: socialPosts.filter((p) => p.sentiment === 'neutral').length, color: '#6B7280' },
    { name: 'Positive', value: socialPosts.filter((p) => p.sentiment === 'positive').length, color: '#3B82F6' },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-xl p-4">
        <div className="flex items-center">
          <AlertTriangle className="w-5 h-5 text-red-600 mr-2" />
          <span className="text-red-800">{error}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* ✅ Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {[
          { label: 'Active Hazards', value: hazardReports.length, color: 'red', icon: AlertTriangle },
          { label: 'High Urgency', value: highUrgencyReports.length, color: 'orange', icon: TrendingUp },
          { label: 'Total Reports', value: reports.length, color: 'blue', icon: Users },
          { label: 'Social Alerts', value: criticalSocialPosts.length, color: 'purple', icon: Clock },
        ].map(({ label, value, color, icon: Icon }, i) => {
          const colors = colorMap[color];
          return (
            <div
              key={i}
              className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 
                         hover:shadow-lg hover:-translate-y-1 transition-all duration-300"
            >
              <div className="flex items-center">
                <div className={`p-3 ${colors.bg} rounded-xl`}>
                  <Icon className={`w-7 h-7 ${colors.text}`} />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">{label}</p>
                  <p className="text-3xl font-bold text-gray-900">{value}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* ✅ Hazard Locations Map */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-4">
        <div className="flex items-center space-x-2 mb-4">
          <MapIcon className="w-5 h-5 text-green-600" />
          <h3 className="text-lg font-semibold text-gray-900">Hazard Locations</h3>
        </div>
        <div className="h-96 rounded-xl overflow-hidden">
          <MapContainer
            center={[20.5937, 78.9629]}
            zoom={5}
            className="h-full w-full"
          >
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"  attribution="&copy; OpenStreetMap contributors"/>
       {/* Hazard Reports */}
  {hazardReports.map((report, i) => {
    const coords = Array.isArray(report.coordinates) && report.coordinates.length === 2
      ? report.coordinates as [number, number]
      : [20.5937, 78.9629];
    return (
      <Marker key={`report-${i}`} position={coords}>
        <Popup>
          <div className="text-sm">
            <p className="font-semibold">{report.hazard_type ?? 'Hazard'}</p>
            <p className="text-gray-600">{report.text}</p>
            <p className="text-xs text-gray-500 mt-1">
              {report.timestamp ? new Date(report.timestamp).toLocaleString() : 'Just now'}
            </p>
          </div>
        </Popup>
      </Marker>
    );
  })}

  {/* Social Media Hazards */}
  {socialPosts.filter(p => p.is_hazard && Array.isArray(p.coordinates)).map((post, i) => {
    const coords = post.coordinates as [number, number];
    return (
      <Marker key={`social-${i}`} position={coords}>
        <Popup>
          <div className="text-sm">
            <p className="font-semibold">Social Alert ({post.platform})</p>
            <p className="text-gray-600">{post.text}</p>
            <p className="text-xs text-gray-500 mt-1">
              {post.timestamp ? new Date(post.timestamp).toLocaleString() : 'Just now'}
            </p>
          </div>
        </Popup>
      </Marker>
    );
  })}
          </MapContainer>
        </div>
      </div>

      {/* ✅ Charts Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Hazard Trend Line Chart */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-4">
          <div className="flex items-center space-x-2 mb-4">
            <LineIcon className="w-5 h-5 text-blue-600" />
            <h3 className="text-lg font-semibold text-gray-900">Hazard Reports Over Time</h3>
          </div>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={hazardTrendData}>
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="count" stroke="#3B82F6" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Urgency Pie Chart */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-4">
          <div className="flex items-center space-x-2 mb-4">
            <PieIcon className="w-5 h-5 text-red-600" />
            <h3 className="text-lg font-semibold text-gray-900">Urgency Distribution</h3>
          </div>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={urgencyData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={90}
                label
              >
                {urgencyData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Social Sentiment Bar Chart */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-4">
          <div className="flex items-center space-x-2 mb-4">
            <BarChart3 className="w-5 h-5 text-purple-600" />
            <h3 className="text-lg font-semibold text-gray-900">Social Sentiment</h3>
          </div>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={sentimentData}>
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="value">
                {sentimentData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ✅ Recent Reports Section */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="w-5 h-5 text-blue-600" />
            <h3 className="text-lg font-semibold text-gray-900">Recent Hazard Reports</h3>
          </div>
          {hazardReports.length > 5 && (
            <button className="text-sm text-blue-600 hover:text-blue-800 font-medium">View All</button>
          )}
        </div>
        <div className="p-6 max-h-96 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300">
          {hazardReports.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No hazard reports found</p>
          ) : (
            <div className="space-y-4">
              {hazardReports.slice(0, 5).map((report, index) => (
                <div
                  key={index}
                  className="border border-gray-200 rounded-xl p-4 
                             hover:shadow-md hover:-translate-y-1 transition-all duration-300"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium border ${getUrgencyColor(
                            report.urgency,
                          )}`}
                        >
                          {report.urgency?.toUpperCase() ?? 'N/A'}
                        </span>
                        <span className="text-sm text-gray-600 capitalize">
                          {(report.hazard_type ?? '').replace('_', ' ')}
                        </span>
                      </div>
                      <p className="text-gray-900 mb-2 leading-relaxed">{report.text}</p>
                      <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
                        {report.location && (
                          <div className="flex items-center">
                            <MapPin className="w-4 h-4 mr-1" />
                            {report.location}
                          </div>
                        )}
                        <div className="flex items-center">
                          <Clock className="w-4 h-4 mr-1" />
                          {report.timestamp ? new Date(report.timestamp).toLocaleString() : 'Just now'}
                        </div>
                      </div>
                    </div>
                    <div className="ml-4">
                      <span className={`text-sm font-medium ${getSentimentColor(report.sentiment)}`}>
                        {report.sentiment}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ✅ Social Media Monitoring Section */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Users className="w-5 h-5 text-purple-600" />
            <h3 className="text-lg font-semibold text-gray-900">Social Media Alerts</h3>
          </div>
          {socialPosts.length > 3 && (
            <button className="text-sm text-blue-600 hover:text-blue-800 font-medium">View All</button>
          )}
        </div>
        <div className="p-6 max-h-96 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300">
          {socialPosts.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No social media posts found</p>
          ) : (
            <div className="space-y-4">
              {socialPosts
                .filter((p) => p.is_hazard)
                .slice(0, 3)
                .map((post, index) => (
                  <div
                    key={index}
                    className="border border-gray-200 rounded-xl p-4 
                               hover:shadow-md hover:-translate-y-1 transition-all duration-300"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium">
                            {post.platform?.toUpperCase() ?? 'N/A'}
                          </span>
                          <span className="text-sm text-gray-600">@{post.username}</span>
                          <span
                            className={`px-2 py-1 rounded-full text-xs font-medium border ${getUrgencyColor(
                              post.urgency,
                            )}`}
                          >
                            {post.urgency?.toUpperCase() ?? 'N/A'}
                          </span>
                        </div>
                        <p className="text-gray-900 mb-2 leading-relaxed">{(post.text ?? '').substring(0, 200)}...</p>
                        <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
                          <div className="flex items-center">
                            <Clock className="w-4 h-4 mr-1" />
                            {post.timestamp ? new Date(post.timestamp).toLocaleString() : 'Just now'}
                          </div>
                          {post.url && (
                            <a
                              href={post.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center text-blue-600 hover:text-blue-800 transition-colors"
                            >
                              <ExternalLink className="w-4 h-4 mr-1" />
                              View Post
                            </a>
                          )}
                        </div>
                      </div>
                      <div className="ml-4">
                        <span className={`text-sm font-medium ${getSentimentColor(post.sentiment)}`}>
                          {post.sentiment}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
