import React, { useState } from 'react';
import { Send, MapPin, AlertTriangle, CheckCircle } from 'lucide-react';
import { apiService } from '../services/api';
import type { Report } from '../types';

export const ReportForm: React.FC = () => {
  const [formData, setFormData] = useState({
    text: '',
    location: '',
    lat: '',
    lng: '',
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.text.trim()) {
      setError('Please describe the hazard situation');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      const reportData: Partial<Report> = {
        text: formData.text,
        location: formData.location || undefined,
        lat: formData.lat ? parseFloat(formData.lat) : undefined,
        long: formData.lng ? parseFloat(formData.lng) : undefined,
        timestamp: new Date().toISOString(),
      };

      await apiService.submitReport(reportData);
      setSuccess(true);
      setFormData({ text: '', location: '', lat: '', lng: '' });
      
      setTimeout(() => setSuccess(false), 5000);
    } catch (err) {
      setError('Failed to submit report. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setFormData(prev => ({
            ...prev,
            lat: position.coords.latitude.toString(),
            lng: position.coords.longitude.toString(),
          }));
        },
        (error) => {
          console.error('Error getting location:', error);
          setError('Unable to get current location');
        }
      );
    } else {
      setError('Geolocation is not supported by this browser');
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8"> {/* CHANGED: added responsive padding */}
      <div className="bg-white rounded-2xl shadow-md border border-gray-200 p-8"> {/* CHANGED: rounded-xl → rounded-2xl, shadow-sm → shadow-md */}

        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-2xl mb-4 shadow-sm"> {/* CHANGED: rounded-full → rounded-2xl + shadow */}
            <AlertTriangle className="w-8 h-8 text-blue-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Report Ocean Hazard</h2>
          <p className="text-gray-600 max-w-md mx-auto"> {/* CHANGED: max-w-md for better readability */}
            Help us monitor ocean conditions by reporting hazards in your area
          </p>
        </div>

        {success && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-xl shadow-sm"> {/* CHANGED: rounded-lg → rounded-xl + shadow-sm */}
            <div className="flex items-center">
              <CheckCircle className="w-5 h-5 text-green-600 mr-2" />
              <span className="text-green-800 font-medium">Report submitted successfully!</span>
            </div>
          </div>
        )}

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl shadow-sm"> {/* CHANGED: rounded-lg → rounded-xl + shadow-sm */}
            <div className="flex items-center">
              <AlertTriangle className="w-5 h-5 text-red-600 mr-2" />
              <span className="text-red-800">{error}</span>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="text" className="block text-sm font-medium text-gray-700 mb-2">
              Hazard Description *
            </label>
            <textarea
              id="text"
              rows={4}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none" // CHANGED: rounded-lg → rounded-xl + shadow-sm
              placeholder="Describe the ocean hazard you've observed (e.g., high waves, flooding, storm surge, unusual currents...)"
              value={formData.text}
              onChange={(e) => setFormData(prev => ({ ...prev, text: e.target.value }))}
              required
            />
          </div>

          <div>
            <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-2">
              Location
            </label>
            <input
              type="text"
              id="location"
              className="w-full px-4 py-3 border border-gray-300 rounded-xl shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent" // CHANGED: rounded-lg → rounded-xl + shadow-sm
              placeholder="Enter location name or address"
              value={formData.location}
              onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6"> {/* CHANGED: gap-4 → gap-6 */}
            <div>
              <label htmlFor="lat" className="block text-sm font-medium text-gray-700 mb-2">
                Latitude
              </label>
              <input
                type="number"
                id="lat"
                step="any"
                className="w-full px-4 py-3 border border-gray-300 rounded-xl shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent" // CHANGED: rounded-lg → rounded-xl + shadow-sm
                placeholder="e.g., 12.9716"
                value={formData.lat}
                onChange={(e) => setFormData(prev => ({ ...prev, lat: e.target.value }))}
              />
            </div>
            <div>
              <label htmlFor="lng" className="block text-sm font-medium text-gray-700 mb-2">
                Longitude
              </label>
              <input
                type="number"
                id="lng"
                step="any"
                className="w-full px-4 py-3 border border-gray-300 rounded-xl shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent" // CHANGED
                placeholder="e.g., 77.5946"
                value={formData.lng}
                onChange={(e) => setFormData(prev => ({ ...prev, lng: e.target.value }))}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={getCurrentLocation}
            className="flex items-center space-x-2 text-blue-600 hover:text-blue-800 font-medium transition-colors" // CHANGED: added transition-colors
          >
            <MapPin className="w-4 h-4" />
            <span>Use Current Location</span>
          </button>

          <div className="pt-4">
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center space-x-2 bg-blue-600 text-white py-3 px-6 rounded-xl shadow-md hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all" // CHANGED: rounded-lg → rounded-xl + shadow-md + transition-all
            >
              {loading ? (
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              ) : (
                <>
                  <Send className="w-5 h-5" />
                  <span>Submit Report</span>
                </>
              )}
            </button>
          </div>
        </form>

        <div className="mt-8 p-6 bg-blue-50 rounded-xl border border-blue-100"> {/* CHANGED: p-4 → p-6, rounded-lg → rounded-xl + border */}
          <h4 className="font-semibold text-blue-900 mb-3">What to Report:</h4> {/* CHANGED: font-medium → font-semibold, mb-2 → mb-3 */}
          <ul className="text-sm text-blue-800 space-y-2 list-disc list-inside"> {/* CHANGED: list style added */}
            <li>Unusual wave heights or storm surges</li>
            <li>Coastal flooding or erosion</li>
            <li>Strong currents or dangerous swimming conditions</li>
            <li>Tsunami warnings or unusual sea behavior</li>
            <li>Any other ocean-related hazards</li>
          </ul>
        </div>
      </div>
    </div>
  );
};
