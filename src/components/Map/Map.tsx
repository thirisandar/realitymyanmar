// // "use client";
// // import { useState, useEffect, useCallback, useRef } from "react";
// // import { 
// //   GoogleMap, 
// //   Autocomplete, // HIGHLIGHT: Added for Top-Right search
// //   useJsApiLoader, 
// //   MarkerF, 
// //   InfoWindowF, 
// //   DrawingManager 
// // } from "@react-google-maps/api";
// // import { supabase } from "../../lib/supabaseClient";

// // const libraries: ("drawing" | "geometry" | "places")[] = ["drawing", "geometry", "places"];

// // const mapContainerStyle = { width: "100%", height: "100vh" };

// // export default function Map() {
// //   const { isLoaded } = useJsApiLoader({
// //     id: "google-map-script",
// //     googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY as string,
// //     libraries: libraries,
// //   });

// //   const [map, setMap] = useState<google.maps.Map | null>(null);
// //   const [autocomplete, setAutocomplete] = useState<google.maps.places.Autocomplete | null>(null);
  
  
// //   const [position, setPosition] = useState({ lat: 16.8661, lng: 96.1951 });
// //   const [selectedProp, setSelectedProp] = useState<any>(null);
// //   const [savedProperties, setSavedProperties] = useState<any[]>([]);
// //   const [step, setStep] = useState(0);

// //   const onAutocompleteLoad = (auto: google.maps.places.Autocomplete) => {
// //     setAutocomplete(auto);
// //   };

// //   const onPlaceChanged = () => {
// //     if (autocomplete !== null) {
// //       const place = autocomplete.getPlace();
// //       if (place.geometry && place.geometry.location) {
// //         const newPos = {
// //           lat: place.geometry.location.lat(),
// //           lng: place.geometry.location.lng()
// //         };
// //         setPosition(newPos);
// //         map?.panTo(newPos); // Smoothly slide to location
// //         map?.setZoom(17);    // Close zoom for property detail
// //       }
// //     }
// //   };

// //   const onPolygonComplete = (polygon: google.maps.Polygon) => {
// //     const path = polygon.getPath();
// //     const areaM2 = google.maps.geometry.spherical.computeArea(path);
// //     const sqftValue = (areaM2 * 10.7639104167).toFixed(2);
    
// //     const bounds = new google.maps.LatLngBounds();
// //     path.forEach((latLng) => bounds.extend(latLng));
    
// //     console.log("Area SqFt:", sqftValue);
// //     polygon.setMap(null); 
// //     setStep(2);           
// //   };

// //   if (!isLoaded) return <div>Loading Google Maps...</div>;

// //   return (
// //     <div className="relative h-screen w-full overflow-hidden">
      
// //       <div className="absolute top-4 right-4 z-[1001] w-80">
// //         <Autocomplete 
// //           onLoad={onAutocompleteLoad} 
// //           onPlaceChanged={onPlaceChanged}
// //           options={{ fields: ["geometry", "name", "formatted_address"],
// //             componentRestrictions: { country: "MM" } }} // Restrict to Myanmar
// //         >
// //           <input
// //             type="text"
// //             placeholder="Search Myanmar location..."
// //             className="w-full h-11 px-5 rounded-md bg-white text-black shadow-[0_2px_6px_rgba(0,0,0,0.3)] border-none focus:outline-none font-sans text-sm"          />
// //         </Autocomplete>
// //       </div>


    
// //         <GoogleMap
// //             mapContainerStyle={mapContainerStyle}
// //             center={position}
// //             zoom={15}
// //             onLoad={(map) => setMap(map)}
// //             options={{
// //             mapTypeId: 'hybrid',
// //             disableDefaultUI: true, 
// //             clickableIcons: false, 
// //             // 1. Map/Satellite Toggle at Bottom Right
// //             mapTypeControl: true,
// //             mapTypeControlOptions: {
// //             // '1' is HORIZONTAL_BAR, '12' is BOTTOM_RIGHT
// //             style: 1, 
// //             position: 12, 
// //             },

// //             // 2. Zoom Controls at Bottom Right
// //             zoomControl: true,
// //             zoomControlOptions: {
// //             // '9' is RIGHT_BOTTOM (stays above the toggle)
// //             position: 9, 
// //             },

