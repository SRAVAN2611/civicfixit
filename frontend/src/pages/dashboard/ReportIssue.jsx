import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../../services/api';
import LeafletMap from '../../components/ui/LeafletMap';
import { Send } from 'lucide-react';

export default function ReportIssue() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ 
      title: '', description: '', location_name: '', lat: null, lng: null, category: 'Pothole', severity_level: 'medium'
  });
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleFileChange = (e) => {
      setSelectedFiles([...e.target.files]);
  };

  const submitIssue = async (e) => {
    e.preventDefault();
    if (!formData.lat || !formData.lng) {
        return toast.error("Coordinate locking required. Please pin a location on the map.");
    }

    setIsSubmitting(true);
    let uploadedImages = [];
    try {
      if (selectedFiles.length > 0) {
          for (let file of selectedFiles) {
              const fd = new FormData();
              fd.append('file', file);
              const res = await api.post('/issues/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
              uploadedImages.push(res.data.url);
          }
      }
      
      await api.post('/issues', { ...formData, images: uploadedImages });
      toast.success('Report broadcasted & gamification points awarded!');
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
                        <div>
                        <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2 uppercase tracking-wider">Severity Level</label>
                        <select required value={formData.severity_level} onChange={e => setFormData({...formData, severity_level: e.target.value})} className={`w-full border-2 focus:ring-2 ring-primary rounded-2xl px-3 py-4 text-gray-900 dark:text-white outline-none transition font-bold ${
                            formData.severity_level === 'critical' ? 'bg-red-500/10 border-red-500/50' :
                            formData.severity_level === 'high' ? 'bg-orange-500/10 border-orange-500/50' :
                            formData.severity_level === 'low' ? 'bg-emerald-500/10 border-emerald-500/50' :
                            'bg-amber-500/10 border-amber-500/50 dark:bg-black/30 dark:border-white/10'
                        }`}>
                            <option value="low">🟢 Low - Minor inconvenience</option>
                            <option value="medium">🟡 Medium - Needs attention</option>
                            <option value="high">🟠 High - Serious issue</option>
                            <option value="critical">🔴 Critical - Urgent / dangerous</option>
                        </select>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2 uppercase tracking-wider">Landmark / Area Name</label>
                        <input required value={formData.location_name} onChange={e => setFormData({...formData, location_name: e.target.value})} className="w-full bg-gray-50 dark:bg-black/30 border border-gray-200 dark:border-white/10 rounded-2xl px-5 py-4 text-gray-900 dark:text-white focus:ring-2 ring-primary outline-none transition font-medium" placeholder="E.g., Intersection of Oak & Main" />
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2 uppercase tracking-wider">Detailed Description</label>
                        <textarea required value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full bg-gray-50 dark:bg-black/30 border border-gray-200 dark:border-white/10 rounded-2xl px-5 py-4 text-gray-900 dark:text-white focus:ring-2 ring-primary outline-none transition h-32 resize-none font-medium" placeholder="Provide details to assist crews with resolution..."></textarea>
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2 uppercase tracking-wider">Photographic Proof (Optional)</label>
                        <input type="file" multiple accept="image/*" onChange={handleFileChange} className="w-full bg-gray-50 dark:bg-black/30 border border-gray-200 dark:border-white/10 rounded-2xl px-5 py-3 text-gray-900 dark:text-white file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-black file:bg-primary/20 file:text-primary hover:file:bg-primary/30 outline-none transition cursor-pointer" />
                        {selectedFiles.length > 0 && (
                            <div className="flex gap-2 mt-3 overflow-x-auto pb-2">
                                {selectedFiles.map((file, i) => (
                                    <div key={i} className="min-w-[60px] h-[60px] rounded-lg bg-gray-200 dark:bg-gray-800 border border-gray-300 dark:border-white/20 flex items-center justify-center overflow-hidden">
                                        <img src={URL.createObjectURL(file)} className="object-cover w-full h-full" alt="proof" />
                                    </div>
                                ))}
                            </div>
                        )}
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
