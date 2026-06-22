import React, { useEffect, useRef, useState } from "react";
import { CommonService } from "../../service/commonservice.page";
import { CommonHelper } from "../../helper/helper";
import { GoogleMap, Marker, useJsApiLoader } from "@react-google-maps/api";

const mapContainerStyle = { width: "100%", height: "500px" };
const defaultCenter = { lat: 20.5937, lng: 78.9629 };

const GOOGLE_API_KEY = "AIzaSyANgtuD7qO7ruGemFXJOKEIjB_5dO0DmHo";

const LocationPage = () => {
  const [selectedLocation, setSelectedLocation] = useState<any>({
    name: "",
    latitude: null,
    longitude: null,
    radius_km: 1,
  });
  const circleRef = useRef<any>(null);
  const mapRef = useRef<any>(null);

  const { isLoaded, loadError } = useJsApiLoader({ googleMapsApiKey: GOOGLE_API_KEY });

  const handleMapLoad = (map: any) => { mapRef.current = map; };

  useEffect(() => {
    CommonHelper.Showspinner();
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setSelectedLocation((prev) => ({
            ...prev,
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          }));
          CommonHelper.Hidespinner();
        },
        (err) => { CommonHelper.ErrorToaster("Please enable location permission"); CommonHelper.Hidespinner(); }
      );
    } else {
      CommonHelper.ErrorToaster("Geolocation is not supported");
      CommonHelper.Hidespinner();
    }
  }, []);

  useEffect(() => {
    if (!isLoaded || !mapRef.current || !selectedLocation.latitude || !selectedLocation.longitude) return;

    if (circleRef.current) circleRef.current.setMap(null);

    const newCircle = new window.google.maps.Circle({
      center: { lat: selectedLocation.latitude, lng: selectedLocation.longitude },
      radius: selectedLocation.radius_km * 1000,
      strokeColor: "#0d47a1",
      fillColor: "#2196f3",
      fillOpacity: 0.25,
      map: mapRef.current,
    });
    circleRef.current = newCircle;
  }, [isLoaded, selectedLocation.latitude, selectedLocation.longitude, selectedLocation.radius_km]);

  const saveLocation = async () => {
    const { name, latitude, longitude } = selectedLocation;
    if (!name.trim()) return CommonHelper.ErrorToaster("Name is required");
    if (!latitude || !longitude) return CommonHelper.ErrorToaster("Click on the map to select location");

    try {
      const res = await CommonService.CommonPost(selectedLocation, "/v1/Location/Insert");
      if (res?.type === "S") {
        CommonHelper.SuccessToaster(res.message || "Location saved successfully!", false);
        setSelectedLocation({ name: "", latitude: null, longitude: null, radius_km: 1 });
      } else CommonHelper.ErrorToaster(res.message || "Error saving location");
    } catch (err) { CommonHelper.ErrorToaster("Error saving location"); }
  };

  if (loadError) return <div>Error loading maps</div>;
  if (!isLoaded) return <div>Loading map...</div>;

  return (
    <div className="panel mt-6 p-6 space-y-4">
      <h2 className="text-xl font-semibold mb-4">Add Location</h2>
      <div>
        <label className="block mb-1 font-medium">Location Name</label>
        <input type="text" className="form-input w-full" value={selectedLocation.name}
          onChange={(e) => setSelectedLocation({ ...selectedLocation, name: e.target.value })} />
      </div>
      <div>
        <label className="block mb-1 font-medium">Radius (KM)</label>
        <input type="number" className="form-input w-full" min={1} value={selectedLocation.radius_km}
          onChange={(e) => setSelectedLocation({ ...selectedLocation, radius_km: Number(e.target.value) })} />
      </div>
      <GoogleMap mapContainerStyle={mapContainerStyle} center={selectedLocation.latitude
          ? { lat: selectedLocation.latitude, lng: selectedLocation.longitude } : defaultCenter
        } zoom={selectedLocation.latitude ? 12 : 5} onLoad={handleMapLoad}
        onClick={(e) => e.latLng && setSelectedLocation({ ...selectedLocation, latitude: e.latLng.lat(), longitude: e.latLng.lng() })}>
        {selectedLocation.latitude && <Marker position={{ lat: selectedLocation.latitude, lng: selectedLocation.longitude }} />}
      </GoogleMap>
      <button className="btn btn-primary mt-4 w-full" onClick={saveLocation}>Save Location</button>
    </div>
  );
};

export default LocationPage;