// //             // 3. Street View Pegman at Bottom Right
// //             streetViewControl: true,
// //             streetViewControlOptions: {
// //             position: 9,
// //             },
// //      }}
// //     >
// //     <DrawingManager
// //         onPolygonComplete={onPolygonComplete}
// //         options={{
// //         drawingControl: false, 
// //         polygonOptions: {
// //             fillColor: "#2196F3",
// //             strokeWeight: 2,
// //             editable: true,
// //         }
// //         }}
// //     />
// //         </GoogleMap>
// //     </div>
// //   );
// // }

// "use client";
// import { useState, useRef, useEffect, useCallback } from "react";
// import { 
//   GoogleMap, Autocomplete, useJsApiLoader, MarkerF, InfoWindowF, DrawingManager
// } from "@react-google-maps/api";
// import { supabase } from "../../lib/supabaseClient";

// // HIGHLIGHT: Added 'places' for the Autocomplete to function
// const libraries: ("drawing" | "geometry" | "places")[] = ["drawing", "geometry", "places"];

// const mapContainerStyle = { width: "100%", height: "100vh" };

// export default function Map() {
//   const { isLoaded } = useJsApiLoader({
//     id: "google-map-script",
//     googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY as string,
//     libraries: libraries,
//   });

//   const [map, setMap] = useState<google.maps.Map | null>(null);
//   const [autocomplete, setAutocomplete] = useState<google.maps.places.Autocomplete | null>(null);
  
//   // --- STATES (Preserved and New) ---
//   const [position, setPosition] = useState({ lat: 16.8661, lng: 96.1951 });
//   const [selectedProp, setSelectedProp] = useState<any>(null);
//   const [step, setStep] = useState(0); 
//   const [isSidebarOpen, setIsSidebarOpen] = useState(true);

//   // HIGHLIGHT: New State to control drawing from the sidebar
//   const [drawingMode, setDrawingMode] = useState<google.maps.drawing.OverlayType | null>(null);

//   // --- HIGHLIGHT: Programmatic Drawing Trigger ---
//   const startDrawingPolygon = () => {
//     // Requirements: Close sidebar first to show the full map for drawing
//     setIsSidebarOpen(false);
//     // Requirements: Activate the Polygon drawing mode
//     setDrawingMode(google.maps.drawing.OverlayType.POLYGON);
//   };

//   const onPolygonComplete = (polygon: google.maps.Polygon) => {
//     const path = polygon.getPath();
//     const areaM2 = google.maps.geometry.spherical.computeArea(path);
//     const sqftValue = (areaM2 * 10.7639104167).toFixed(2);
    
//     console.log("Drawn SqFt:", sqftValue);

//     // Requirements: Deactivate drawing mode
//     setDrawingMode(null);
//     polygon.setMap(null); // Clear temporary drawing

//     // Requirements: Open sidebar back up and show the Summary Modal
//     setIsSidebarOpen(true);
//     setStep(2); // Show summary
//   };

//   const onAutocompleteLoad = (auto: google.maps.places.Autocomplete) => {
//     setAutocomplete(auto);
//   };

//   const onPlaceChanged = () => {
//     if (autocomplete !== null) {
//       const place = autocomplete.getPlace();
//       if (place.geometry && place.geometry.location) {
//         const newPos = { lat: place.geometry.location.lat(), lng: place.geometry.location.lng() };
//         setPosition(newPos);
//         map?.panTo(newPos);
//         map?.setZoom(17);
//       }
//     }
//   };

//   if (!isLoaded) return <div className="h-screen w-full flex items-center justify-center bg-gray-100">Loading Google Maps...</div>;

//   return (
//     <div className="relative h-screen w-full font-sans text-black overflow-hidden flex">
      
//       {/* 1. HIGHLIGHT: The Floating Left Sidebar (Exactly like photo) */}
//       <div 
//         className={`absolute top-0 left-0 h-full z-[1001] bg-white shadow-2xl transition-all duration-300 ${isSidebarOpen ? 'w-[320px]' : 'w-0 overflow-hidden'}`}
//       >
//         <div className="p-6 h-full flex flex-col">
//           {/* Requirement 12.1: Metadata (Site Title) */}
//           <div className="text-3xl font-bold text-gray-900 mb-8 border-b pb-4">
//             RM <span className="text-blue-600">Myanmar</span>
//           </div>

//           <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-5">Main Controls</h2>

