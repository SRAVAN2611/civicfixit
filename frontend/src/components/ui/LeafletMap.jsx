import React, { useEffect, useRef } from 'react';
import 'leaflet/dist/leaflet.css';
import 'leaflet.markercluster/dist/MarkerCluster.css';
import 'leaflet.markercluster/dist/MarkerCluster.Default.css';
import L from 'leaflet';
import 'leaflet.markercluster';

// Fix for default marker icons avoiding Vite import issues
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const defaultCenter = [40.7128, -74.0060]; // New York

export default function LeafletMap({ 
    issues = [], 
    interactive = false, 
    onLocationSelected, 
    onUpvote, 
    onBookmark,
    height = "400px" 
}) {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersGroupRef = useRef(null);

  useEffect(() => {
    if (!mapInstanceRef.current && mapRef.current) {
        mapInstanceRef.current = L.map(mapRef.current, { zoomControl: false }).setView(defaultCenter, 12);
        L.control.zoom({ position: 'topright' }).addTo(mapInstanceRef.current);
        
        L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
            attribution: '&copy; OpenStreetMap contributors'
        }).addTo(mapInstanceRef.current);
        
        // Initialize Advanced Cluster Group
        markersGroupRef.current = L.markerClusterGroup({
            chunkedLoading: true,
            maxClusterRadius: 40,
            spiderfyOnMaxZoom: true,
            showCoverageOnHover: false,
            zoomToBoundsOnClick: true
        }).addTo(mapInstanceRef.current);
    }
  }, []);

  // Handle interactive clicks separately
  useEffect(() => {
      const map = mapInstanceRef.current;
      if (!map || !interactive) return;

      let currentMarker = null;

      const handleMapClick = (e) => {
          if (currentMarker) {
             map.removeLayer(currentMarker);
          }
          currentMarker = L.marker(e.latlng).addTo(map)
             .bindPopup('<div class="font-bold text-emerald-600">Selected Location Pinned!</div>').openPopup();
          
          if (onLocationSelected) {
              onLocationSelected(e.latlng);
          }
      };

      map.on('click', handleMapClick);

      return () => {
          map.off('click', handleMapClick);
          if (currentMarker) map.removeLayer(currentMarker);
      };
  }, [interactive, onLocationSelected]);

  // Handle standard issue markers
  useEffect(() => {
      const group = markersGroupRef.current;
      if (!group || interactive) return;

      group.clearLayers();

      const getCustomIcon = (status, priority) => L.divIcon({
          className: 'custom-div-icon bg-transparent',
          html: `<div class="w-8 h-8 rounded-[10px] sm:rounded-2xl border-2 sm:border-4 shadow-xl transition-transform hover:scale-110 flex items-center justify-center ${priority === 'Critical' ? 'bg-gradient-to-tr from-red-600 to-red-500 border-white shadow-red-500/60 animate-pulse' : priority === 'High' ? 'bg-gradient-to-tr from-orange-500 to-amber-500 border-white shadow-orange-500/50' : status === 'resolved' ? 'bg-gradient-to-tr from-emerald-500 to-emerald-400 border-white shadow-emerald-500/50' : 'bg-gradient-to-tr from-blue-500 to-blue-400 border-white shadow-blue-500/50'}"><div class="w-2 h-2 sm:w-3 sm:h-3 ${priority === 'Critical' ? 'bg-red-100' : 'bg-white'} rounded-full"></div></div>`,
          iconSize: [32, 32],
          iconAnchor: [16, 32],
          popupAnchor: [0, -32]
      });

      issues.forEach(issue => {
          if (issue.lat && issue.lng) {
              const popupContent = document.createElement('div');
              popupContent.className = 'min-w-[200px] sm:min-w-[240px] font-sans !m-0';
              
              const isBookmarked = issue.has_bookmarked;
              const bookmarkClasses = isBookmarked 
                  ? 'bg-purple-600 text-white border-purple-600' 
                  : 'bg-purple-100 text-purple-700 hover:bg-purple-200 border-purple-200';

              popupContent.innerHTML = `
                  <h3 class="font-black text-gray-800 text-base mb-1 truncate pr-2">${issue.title}</h3>
                  <div class="flex gap-2 mb-2">
                     <span class="inline-block px-2 py-0.5 rounded-md text-[10px] font-black uppercase ${issue.status === 'resolved' ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-600'}">
                        ${issue.status}
                     </span>
                     <span class="inline-block px-2 py-0.5 rounded-md text-[10px] font-black uppercase ${issue.priority_level === 'Critical' ? 'bg-red-500/20 text-red-600' : issue.priority_level === 'High' ? 'bg-orange-500/20 text-orange-600' : issue.priority_level === 'Medium' ? 'bg-blue-500/20 text-blue-600' : 'bg-gray-500/20 text-gray-600'}">
                        ${issue.priority_level} Priority
                     </span>
                  </div>
                  <p class="text-xs text-gray-500 mb-4 block overflow-hidden text-ellipsis line-clamp-2 border-b border-gray-100 pb-3">${issue.description}</p>
                  <div class="flex gap-2 w-full mt-2">
                      <button id="upbtn-${issue.id}" class="flex-1 flex items-center justify-center gap-1 bg-white hover:bg-blue-50 text-blue-700 py-1.5 px-2 rounded-lg transition text-xs font-bold border border-gray-200 shadow-sm cursor-pointer whitespace-nowrap active:scale-95">
                          ▲ ${issue.upvotes}
                      </button>
                      <button id="bkbtn-${issue.id}" class="flex-1 flex items-center justify-center gap-1 ${bookmarkClasses} py-1.5 px-2 rounded-lg transition text-xs font-bold border shadow-sm cursor-pointer active:scale-95">
                          ${isBookmarked ? 'Saved' : 'Save'}
                      </button>
                  </div>
              `;
              
              // Attach listeners to DOM buttons safely
              const upBtn = popupContent.querySelector(`#upbtn-${issue.id}`);
              const bkBtn = popupContent.querySelector(`#bkbtn-${issue.id}`);

              if (upBtn) {
                  upBtn.addEventListener('click', (e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      if (onUpvote) onUpvote(issue.id);
                  });
              }
              
              if (bkBtn) {
                  bkBtn.addEventListener('click', (e) => {
                      e.preventDefault();
                      if (onBookmark) onBookmark(issue.id);
                  });
              }

              L.marker([issue.lat, issue.lng], { icon: getCustomIcon(issue.status, issue.priority_level) })
                  .addTo(group)
                  .bindPopup(popupContent, { className: 'premium-popup shadow-2xl rounded-2xl border-0 overflow-hidden backdrop-blur-xl' });
          }
      });
  }, [issues, interactive, onUpvote, onBookmark]);

  return (
    <div className="relative w-full h-full rounded-3xl overflow-hidden glass shadow-inner isolate group">
        <div ref={mapRef} style={{ height, width: '100%', zIndex: 1 }} className="absolute inset-0 transition-opacity duration-500" />
        <div className="absolute inset-0 pointer-events-none rounded-3xl border-4 border-white/20 dark:border-white/5 z-20"></div>
    </div>
  );
}
