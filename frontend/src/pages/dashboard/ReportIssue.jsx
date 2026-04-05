import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../../services/api';
import LeafletMap from '../../components/ui/LeafletMap';
import { Send } from 'lucide-react';

export default function ReportIssue() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ 
      title: '', description: '', location_name: '', lat: null, lng: null, category: 'Pothole' 
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submitIssue = async (e) => {
    e.preventDefault();
    if (!formData.lat || !formData.lng) {
        return toast.error("Coordinate locking required. Please pin a location on the map.");
    }

    setIsSubmitting(true);
    try {
      await api.post('/issues', formData);
      toast.success('Report broadcasted successfully!');
      navigate('/dashboard/my-complaints');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Signal failure');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-5xl mx-auto">
        <div className="mb-8">
            <h1 className="text-3xl font-black text-gray-900 dark:text-white">Report a Problem</h1>
            <p className="text-gray-500 mt-1 tracking-wide">File an official infrastructure complaint directly to the map.</p>
        </div>

        <div className="glass dark:bg-surface/50 border border-gray-200 dark:border-white/10 rounded-3xl p-6 md:p-10 shadow-2xl bg-white relative overflow-hidden">
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-red-500/5 dark:bg-primary/10 rounded-full blur-3xl pointer-events-none translate-x-1/2 -translate-y-1/2"></div>
            
            <form onSubmit={submitIssue} className="grid lg:grid-cols-2 gap-12 relative z-10">
                {/* Left Column */}
                <div className="space-y-6">
                    <div>
                        <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2 uppercase tracking-wider">Report Title</label>
                        <input required value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full bg-gray-50 dark:bg-black/30 border border-gray-200 dark:border-white/10 rounded-2xl px-5 py-4 text-gray-900 dark:text-white focus:ring-2 ring-primary outline-none transition font-medium" placeholder="E.g., Severe Pothole on 5th Ave" />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-6">
                        <div>
                        <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2 uppercase tracking-wider">Category</label>
                        <select required value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="w-full bg-gray-50 dark:bg-black/30 border border-gray-200 dark:border-white/10 rounded-2xl px-5 py-4 text-gray-900 dark:text-white focus:ring-2 ring-primary outline-none transition font-medium">
                            <option>Pothole</option>
                            <option>Streetlight</option>
                            <option>Graffiti</option>
                            <option>Public Transit</option>
                            <option>Other</option>
                        </select>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2 uppercase tracking-wider">Landmark / Area Name</label>
                        <input required value={formData.location_name} onChange={e => setFormData({...formData, location_name: e.target.value})} className="w-full bg-gray-50 dark:bg-black/30 border border-gray-200 dark:border-white/10 rounded-2xl px-5 py-4 text-gray-900 dark:text-white focus:ring-2 ring-primary outline-none transition font-medium" placeholder="E.g., Intersection of Oak & Main" />
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2 uppercase tracking-wider">Detailed Description</label>
                        <textarea required value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full bg-gray-50 dark:bg-black/30 border border-gray-200 dark:border-white/10 rounded-2xl px-5 py-4 text-gray-900 dark:text-white focus:ring-2 ring-primary outline-none transition h-40 resize-none font-medium" placeholder="Provide details to assist crews with resolution..."></textarea>
                    </div>
                </div>

                {/* Right Column */}
                <div className="flex flex-col">
                    <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2 uppercase tracking-wider">Geographic Pinpoint *</label>
                    <div className="flex-1 min-h-[350px] rounded-3xl overflow-hidden border-2 border-primary/20 relative shadow-inner">
                        <LeafletMap interactive onLocationSelected={(latlng) => setFormData({...formData, lat: latlng.lat, lng: latlng.lng})} height="100%" />
                        {!formData.lat && (
                            <div className="absolute inset-0 z-[400] pointer-events-none flex items-center justify-center bg-black/20 backdrop-blur-[1px]">
                                <span className="bg-primary text-white font-black px-6 py-3 rounded-full shadow-2xl animate-pulse tracking-wide uppercase text-sm border border-white/20">Click map to drop pin</span>
                            </div>
                        )}
                    </div>
                    {formData.lat && (
                        <div className="mt-4 p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 font-bold flex items-center justify-center">
                            Coordinates Locked: {formData.lat.toFixed(4)}, {formData.lng.toFixed(4)}
                        </div>
                    )}
                    
                    <button type="submit" disabled={isSubmitting} className="mt-8 w-full py-5 bg-gradient-to-r from-primary to-purple-600 hover:opacity-90 text-white rounded-2xl font-black text-xl transition shadow-xl shadow-primary/30 flex items-center justify-center gap-3 disabled:opacity-50">
                        {isSubmitting ? 'Transmitting Data...' : <><Send /> Broadcast Report</>}
                    </button>
                </div>
            </form>
        </div>
    </div>
  );
}