//           {/* HIGHLIGHT: Draw Polygon Button triggers the function */}
//           <button 
//             onClick={startDrawingPolygon}
//             disabled={drawingMode !== null} // Disable while already drawing
//             className={`w-full h-12 flex items-center justify-center gap-3 px-4 rounded-xl font-bold text-sm mb-4 transition-all duration-200 shadow-md ${
//               drawingMode === google.maps.drawing.OverlayType.POLYGON
//                 ? "bg-red-100 text-red-700 border-2 border-red-300"
//                 : "bg-blue-600 text-white hover:bg-blue-700"
//             }`}
//           >
//             {drawingMode === google.maps.drawing.OverlayType.POLYGON ? (
//               <>
//                 <span className="animate-pulse">🛑</span> DRAWING ACTIVE...
//               </>
//             ) : (
//               <>
//                 <span>📐</span> Draw Property Boundary
//               </>
//             )}
//           </button>

//           <button className="w-full h-12 flex items-center justify-center gap-3 px-4 rounded-xl font-bold text-sm mb-4 transition-all bg-gray-100 text-gray-800 hover:bg-gray-200 shadow-sm">
//              <span>📌</span> Add Marker Point
//           </button>

//           <button className="w-full h-12 flex items-center justify-center gap-3 px-4 rounded-xl font-bold text-sm mb-4 transition-all bg-gray-100 text-gray-800 hover:bg-gray-200 shadow-sm">
//              <span>📊</span> Measure Distance
//           </button>

//           <div className="mt-auto border-t pt-4">
//              <button 
//                onClick={() => setIsSidebarOpen(false)}
//                className="text-xs text-gray-500 hover:text-red-500"
//              >
//                 &larr; Collapse Sidebar
//              </button>
//           </div>
//         </div>
//       </div>

//       {/* 2. HIGHLIGHT: Toggle Button to bring back sidebar */}
//       {!isSidebarOpen && (
//          <button 
//            onClick={() => setIsSidebarOpen(true)}
//            className="absolute top-4 left-4 z-[1002] bg-white p-3 rounded-xl shadow-2xl font-bold text-blue-600 hover:scale-105 transition-transform"
//          >
//            Menu
//          </button>
//       )}

//       {/* 3. Search Bar (UNCHANGED, STILL TOP-RIGHT) */}
//       <div className="absolute top-4 right-4 z-[1001] w-80">
//         <Autocomplete 
//           onLoad={onAutocompleteLoad} 
//           onPlaceChanged={onPlaceChanged}
//           options={{ fields: ["geometry", "name", "formatted_address"], componentRestrictions: { country: "MM" } }}
//         >
//           <input
//             type="text"
//             placeholder="Search Myanmar location..."
//             className="w-full h-11 px-5 rounded-md bg-white text-black shadow-[0_2px_6px_rgba(0,0,0,0.3)] border-none focus:outline-none font-sans text-sm"
//           />
//         </Autocomplete>
//       </div>

//       <GoogleMap
//         mapContainerStyle={mapContainerStyle}
//         center={position}
//         zoom={15}
//         onLoad={(map) => setMap(map)}
//         options={{
//           mapTypeId: 'hybrid',
//           disableDefaultUI: true, 
//           clickableIcons: false, 
//           mapTypeControl: true,
//           mapTypeControlOptions: { style: 1, position: 12 }, // BOTTOM_RIGHT
//           zoomControl: true,
//           zoomControlOptions: { position: 9 }, // RIGHT_BOTTOM
//           streetViewControl: true,
//           streetViewControlOptions: { position: 9 },
//         }}
//       >
//         <DrawingManager
//           onPolygonComplete={onPolygonComplete}
//           // HIGHLIGHT: Controlled drawing mode
//           drawingMode={drawingMode}
//           options={{
//             drawingControl: false, // Prevents default toolbar (handshake) from appearing
//             polygonOptions: {
//               fillColor: "#2196F3",
//               strokeWeight: 2,
//               editable: true,
//             }
//           }}
//         />
//       </GoogleMap>
//     </div>
//   );
// }

// "use client";
// import { useState, useEffect, useCallback, useRef } from "react";
// import { 
//   GoogleMap, 
//   Autocomplete, 
//   useJsApiLoader, 
//   MarkerF, 
//   InfoWindowF, 
//   DrawingManager 
// } from "@react-google-maps/api";
// import { supabase } from "../../lib/supabaseClient";

// // Required libraries for search, drawing, and area calculation
// const libraries: ("drawing" | "geometry" | "places")[] = ["drawing", "geometry", "places"];

