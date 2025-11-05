import React, { useState, useEffect } from 'react';
import { Search, RefreshCw, ExternalLink, Clock, TrendingUp, AlertTriangle } from 'lucide-react';
import type { SocialPost } from '../types';
import { apiService } from '../services/api';

export const SocialMonitoring: React.FC = () => {
  const [posts, setPosts] = useState<SocialPost[]>([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [searchQuery, setSearchQuery] = useState('flood');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadPosts();
  }, []);

  const loadPosts = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await apiService.getSocialPosts();
      setPosts(data);
    } catch (err) {
      setError('Failed to load social media posts');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchNewPosts = async () => {
    try {
      setFetching(true);
      setError(null);
      await apiService.fetchSocialPosts(searchQuery);
      await loadPosts(); // reload after fetching
    } catch (err) {
      setError('Failed to fetch new posts from Reddit');
      console.error(err);
    } finally {
      setFetching(false);
    }
  };

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'high': return 'text-red-600 bg-red-50 border-red-200';
      case 'medium': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      default: return 'text-green-600 bg-green-50 border-green-200';
    }
  };

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case 'critical': return 'text-red-600';
      case 'negative': return 'text-orange-600';
      case 'neutral': return 'text-gray-600';
      default: return 'text-blue-600';
    }
  };

  const hazardPosts = posts.filter(p => p.is_hazard);
  const criticalPosts = posts.filter(p => p.sentiment === 'critical');
  const highUrgencyPosts = posts.filter(p => p.urgency === 'high');

  // ✅ NEW: frontend filtering for posts
  const filteredPosts = posts.filter((post) =>
    (post.text ?? '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (post.hazard_type ?? '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (post.platform ?? '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (post.username ?? '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="bg-white rounded-2xl shadow-md border border-gray-200 p-6">
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <div className="flex-1 max-w-md">
            <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-2">
              Search Query
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                id="search"
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter search terms (e.g., flood, tsunami, storm)"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
          
          <div className="flex space-x-3">
            <button
              onClick={loadPosts}
              disabled={loading}
              className="flex items-center space-x-2 px-4 py-2 text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 disabled:opacity-50 transition-all"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
            
            <button
              onClick={fetchNewPosts}
              disabled={fetching || !searchQuery.trim()}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-xl shadow-md hover:bg-blue-700 disabled:opacity-50 transition-all"
            >
              <TrendingUp className={`w-4 h-4 ${fetching ? 'animate-pulse' : ''}`} />
              <span>{fetching ? 'Fetching...' : 'Fetch New Posts'}</span>
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl shadow-sm p-4">
          <div className="flex items-center">
            <AlertTriangle className="w-5 h-5 text-red-600 mr-2" />
            <span className="text-red-800">{error}</span>
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl shadow-md border border-gray-200 p-6 hover:shadow-lg hover:-translate-y-1 transition-all">
          <div className="flex items-center">
            <div className="p-3 bg-red-100 rounded-xl">
              <AlertTriangle className="w-6 h-6 text-red-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Hazard Posts</p>
              <p className="text-2xl font-bold text-gray-900">{hazardPosts.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-md border border-gray-200 p-6 hover:shadow-lg hover:-translate-y-1 transition-all">
          <div className="flex items-center">
            <div className="p-3 bg-orange-100 rounded-xl">
              <TrendingUp className="w-6 h-6 text-orange-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">High Urgency</p>
              <p className="text-2xl font-bold text-gray-900">{highUrgencyPosts.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-md border border-gray-200 p-6 hover:shadow-lg hover:-translate-y-1 transition-all">
          <div className="flex items-center">
            <div className="p-3 bg-purple-100 rounded-xl">
              <Clock className="w-6 h-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Critical Posts</p>
              <p className="text-2xl font-bold text-gray-900">{criticalPosts.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Posts List */}
      <div className="bg-white rounded-2xl shadow-md border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Social Media Posts</h3>
        </div>
        <div className="p-6">
          {loading ? (
            <div className="flex items-center justify-center h-32">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          ) : filteredPosts.length === 0 ? (
            <div className="text-center py-12">
              <TrendingUp className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 mb-4">No social media posts found</p>
              <button
                onClick={fetchNewPosts}
                className="px-4 py-2 bg-blue-600 text-white rounded-xl shadow-md hover:bg-blue-700 transition-all"
              >
                Fetch Posts from Reddit
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredPosts.map((post, index) => (
                <div
                  key={index}
                  className="border border-gray-200 rounded-xl p-5 hover:shadow-lg hover:-translate-y-1 transition-all"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center flex-wrap gap-2 mb-3">
                        <span className="px-2.5 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium">
                          {post.platform?.toUpperCase() ?? 'UNKNOWN'}
                        </span>
                        <span className="text-sm text-gray-600">@{post.username ?? 'anonymous'}</span>
                        {post.is_hazard && (
                          <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${getUrgencyColor(post.urgency ?? 'low')}`}>
                            {(post.urgency ?? 'low').toUpperCase()}
                          </span>
                        )}
                        {post.is_hazard && (
                          <span className="px-2.5 py-1 bg-orange-100 text-orange-800 rounded-full text-xs font-medium">
                            {(post.hazard_type ?? '').replace('_', ' ').toUpperCase()}
                          </span>
                        )}
                      </div>
                      
                      {/* ✅ FIXED: use post.text not posts.text */}
                      <p className="text-gray-900 mb-3 leading-relaxed">
                        {(post.text ?? '').length > 300 ? `${(post.text ?? '').substring(0, 300)}...` : (post.text ?? '')}
                      </p>
                      
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                        <div className="flex items-center space-x-4 text-sm text-gray-500">
                          <div className="flex items-center">
                            <Clock className="w-4 h-4 mr-1" />
                            {post.timestamp ? new Date(post.timestamp).toLocaleString() : 'Unknown time'}
                          </div>
                          <a 
                            href={post.url ?? '#'} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="flex items-center text-blue-600 hover:text-blue-800 transition-colors"
                          >
                            <ExternalLink className="w-4 h-4 mr-1" />
                            View Original
                          </a>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          {/* ✅ FIXED: use post.sentiment not posts.sentiment */}
                          <span className={`text-sm font-medium ${getSentimentColor(post.sentiment ?? 'unknown')}`}>
                            {post.sentiment ?? 'unknown'}
                          </span>
                          {post.is_hazard && (
                            <span className="text-sm text-gray-600">
                              Score: {((post.hazard_score ?? 0) * 100).toFixed(0)}%
                            </span>
                          )}
                        </div>
                      </div>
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