// const mapContainerStyle = { width: "100%", height: "100vh" };

// export default function Map() {
//   const { isLoaded } = useJsApiLoader({
//     id: "google-map-script",
//     googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY as string,
//     libraries: libraries,
//   });

//   // --- API & MAP STATES ---
//   const [map, setMap] = useState<google.maps.Map | null>(null);
//   const [autocomplete, setAutocomplete] = useState<google.maps.places.Autocomplete | null>(null);
//   const [activeTool, setActiveTool] = useState<google.maps.drawing.OverlayType | null>(null);

//   // --- APP STATES ---
//   const [position, setPosition] = useState({ lat: 16.8661, lng: 96.1951 });
//   const [selectedProp, setSelectedProp] = useState<any>(null);
//   const [savedProperties, setSavedProperties] = useState<any[]>([]);
//   const [step, setStep] = useState(0); 
//   const [isSidebarOpen, setIsSidebarOpen] = useState(true);

//   // Property Form States (Preserved from original logic)
//   const [propertyId, setPropertyId] = useState("");
//   const [price, setPrice] = useState("");
//   const [description, setDescription] = useState("");
//   const [currentListing, setCurrentListing] = useState<any>(null);

//   // --- SEARCH LOGIC (TOP RIGHT) ---
//   const onPlaceChanged = () => {
//     if (autocomplete !== null) {
//       const place = autocomplete.getPlace();
//       if (place.geometry && place.geometry.location) {
//         const newPos = {
//           lat: place.geometry.location.lat(),
//           lng: place.geometry.location.lng()
//         };
//         setPosition(newPos);
//         map?.panTo(newPos);
//         map?.setZoom(17);
//       }
//     }
//   };

//   // --- DRAWING LOGIC ---
//   const onPolygonComplete = (polygon: google.maps.Polygon) => {
//     const path = polygon.getPath();
//     const areaM2 = google.maps.geometry.spherical.computeArea(path);
//     const sqftValue = (areaM2 * 10.7639104167).toFixed(2);
    
//     const bounds = new google.maps.LatLngBounds();
//     path.forEach((latLng) => bounds.extend(latLng));
    
//     setCurrentListing({ 
//       sqft: sqftValue, 
//       lat: bounds.getCenter().lat().toFixed(6), 
//       lng: bounds.getCenter().lng().toFixed(6) 
//     });

//     polygon.setMap(null); // Clear drawing
//     setActiveTool(null);  // Reset sidebar icon
//     setStep(2);           // Show Summary Modal
//   };

//   // --- DATABASE LOGIC ---
//   const fetchProperties = useCallback(async () => {
//     if (!supabase) return;
//     const { data, error } = await supabase.from('properties').select('*');
//     if (error) console.error('Fetch error:', error.message);
//     else setSavedProperties(data || []);
//   }, []);

//   useEffect(() => { if (isLoaded) fetchProperties(); }, [isLoaded, fetchProperties]);

//   if (!isLoaded) return <div className="h-screen w-full flex items-center justify-center">Loading...</div>;

//   return (
//     <div className="relative h-screen w-full font-sans text-black overflow-hidden flex">
      
//       {/* 1. LEFT ICON SIDEBAR (Matches your map11.jpg photo) */}
//       <div className="absolute top-20 left-4 z-[1001] flex flex-col bg-white rounded-md shadow-lg border border-gray-200 overflow-hidden w-11">
//         <button 
//           onClick={() => setActiveTool(google.maps.drawing.OverlayType.MARKER)}
//           className={`p-3 hover:bg-gray-100 border-b ${activeTool === 'marker' ? 'bg-blue-50 text-blue-600' : 'text-gray-600'}`}
//         >
//           <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
//         </button>

//         <button 
//           onClick={() => setActiveTool(google.maps.drawing.OverlayType.POLYGON)}
//           className={`p-3 hover:bg-gray-100 border-b ${activeTool === 'polygon' ? 'bg-blue-50 text-blue-600' : 'text-gray-600'}`}
//         >
//           <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16m-7 6h7" /></svg>
//         </button>

//         <button 
//           onClick={() => { setActiveTool(null); setSelectedProp(null); }}
//           className="p-3 hover:bg-red-50 text-red-500"
//         >
//           <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
//         </button>
//       </div>

//       {/* 2. WHITE SEARCH BAR (TOP RIGHT) */}
//       <div className="absolute top-4 right-4 z-[1001] w-80">
//         <Autocomplete 
//           onLoad={(auto) => setAutocomplete(auto)} 
//           onPlaceChanged={onPlaceChanged}
//           options={{ fields: ["geometry", "name", "formatted_address"], componentRestrictions: { country: "MM" } }}
//         >
//           <input
//             type="text"
//             placeholder="Search Myanmar location..."
//             className="w-full h-11 px-5 rounded-md bg-white text-black shadow-[0_2px_6px_rgba(0,0,0,0.3)] border-none focus:outline-none font-sans text-sm"
//           />
//         </Autocomplete>
//       </div>

//       {/* 3. GOOGLE MAP ENGINE */}
//       <GoogleMap
//         mapContainerStyle={mapContainerStyle}
//         center={position}
//         zoom={15}
//         onLoad={setMap}
//         options={{
//           mapTypeId: 'hybrid',
//           disableDefaultUI: true, 
//           clickableIcons: false, // Prevents leaving app via POI clicks
//           mapTypeControl: true,
//           mapTypeControlOptions: { style: 1, position: 12 }, // Bottom Right
//           zoomControl: true,
//           zoomControlOptions: { position: 9 }, // Right Bottom
//           streetViewControl: true,
//           streetViewControlOptions: { position: 9 },
//         }}
//       >
//         <DrawingManager
//           drawingMode={activeTool}
//           onPolygonComplete={onPolygonComplete}
//           options={{
//             drawingControl: false, 
//             polygonOptions: { fillColor: "#2196F3", strokeWeight: 2, editable: true }
//           }}
//         />

//         {savedProperties.map((prop) => (
//           <MarkerF
//             key={prop.id}
//             position={{ lat: parseFloat(prop.gps_lat), lng: parseFloat(prop.gps_lng) }}
//             onClick={() => setSelectedProp(prop)}
//           />
//         ))}

//         {/* CUSTOM INFOWINDOW (No "View on Google Maps" links) */}
//         {selectedProp && (
//           <InfoWindowF 
//             position={{ lat: parseFloat(selectedProp.gps_lat), lng: parseFloat(selectedProp.gps_lng) }}
//             onCloseClick={() => setSelectedProp(null)}
//           >
//             <div className="p-2 min-w-[180px] bg-white">
//               <h4 className="font-bold text-blue-900 text-sm mb-1">{selectedProp.property_id}</h4>
//               <p className="text-xs text-green-600 font-bold mb-2">{selectedProp.price} Lakhs</p>
//               <button 
//                 onClick={() => { /* Edit Logic */ }}
//                 className="w-full bg-blue-600 text-white py-1 rounded text-[10px] font-bold"
//               >
//                 EDIT DETAILS
//               </button>
//             </div>
//           </InfoWindowF>
//         )}
//       </GoogleMap>

//       {/* 4. MODALS (STEP 2: SUMMARY) */}
//       {step === 2 && (
//         <div className="absolute inset-0 z-[2001] flex items-center justify-center bg-black/70">
//           <div className="bg-white p-8 rounded-2xl shadow-2xl w-[450px]">
//             <h2 className="text-xl font-black mb-4 text-center">PROPERTY SUMMARY</h2>
//             <div className="bg-gray-50 p-4 rounded-lg space-y-2 mb-6 text-sm">
//               <p className="flex justify-between"><span>GPS:</span> <b>{currentListing?.lat}, {currentListing?.lng}</b></p>
//               <p className="flex justify-between"><span>AREA:</span> <b className="text-blue-600">{currentListing?.sqft} Sq-Ft</b></p>
//             </div>
//             <div className="flex gap-4">
//               <button onClick={() => setStep(0)} className="flex-1 bg-gray-100 py-3 rounded-xl font-bold">Cancel</button>
//               <button onClick={() => setStep(3)} className="flex-1 bg-blue-600 text-white py-3 rounded-xl font-bold">Next</button>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }

"use client";
import { useState, useEffect, useCallback, useRef } from "react";
import { 
  GoogleMap, 
  Autocomplete, 
  useJsApiLoader, 
  MarkerF, 
  InfoWindowF, 
  DrawingManager 
} from "@react-google-maps/api";
import { supabase } from "../../lib/supabaseClient";

// Required libraries for search, drawing, and area calculation
const libraries: ("drawing" | "geometry" | "places")[] = ["drawing", "geometry", "places"];

const mapContainerStyle = { width: "100%", height: "100vh" };

export default function Map() {
  const { isLoaded } = useJsApiLoader({
    id: "google-map-script",
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY as string,
    libraries: libraries,
  });

  // --- API & MAP STATES ---
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [autocomplete, setAutocomplete] = useState<google.maps.places.Autocomplete | null>(null);
  
  // HIGHLIGHT: Tracking active tool for the sidebar icons
  const [activeTool, setActiveTool] = useState<google.maps.drawing.OverlayType | null>(null);

  // --- APP STATES ---
  const [position, setPosition] = useState({ lat: 16.8661, lng: 96.1951 });
  const [selectedProp, setSelectedProp] = useState<any>(null);
  const [savedProperties, setSavedProperties] = useState<any[]>([]);
  const [step, setStep] = useState(0); 

  // Property Form States
  const [currentListing, setCurrentListing] = useState<any>(null);

  // --- SEARCH LOGIC (TOP RIGHT) ---
  const onPlaceChanged = () => {
    if (autocomplete !== null) {
      const place = autocomplete.getPlace();
      if (place.geometry && place.geometry.location) {
        const newPos = {
          lat: place.geometry.location.lat(),
          lng: place.geometry.location.lng()
        };
        setPosition(newPos);
        map?.panTo(newPos);
        map?.setZoom(17);
      }
    }
  };
  const startDrawingPolygon = () => {
    setActiveTool(google.maps.drawing.OverlayType.POLYGON);
    // Requirement: Zoom in close (20 or 21) for 99% boundary accuracy
    map?.setZoom(21); 
    map?.setTilt(0); // Force top-down view for better boundary tracing
  };

  const startDrawingRectangle = () => {
    setActiveTool(google.maps.drawing.OverlayType.RECTANGLE);
    map?.setZoom(21);
    map?.setTilt(0);
  };
  // --- DRAWING LOGIC ---
  const onPolygonComplete = (polygon: google.maps.Polygon) => {
    const path = polygon.getPath();
    const areaM2 = google.maps.geometry.spherical.computeArea(path);
    const sqftValue = (areaM2 * 10.7639104167).toFixed(2);
    
    const bounds = new google.maps.LatLngBounds();
    path.forEach((latLng) => bounds.extend(latLng));
    
    setCurrentListing({ 
      sqft: sqftValue, 
      lat: bounds.getCenter().lat().toFixed(6), 
      lng: bounds.getCenter().lng().toFixed(6) 
    });

    polygon.setMap(null); // Clear drawing
    setActiveTool(null);  // Reset sidebar icon
    setStep(2);           // Show Summary Modal
  };

  // --- DATABASE LOGIC ---
  // const fetchProperties = useCallback(async () => {
  //   if (!supabase) return;
  //   const { data, error } = await supabase.from('properties').select('*');
  //   if (error) console.error('Fetch error:', error.message);
  //   else setSavedProperties(data || []);
  // }, []);

  // useEffect(() => { if (isLoaded) fetchProperties(); }, [isLoaded, fetchProperties]);

  if (!isLoaded) return <div className="h-screen w-full flex items-center justify-center">Loading...</div>;
  // For Point/Marker Icon
    const onMarkerComplete = (marker: google.maps.Marker) => {
        const lat = marker.getPosition()?.lat();
        const lng = marker.getPosition()?.lng();
        console.log("Marker placed at:", lat, lng);
        
        // Set position and move to next step
        setPosition({ lat: lat!, lng: lng! });
        setActiveTool(null); 
        setStep(2); 
    };
  
  // For Rectangle Tool
    const onRectangleComplete = (rectangle: google.maps.Rectangle) => {
        const bounds = rectangle.getBounds();
        // Use geometry library to calculate area of rectangle
        const areaM2 = google.maps.geometry.spherical.computeArea([
        {lat: bounds!.getNorthEast().lat(), lng: bounds!.getNorthEast().lng()},
        {lat: bounds!.getNorthEast().lat(), lng: bounds!.getSouthWest().lng()},
        {lat: bounds!.getSouthWest().lat(), lng: bounds!.getSouthWest().lng()},
        {lat: bounds!.getSouthWest().lat(), lng: bounds!.getNorthEast().lng()},
        ]);
        
        const sqft = (areaM2 * 10.7639).toFixed(2);
        setCurrentListing({ sqft, lat: bounds?.getCenter().lat(), lng: bounds?.getCenter().lng() });
        
        rectangle.setMap(null); // Clear temporary drawing
        setActiveTool(null);
        setStep(2);
    };

  // HIGHLIGHT: Function to handle Polyline (Distance Measurement)
    const onPolylineComplete = (polyline: google.maps.Polyline) => {
        const path = polyline.getPath();
        
        // Requirement: Calculate distance in Feet for Myanmar market
        const lengthMeters = google.maps.geometry.spherical.computeLength(path);
        const lengthFeet = (lengthMeters * 3.2808399).toFixed(2);
        
        console.log("Measured Distance:", lengthFeet, "ft");
        
        // Optional: You can show this distance in an alert or a state
        // alert(`Distance: ${lengthFeet} Feet`);
    
        polyline.setMap(null); // Clear the line from the map
        setActiveTool(null);   // Reset sidebar icon
    };
  return (
    <div className="relative h-screen w-full font-sans text-black overflow-hidden flex">
      
      {/* 1. EXACT VERTICAL ICON SIDEBAR */}
      <div className="absolute top-24 left-4 z-[1001] flex flex-col gap-[2px]">
        
        {/* UPPER TOOL GROUP */}
        <div className="flex flex-col bg-white shadow-md border border-gray-300 rounded-t-sm overflow-hidden">
          <ToolIcon icon="📏" title="Measure" />
          <ToolIcon 
            icon="⬜" 
            isActive={activeTool === 'rectangle'} 
            onClick={startDrawingRectangle}
          />
          <ToolIcon 
            icon="polygon" 
            isActive={activeTool === 'polygon'} 
            onClick={startDrawingPolygon}
          />
          <ToolIcon icon="🖋️" title="Line" />
          <ToolIcon icon="⏱️" title="Area" />
          <ToolIcon 
            icon="📍" 
            isActive={activeTool === google.maps.drawing.OverlayType.MARKER} 
            onClick={() => setActiveTool(google.maps.drawing.OverlayType.MARKER)} 
          />
          <ToolIcon icon="T" title="Text" className="border-b-0" />
        </div>

        {/* LOWER TOOL GROUP (Editing) */}
        <div className="flex flex-col bg-white shadow-md border border-gray-300 mt-2 rounded-sm overflow-hidden">
          <ToolIcon icon="🖱️" title="Select" />
          <ToolIcon icon="✥" title="Move" />
          <ToolIcon icon="✂️" title="Cut" />
          <ToolIcon icon="🧼" title="Eraser" onClick={() => setActiveTool(null)} />
          
          {/* THE "FINISH" TAG LOGIC */}
          <div className="relative flex items-center">
            <ToolIcon icon="🔄" title="Reset" className="border-b-0" />
            {activeTool && (
              <button 
                onClick={() => setActiveTool(null)}
                className="absolute left-full ml-[1px] bg-[#6c6c6c] text-white text-[11px] px-3 py-[9px] hover:bg-[#5a5a5a] font-sans h-full flex items-center whitespace-nowrap"
              >
                Finish
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 2. WHITE SEARCH BAR (TOP RIGHT) */}
      <div className="absolute top-4 right-4 z-[1001] w-80">
        <Autocomplete 
          onLoad={(auto) => setAutocomplete(auto)} 
          onPlaceChanged={onPlaceChanged}
          options={{ fields: ["geometry", "name", "formatted_address"], componentRestrictions: { country: "MM" } }}
        >
          <input
            type="text"
            placeholder="Search Myanmar location..."
            className="w-full h-11 px-5 rounded-md bg-white text-black shadow-[0_2px_6px_rgba(0,0,0,0.3)] border-none focus:outline-none font-sans text-sm"
          />
        </Autocomplete>
      </div>

      {/* 3. GOOGLE MAP ENGINE */}
      <GoogleMap
        mapContainerStyle={mapContainerStyle}
        center={position}
        zoom={15}
        onLoad={setMap}
        options={{
          mapTypeId: 'hybrid',
          disableDefaultUI: true, 
          clickableIcons: false, 
          mapTypeControl: true,
          mapTypeControlOptions: { style: 1, position: 12 }, // Bottom Right
          zoomControl: true,
          zoomControlOptions: { position: 9 }, // Right Bottom
          streetViewControl: true,
          streetViewControlOptions: { position: 9 },
        }}
      >
        {/* <DrawingManager
          drawingMode={activeTool}
          onPolygonComplete={onPolygonComplete}
          options={{
            drawingControl: false, // Hides default Google toolbar
            polygonOptions: { fillColor: "#2196F3", strokeWeight: 2, editable: true }
          }}
        /> */}

        {/* <DrawingManager
            drawingMode={activeTool} // This connects to your sidebar state
        // ADD these handlers for different shapes
        onPolygonComplete={onPolygonComplete}
        onMarkerComplete={onMarkerComplete}
        onRectangleComplete={onRectangleComplete}
        onPolylineComplete={onPolylineComplete}
        options={{
            drawingControl: false, // Keep this false to use your custom sidebar
            // Customize how each tool looks while drawing
            polygonOptions: { fillColor: "#2196F3", strokeWeight: 2, editable: true ,geodesic: true},
            rectangleOptions: { fillColor: "#2196F3", strokeWeight: 2, editable: true },
            polylineOptions: { strokeColor: "#2196F3", strokeWeight: 3, editable: true },
            }}
        /> */}

        <DrawingManager
            drawingMode={activeTool}
        onPolygonComplete={onPolygonComplete}
        onMarkerComplete={onMarkerComplete}
        onRectangleComplete={onRectangleComplete}
        onPolylineComplete={onPolylineComplete}
        options={{
            drawingControl: false,
            polygonOptions: { 
            fillColor: "#2196F3", 
            strokeWeight: 2, 
            editable: true, 
            geodesic: true // Math accuracy
            },
            rectangleOptions: { 
            fillColor: "#2196F3", 
            strokeWeight: 2, 
            editable: true,
            },
            polylineOptions: { 
            strokeColor: "#2196F3", 
            strokeWeight: 3, 
            editable: true,
            geodesic: true // Distance accuracy
            },
        }}
        />

        {savedProperties.map((prop) => (
          <MarkerF
            key={prop.id}
            position={{ lat: parseFloat(prop.gps_lat), lng: parseFloat(prop.gps_lng) }}
            onClick={() => setSelectedProp(prop)}
          />
        ))}

        {selectedProp && (
          <InfoWindowF 
            position={{ lat: parseFloat(selectedProp.gps_lat), lng: parseFloat(selectedProp.gps_lng) }}
            onCloseClick={() => setSelectedProp(null)}
          >
            <div className="p-2 min-w-[180px] bg-white">
              <h4 className="font-bold text-blue-900 text-sm mb-1">{selectedProp.property_id}</h4>
              <p className="text-xs text-green-600 font-bold mb-2">{selectedProp.price} Lakhs</p>
              <button 
                onClick={() => { /* Edit Logic */ }}
                className="w-full bg-blue-600 text-white py-1 rounded text-[10px] font-bold"
              >
                EDIT DETAILS
              </button>
            </div>
          </InfoWindowF>
        )}
      </GoogleMap>

      {/* 4. MODALS (STEP 2: SUMMARY) */}
      {step === 2 && (
        <div className="absolute inset-0 z-[2001] flex items-center justify-center bg-black/70">
          <div className="bg-white p-8 rounded-2xl shadow-2xl w-[450px]">
            <h2 className="text-xl font-black mb-4 text-center">PROPERTY SUMMARY</h2>
            <div className="bg-gray-50 p-4 rounded-lg space-y-2 mb-6 text-sm">
              <p className="flex justify-between font-mono"><span>GPS:</span> <b>{currentListing?.lat}, {currentListing?.lng}</b></p>
              <p className="flex justify-between"><span>AREA:</span> <b className="text-blue-600 underline">{currentListing?.sqft} Sq-Ft</b></p>
            </div>
            <div className="flex gap-4">
              <button onClick={() => setStep(0)} className="flex-1 bg-gray-100 py-3 rounded-xl font-bold">Cancel</button>
              <button onClick={() => setStep(3)} className="flex-1 bg-blue-600 text-white py-3 rounded-xl font-bold">Next</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Custom Tool Component
function ToolIcon({ icon, isActive, onClick, className = "", title }: any) {
  return (
    <button 
      onClick={onClick}
      title={title}
      className={`w-[34px] h-[34px] flex items-center justify-center border-b border-gray-200 bg-white hover:bg-gray-100 transition-colors 
      ${isActive ? 'bg-blue-50 text-blue-600' : 'text-gray-600'} ${className}`}
    >
      <span className="text-[12px] font-bold">{icon}</span>
    </button>
  );
}