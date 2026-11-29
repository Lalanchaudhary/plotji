import React, { useEffect, useMemo, useRef, useState } from "react";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import GoogleMapLocationPicker from "@/components/admin/GoogleMapLocationPicker";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  Compass,
  Home,
  Layers3,
  Loader2,
  MapPin,
  Maximize2,
  Plus,
  Route,
  Ruler,
  Star,
  Tag,
  Upload,
  X,
} from "lucide-react";

const CONTACT_STORAGE_KEY = "plotji_broker_submission_contact";
const MAX_PHOTOS = 8;
const MAX_PHOTO_BYTES = 10 * 1024 * 1024;
const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];
const PROPERTY_OPTIONS = [
  { value: "Flat", label: "Flat", icon: Building2, note: "Apartment or builder floor" },
  { value: "Plot", label: "Plot", icon: MapPin, note: "Residential land" },
  { value: "Villa", label: "Villa", icon: Home, note: "Independent home" },
];
const BHK_OPTIONS = ["Studio / 1RK", "1 BHK", "2 BHK", "3 BHK", "4+ BHK"];
const FURNISHING_OPTIONS = ["Furnished", "Semi Furnished", "Un-furnished"];
const VILLA_BHK_OPTIONS = ["1 BHK", "2 BHK", "3 BHK", "4 BHK", "5 BHK", "6+ BHK"];
const VILLA_FLOOR_OPTIONS = ["G+1", "G+2", "G+3", "G+4"];
const AREA_UNITS = [{ value: "sqft", label: "Sq. Ft." }, { value: "sqyd", label: "Gaj" }, { value: "sqm", label: "Sq. M." }];
const PATTA_OPTIONS = ["JDA", "Society", "Nagar Nigam"];
const PLOT_STATUS_OPTIONS = ["Residential", "Commercial", "Mixed Use"];
const FACING_OPTIONS = [{ value: "E", label: "East" }, { value: "S", label: "South" }, { value: "W", label: "West" }, { value: "N", label: "North" }, { value: "E/S", label: "East / South" }, { value: "S/W", label: "South / West" }, { value: "W/N", label: "West / North" }, { value: "N/E", label: "North / East" }];
const ROAD_WIDTH_OPTIONS = [30, 40, 60, 80, 100, 160, 200];
const FACING_LABELS = Object.fromEntries(FACING_OPTIONS.map(({ value, label }) => [value, label]));
const PLOT_DEFAULTS = { plotNumber: "", area: "", areaUnit: "sqft", priceAmount: "", pricePerUnit: "", priceMode: "total", length: "", width: "", roadWidth: "", pattaType: "", plotStatus: "", features: [], facing: "" };
const VILLA_DEFAULTS = { plotNumber: "", bhk: "", furnishingStatus: "", floorConfiguration: "", area: "", areaUnit: "sqft", priceAmount: "", pricePerUnit: "", priceMode: "total", length: "", width: "", pattaType: "" };
const STEPS = ["Property Details", "Images & Contact"];
const EMPTY_PROPERTY = {
  propertyType: "",
  buildingType: "",
  apartmentId: "",
  apartmentNamePending: "",
  bhk: "",
  furnishingStatus: "",
  purpose: "",
  sellPriceLakhs: "",
  monthlyRentThousands: "",
  areaSqft: "",
  fullAddress: "",
  latitude: "",
  longitude: "",
};

function readSavedContact() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(CONTACT_STORAGE_KEY) || "{}");
    return {
      contactPhone: saved.contactPhone || "",
      contactType: saved.contactType || "",
    };
  } catch {
    return { contactPhone: "", contactType: "" };
  }
}

function money(value, maximumFractionDigits = 2) {
  if (!Number.isFinite(Number(value))) return "";
  return Number(value).toLocaleString("en-IN", { maximumFractionDigits });
}

function StyledDropdown({ id, ariaLabel, value, onChange, options, placeholder }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const selected = options.find((option) => String(option.value) === String(value));

  useEffect(() => {
    if (!open) return undefined;
    const closeOnOutsidePress = (event) => {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener("mousedown", closeOnOutsidePress);
    document.addEventListener("touchstart", closeOnOutsidePress);
    return () => {
      document.removeEventListener("mousedown", closeOnOutsidePress);
      document.removeEventListener("touchstart", closeOnOutsidePress);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        id={id}
        type="button"
        role="combobox"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        onKeyDown={(event) => { if (event.key === "Escape") setOpen(false); }}
        onClick={() => setOpen((current) => !current)}
        className={`flex min-h-14 w-full items-center justify-between rounded-xl border bg-white px-4 text-left text-sm font-medium shadow-sm outline-none transition focus-visible:ring-2 focus-visible:ring-blue-200 ${open ? "border-blue-500 ring-2 ring-blue-100" : "border-blue-100 hover:border-blue-300"}`}
      >
        <span className={selected ? "text-[#102B53]" : "text-slate-500"}>{selected?.label || placeholder}</span>
        <ChevronDown className={`ml-3 h-4 w-4 shrink-0 text-blue-700 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div role="listbox" aria-label={ariaLabel} className="absolute inset-x-0 top-[calc(100%+8px)] z-50 max-h-64 space-y-1 overflow-y-auto rounded-2xl border border-blue-200 bg-white p-2 shadow-[0_16px_40px_-12px_rgba(15,54,112,0.28)]">
          {options.map((option) => {
            const isSelected = String(option.value) === String(value);
            return (
              <button
                key={option.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => { onChange(option.value); setOpen(false); }}
                className={`flex min-h-12 w-full items-center justify-between rounded-xl border px-3 text-left text-sm transition-colors ${isSelected ? "border-blue-200 bg-blue-50 font-semibold text-blue-800" : "border-transparent text-[#102B53] hover:border-blue-100 hover:bg-blue-50/70"}`}
              >
                {option.label}
                {isSelected && <Check className="ml-3 h-4 w-4 text-blue-700" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function BrokerPropertySubmission() {
  const [step, setStep] = useState(1);
  const [submitted, setSubmitted] = useState(false);
  const [property, setProperty] = useState(EMPTY_PROPERTY);
  const [plotDetails, setPlotDetails] = useState(PLOT_DEFAULTS);
  const [villaDetails, setVillaDetails] = useState(VILLA_DEFAULTS);
  const [contact, setContact] = useState(readSavedContact);
  const [apartments, setApartments] = useState([]);
  const [apartmentSearch, setApartmentSearch] = useState("");
  const [addingApartment, setAddingApartment] = useState(false);
  const [photos, setPhotos] = useState([]);
  const [errors, setErrors] = useState({});
  const [loadingApartments, setLoadingApartments] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [submitError, setSubmitError] = useState("");
  const [submissionId, setSubmissionId] = useState("");
  const submittingRef = useRef(false);
  const photosRef = useRef(photos);
  photosRef.current = photos;

  useEffect(() => {
    const loadOptions = async () => {
      const [apartmentResult] = await Promise.allSettled([api.get("/apartments/active")]);
      if (apartmentResult.status === "fulfilled" && Array.isArray(apartmentResult.value.data)) {
        setApartments(apartmentResult.value.data);
      }
      setLoadingApartments(false);
    };
    loadOptions();
  }, []);

  useEffect(() => {
    sessionStorage.setItem(CONTACT_STORAGE_KEY, JSON.stringify(contact));
  }, [contact]);

  useEffect(() => () => {
    photosRef.current.forEach((photo) => URL.revokeObjectURL(photo.preview));
  }, []);

  const matchingApartments = useMemo(() => {
    const query = apartmentSearch.trim().toLowerCase();
    return apartments.filter((apartment) =>
      `${apartment.apartment_name} ${apartment.full_address}`.toLowerCase().includes(query)
    );
  }, [apartments, apartmentSearch]);
  const visibleApartments = apartmentSearch.trim() ? matchingApartments : matchingApartments.slice(0, 2);

  const perSqftPrice = useMemo(() => {
    const price = Number(property.sellPriceLakhs);
    const area = Number(property.areaSqft);
    return price > 0 && area > 0 ? (price * 100000) / area : null;
  }, [property.sellPriceLakhs, property.areaSqft]);

  const updateProperty = (field, value) => {
    setProperty((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: "" }));
  };

  const updatePlotDetails = (field, value) => {
    setPlotDetails((current) => {
      const next = { ...current, [field]: value };
      if (field === "priceAmount") {
        next.priceMode = "total";
        next.pricePerUnit = Number(value) > 0 && Number(current.area) > 0 ? String(Number(value) / Number(current.area)) : "";
      } else if (field === "pricePerUnit") {
        next.priceMode = "unit";
        next.priceAmount = Number(value) > 0 && Number(current.area) > 0 ? String(Number(value) * Number(current.area)) : "";
      } else if (field === "area") {
        if (current.priceMode === "unit" && Number(current.pricePerUnit) > 0 && Number(value) > 0) next.priceAmount = String(Number(current.pricePerUnit) * Number(value));
        else if (Number(current.priceAmount) > 0 && Number(value) > 0) next.pricePerUnit = String(Number(current.priceAmount) / Number(value));
        else next.pricePerUnit = "";
      } else if (field === "areaUnit") {
        if (current.priceMode === "unit" && Number(current.pricePerUnit) > 0 && Number(current.area) > 0) next.priceAmount = String(Number(current.pricePerUnit) * Number(current.area));
        else if (Number(current.priceAmount) > 0 && Number(current.area) > 0) next.pricePerUnit = String(Number(current.priceAmount) / Number(current.area));
      }
      return next;
    });
    setErrors((current) => ({ ...current, [`plot_${field}`]: "" }));
  };

  const updateVillaDetails = (field, value) => {
    setVillaDetails((current) => {
      const next = { ...current, [field]: value };
      if (field === "priceAmount") {
        next.priceMode = "total";
        next.pricePerUnit = Number(value) > 0 && Number(current.area) > 0 ? String(Number(value) / Number(current.area)) : "";
      } else if (field === "pricePerUnit") {
        next.priceMode = "unit";
        next.priceAmount = Number(value) > 0 && Number(current.area) > 0 ? String(Number(value) * Number(current.area)) : "";
      } else if (field === "area") {
        if (current.priceMode === "unit" && Number(current.pricePerUnit) > 0 && Number(value) > 0) next.priceAmount = String(Number(current.pricePerUnit) * Number(value));
        else if (Number(current.priceAmount) > 0 && Number(value) > 0) next.pricePerUnit = String(Number(current.priceAmount) / Number(value));
        else next.pricePerUnit = "";
      } else if (field === "areaUnit") {
        if (current.priceMode === "unit" && Number(current.pricePerUnit) > 0 && Number(current.area) > 0) next.priceAmount = String(Number(current.pricePerUnit) * Number(current.area));
        else if (Number(current.priceAmount) > 0 && Number(current.area) > 0) next.pricePerUnit = String(Number(current.priceAmount) / Number(current.area));
      }
      return next;
    });
    setErrors((current) => ({ ...current, [`villa_${field}`]: "" }));
  };

  const updateContact = (field, value) => {
    setContact((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: "" }));
  };

  const validateProperty = () => {
    const nextErrors = {};
    if (!property.propertyType) nextErrors.propertyType = "Choose a property type.";
    if (!property.purpose) nextErrors.purpose = "Choose Sell or Rent.";
    if (property.propertyType === "Flat" && property.purpose === "Sell") {
      if (!(Number(property.sellPriceLakhs) > 0)) nextErrors.sellPriceLakhs = "Enter a price greater than zero.";
      if (!(Number(property.areaSqft) > 0)) nextErrors.areaSqft = "Enter an area greater than zero.";
    }
    if (property.propertyType === "Flat" && property.purpose === "Rent" && !(Number(property.monthlyRentThousands) > 0)) {
      nextErrors.monthlyRentThousands = "Enter monthly rent greater than zero.";
    }
    if (property.propertyType === "Plot") {
      if (!(Number(plotDetails.area) > 0)) nextErrors.plot_area = "Enter plot area.";
      if (!(Number(plotDetails.priceAmount) > 0) && !(Number(plotDetails.pricePerUnit) > 0)) nextErrors.plot_priceAmount = "Enter the total price or price per unit.";
      if (!(Number(plotDetails.length) > 0)) nextErrors.plot_length = "Enter plot length in feet.";
      if (!(Number(plotDetails.width) > 0)) nextErrors.plot_width = "Enter plot width in feet.";
      if (!(Number(plotDetails.roadWidth) > 0)) nextErrors.plot_roadWidth = "Enter the road width.";
    }
    if (property.propertyType === "Villa") {
      if (!villaDetails.bhk) nextErrors.villa_bhk = "Choose the number of bedrooms.";
      if (!villaDetails.furnishingStatus) nextErrors.villa_furnishingStatus = "Choose the furnishing status.";
      if (!(Number(villaDetails.area) > 0)) nextErrors.villa_area = "Enter built-up area.";
      if (!(Number(villaDetails.priceAmount) > 0) && !(Number(villaDetails.pricePerUnit) > 0)) nextErrors.villa_priceAmount = "Enter the total price or price per unit.";
    }
    const lowRiseFlat = property.propertyType === "Flat" && property.buildingType === "Low Rise";
    const locationRequired = property.propertyType === "Plot" || property.propertyType === "Villa" || lowRiseFlat;
    if (property.propertyType === "Flat") {
      if (!property.buildingType) nextErrors.buildingType = "Choose a building type.";
      if (!property.bhk) nextErrors.bhk = "Choose a BHK option.";
      if (property.buildingType === "High Rise" && !property.apartmentId && !property.apartmentNamePending.trim()) {
        nextErrors.apartment = "Choose an apartment or enter a new apartment name.";
      }
      if (property.buildingType === "High Rise" && property.apartmentId && property.apartmentNamePending.trim()) {
        nextErrors.apartment = "Choose either an existing apartment or a new apartment name.";
      }
    }
    if (locationRequired) {
      if (lowRiseFlat && !property.fullAddress.trim()) nextErrors.fullAddress = "Enter the full property address.";
      if (property.latitude === "" || property.longitude === "") nextErrors.mapLocation = "Mark the property location on the map.";
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const validateContact = () => {
    const nextErrors = {};
    const digits = contact.contactPhone.replace(/\D/g, "");
    const mobile = digits.length === 12 && digits.startsWith("91") ? digits.slice(2) : digits;
    if (!/^[6-9]\d{9}$/.test(mobile)) nextErrors.contactPhone = "Enter a valid 10-digit Indian mobile number.";
    if (!contact.contactType) nextErrors.contactType = "Choose Owner or Broker.";
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const addPhotos = (event) => {
    const selected = Array.from(event.target?.files || event.dataTransfer?.files || []);
    if (event.target) event.target.value = "";
    if (!selected.length) return;
    let remaining = Math.max(0, MAX_PHOTOS - photos.length);
    const accepted = [];
    const rejected = [];
    for (const file of selected) {
      if (!PHOTO_TYPES.includes(file.type) || file.size > MAX_PHOTO_BYTES || remaining <= 0) {
        rejected.push(file.name);
        continue;
      }
      accepted.push({ file, preview: URL.createObjectURL(file) });
      remaining -= 1;
    }
    setPhotos((current) => [...current, ...accepted]);
    if (rejected.length) {
      setErrors((current) => ({
        ...current,
        photos: "Use JPG, PNG or WEBP photos up to 6 MB each, with a maximum of 8 photos.",
      }));
    } else {
      setErrors((current) => ({ ...current, photos: "" }));
    }
  };

  const removePhoto = (index) => {
    setPhotos((current) => {
      const next = [...current];
      URL.revokeObjectURL(next[index].preview);
      next.splice(index, 1);
      return next;
    });
  };

  const submit = async (event) => {
    event.preventDefault();
    if (submittingRef.current || !validateContact() || !validateProperty()) return;
    submittingRef.current = true;
    setSubmitting(true);
    setSubmitError("");
    setUploadProgress(0);
    try {
      const payload = {
        property_type: property.propertyType,
        purpose: property.purpose,
        sell_price_lakhs: property.propertyType === "Flat" && property.purpose === "Sell" ? Number(property.sellPriceLakhs) : null,
        monthly_rent_thousands: property.propertyType === "Flat" && property.purpose === "Rent" ? Number(property.monthlyRentThousands) : null,
        area_sqft: property.propertyType === "Flat" && property.purpose === "Sell" ? Number(property.areaSqft) : null,
        building_type: property.propertyType === "Flat" ? property.buildingType : null,
        apartment_id: property.propertyType === "Flat" && property.buildingType === "High Rise" ? property.apartmentId || null : null,
        apartment_name_pending: property.propertyType === "Flat" && property.buildingType === "High Rise" ? property.apartmentNamePending.trim() || null : null,
        bhk: property.propertyType === "Flat" ? property.bhk : null,
        furnishing_status: property.propertyType === "Flat" ? property.furnishingStatus || null : null,
        full_address: property.propertyType === "Flat" && property.buildingType === "High Rise" ? null : property.propertyType === "Flat" ? property.fullAddress.trim() : null,
        latitude: property.propertyType === "Flat" && property.buildingType === "High Rise" ? null : Number(property.latitude),
        longitude: property.propertyType === "Flat" && property.buildingType === "High Rise" ? null : Number(property.longitude),
        contact_phone: contact.contactPhone.trim(),
        contact_type: contact.contactType,
        plot_details: property.propertyType === "Plot" ? {
          plot_number: plotDetails.plotNumber.trim() || null,
          area: Number(plotDetails.area),
          area_unit: plotDetails.areaUnit,
          price_amount: Number(plotDetails.priceAmount),
          length_ft: Number(plotDetails.length),
          width_ft: Number(plotDetails.width),
          road_width_ft: Number(plotDetails.roadWidth),
          patta_type: plotDetails.pattaType || null,
          plot_status: plotDetails.plotStatus || null,
          features: plotDetails.features,
          facing: plotDetails.facing || null,
        } : null,
        villa_details: property.propertyType === "Villa" ? {
          plot_number: villaDetails.plotNumber.trim() || null,
          bhk: villaDetails.bhk,
          furnishing_status: villaDetails.furnishingStatus,
          floor_configuration: villaDetails.floorConfiguration || null,
          area: Number(villaDetails.area),
          area_unit: villaDetails.areaUnit,
          price_amount: Number(villaDetails.priceAmount),
          length_ft: villaDetails.length ? Number(villaDetails.length) : null,
          width_ft: villaDetails.width ? Number(villaDetails.width) : null,
          patta_type: villaDetails.pattaType || null,
        } : null,
      };
      const formData = new FormData();
      formData.append("payload", JSON.stringify(payload));
      photos.forEach(({ file }) => formData.append("photos", file));
      const response = await api.post("/properties/broker-submissions", formData, {
        timeout: 120000,
        onUploadProgress: (event) => setUploadProgress(event.total ? Math.round((event.loaded * 100) / event.total) : 0),
      });
      setUploadProgress(100);
      setSubmissionId(response.data.id);
      setSubmitted(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) {
      const detail = error.response?.data?.detail;
      setSubmitError(typeof detail === "string" ? detail : "Submission failed. Please check your connection and try again.");
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  const addAnother = () => {
    photos.forEach((photo) => URL.revokeObjectURL(photo.preview));
    setPhotos([]);
    setProperty(EMPTY_PROPERTY);
    setPlotDetails(PLOT_DEFAULTS);
    setVillaDetails(VILLA_DEFAULTS);
    setApartmentSearch("");
    setAddingApartment(false);
    setErrors({});
    setSubmitError("");
    setSubmissionId("");
    setSubmitted(false);
    setStep(1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const selectedApartment = apartments.find((apartment) => apartment.id === property.apartmentId);

  return (
    <main className="min-h-screen bg-[#F5F8FE] px-4 py-6 text-[#1E293B] sm:py-10">
      <div className="mx-auto max-w-5xl">
        <header className="mb-6 text-center">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-700">PlotJi Broker Desk</p>
          <h1 className="mt-2 font-heading text-2xl font-bold text-[#0D233A] sm:text-3xl">
              {submitted ? "Submission received" : "List a property"}
          </h1>
          <p className="mx-auto mt-2 max-w-lg text-sm text-slate-600">
            {submitted
              ? "Your listing is private while our team reviews it."
              : "A quick, two-step property submission. Your listing stays private until review."}
          </p>
        </header>

        {!submitted && (
          <ol aria-label="Submission progress" className="mb-6 grid grid-cols-2 gap-2">
            {STEPS.map((label, index) => {
              const stepNumber = index + 1;
              const complete = step > stepNumber;
              const active = step === stepNumber;
              return (
                <li key={label} className="text-center">
                  <div className={`mx-auto flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold ${
                    complete ? "bg-blue-700 text-white" : active ? "bg-[#1762B7] text-white" : "bg-white text-slate-400 ring-1 ring-slate-200"
                  }`}>
                    {complete ? <CheckCircle2 className="h-5 w-5" /> : stepNumber}
                  </div>
                  <p className={`mt-1.5 text-[11px] font-semibold sm:text-xs ${active ? "text-[#0D233A]" : "text-slate-500"}`}>{label}</p>
                </li>
              );
            })}
          </ol>
        )}

        {submitted ? (
          <section className="rounded-3xl border border-emerald-200 bg-white p-6 text-center shadow-sm sm:p-10">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-9 w-9" />
            </div>
            <h2 className="mt-5 text-xl font-bold text-[#0D233A]">Thank you. Your property was submitted.</h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
              It is pending PlotJi review and will not appear publicly until an administrator approves it.
            </p>
            {submissionId && <p className="mt-3 text-xs text-slate-400">Submission reference: {submissionId}</p>}
            <Button onClick={addAnother} className="mt-7 min-h-12 w-full bg-[#1762B7] text-white hover:bg-[#1159A8] sm:w-auto sm:px-8">
              Add Another Property
            </Button>
          </section>
        ) : (
          <form onSubmit={submit} className="rounded-3xl border border-blue-100 bg-white p-4 shadow-[0_18px_50px_-28px_rgba(20,64,130,0.3)] sm:p-7">
            {step === 1 && (
              <section className="space-y-6">
                <div>
                  <h2 className="text-lg font-bold text-[#0D233A]">Step 1 · Property Details</h2>
                  <p className="mt-1 text-xs text-slate-500">Required fields are marked with <span className="text-red-600">*</span>.</p>
                </div>

                <fieldset>
                  <legend className="mb-2 text-sm font-bold">Property type <span className="text-red-600">*</span></legend>
                  <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
                    {PROPERTY_OPTIONS.map(({ value, label, icon: Icon }) => (
                      <button
                        key={value}
                        type="button"
                        aria-pressed={property.propertyType === value}
                        onClick={() => {
                          setProperty((current) => ({
                            ...current,
                            propertyType: value,
                            buildingType: "",
                            apartmentId: "",
                            apartmentNamePending: "",
                            bhk: "",
                            furnishingStatus: "",
                            fullAddress: "",
                            latitude: "",
                            longitude: "",
                          }));
                          setPlotDetails({ ...PLOT_DEFAULTS });
                          setVillaDetails({ ...VILLA_DEFAULTS });
                          setAddingApartment(false);
                          setErrors({});
                        }}
                        className={`min-h-24 rounded-2xl border-2 p-2.5 text-left transition-colors active:scale-[0.99] sm:min-h-28 sm:p-4 ${
                          property.propertyType === value ? "border-blue-700 bg-blue-50 shadow-md shadow-blue-100" : "border-slate-200 bg-white hover:border-blue-300"
                        }`}
                      >
                        <Icon className={`h-6 w-6 ${property.propertyType === value ? "text-blue-700" : "text-slate-500"}`} />
                        <span className="mt-2 block text-xs font-bold text-[#0D233A] sm:text-sm">{label}</span>
                      </button>
                    ))}
                  </div>
                  {errors.propertyType && <p className="mt-1 text-xs text-red-600">{errors.propertyType}</p>}
                </fieldset>

                {property.propertyType === "Flat" && (
                  <div className="overflow-hidden rounded-3xl border border-blue-100 bg-white shadow-[0_18px_50px_-28px_rgba(20,64,130,0.35)]">
                    <div className="relative flex items-center gap-4 overflow-hidden bg-gradient-to-r from-[#173F7A] via-[#2462AE] to-[#0875D1] px-5 py-5 text-white sm:px-7 sm:py-6">
                      <div className="absolute -right-8 -top-16 h-48 w-48 rounded-full border-[24px] border-white/10" />
                      <div className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/15 shadow-inner ring-1 ring-white/20"><Building2 className="h-7 w-7" /></div>
                      <div className="relative"><h3 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Flat Details</h3><p className="mt-1 text-sm text-blue-50 sm:text-base">Choose the building, apartment and flat configuration.</p></div>
                    </div>
                    <div className="space-y-6 bg-gradient-to-b from-blue-50/50 to-white p-4 sm:p-7">
                    <fieldset>
                      <legend className="mb-3 text-sm font-bold text-[#102B53]">Building type <span className="text-red-600">*</span></legend>
                      <div className="grid grid-cols-2 gap-2">
                        {[{ value: "High Rise", label: "High Rise" }, { value: "Low Rise", label: "G+3 Rise" }].map(({ value: type, label }) => (
                          <button
                            key={type}
                            type="button"
                            aria-pressed={property.buildingType === type}
                            onClick={() => {
                              setProperty((current) => ({
                                ...current,
                                buildingType: type,
                                apartmentId: "",
                                apartmentNamePending: "",
                                ...(type === "High Rise" ? { fullAddress: "", latitude: "", longitude: "" } : {}),
                              }));
                              setAddingApartment(false);
                              setErrors((current) => ({ ...current, buildingType: "", apartment: "" }));
                            }}
                            className={`min-h-12 rounded-xl border px-3 text-sm font-bold transition-all ${
                              property.buildingType === type ? "border-blue-700 bg-gradient-to-r from-[#1762B7] to-[#086FD0] text-white shadow-md shadow-blue-200" : "border-blue-100 bg-white text-[#102B53] hover:border-blue-300 hover:bg-blue-50"
                            }`}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                      {errors.buildingType && <p className="mt-1 text-xs text-red-600">{errors.buildingType}</p>}
                    </fieldset>

                    {property.buildingType === "High Rise" && (
                      <div className="space-y-3">
                        <label className="block text-sm font-bold text-[#102B53]" htmlFor="broker-apartment-search">Apartment <span className="text-red-600">*</span></label>
                        <Input
                          id="broker-apartment-search"
                          value={apartmentSearch}
                          onChange={(event) => {
                            setApartmentSearch(event.target.value);
                            updateProperty("apartmentId", "");
                            updateProperty("apartmentNamePending", "");
                          }}
                          placeholder="Search active apartments"
                          autoComplete="off"
                          className="min-h-12 rounded-xl border-blue-100 bg-white shadow-sm focus-visible:ring-blue-200"
                        />
                        {loadingApartments ? (
                          <p className="text-xs text-slate-500">Loading active apartments…</p>
                        ) : (
                          <div className="max-h-52 overflow-y-auto rounded-2xl border border-blue-100 bg-white shadow-sm" role="listbox" aria-label="Active apartments">
                            {visibleApartments.length ? visibleApartments.map((apartment) => (
                              <button
                                type="button"
                                role="option"
                                aria-selected={property.apartmentId === apartment.id}
                                key={apartment.id}
                                onClick={() => {
                                  setProperty((current) => ({ ...current, apartmentId: apartment.id, apartmentNamePending: "" }));
                                  setErrors((current) => ({ ...current, apartment: "" }));
                                }}
                                className={`block min-h-12 w-full border-b border-blue-50 px-3 py-2.5 text-left last:border-0 ${
                                  property.apartmentId === apartment.id ? "bg-blue-50 text-blue-900" : "hover:bg-blue-50/60"
                                }`}
                              >
                                <span className="block text-sm font-semibold text-[#0D233A]">{apartment.apartment_name}</span>
                                <span className="block truncate text-xs text-slate-500">{apartment.full_address}</span>
                              </button>
                            )) : <p className="p-3 text-xs text-slate-500">No active apartments match your search.</p>}
                          </div>
                        )}
                        {!loadingApartments && !apartmentSearch.trim() && apartments.length > 2 && <p className="text-xs text-slate-500">Showing 2 apartments. Search to find another building.</p>}
                        {selectedApartment && (
                          <p className="text-xs text-emerald-700">Selected: {selectedApartment.apartment_name} · {selectedApartment.full_address}</p>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setAddingApartment((current) => !current);
                            setProperty((current) => ({ ...current, apartmentId: "", apartmentNamePending: "" }));
                            setErrors((current) => ({ ...current, apartment: "" }));
                          }}
                          className="inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2 text-sm font-bold text-blue-700 transition hover:bg-blue-100/70"
                        >
                          <Plus className="h-4 w-4" /> Add New Apartment
                        </button>
                        {addingApartment && (
                          <div>
                            <label htmlFor="broker-new-apartment" className="mb-1 block text-xs font-semibold">
                              New apartment name <span className="text-red-600">*</span>
                            </label>
                            <Input
                              id="broker-new-apartment"
                              value={property.apartmentNamePending}
                              onChange={(event) => updateProperty("apartmentNamePending", event.target.value)}
                              placeholder="Enter apartment name"
                              className="min-h-12 rounded-xl border-blue-100 bg-white shadow-sm focus-visible:ring-blue-200"
                            />
                            <p className="mt-1 text-xs text-slate-500">This is a temporary name for review; no apartment record is created yet.</p>
                          </div>
                        )}
                        {errors.apartment && <p className="text-xs text-red-600">{errors.apartment}</p>}
                      </div>
                    )}

                    <fieldset>
                      <legend className="mb-3 text-sm font-bold text-[#102B53]">BHK <span className="text-red-600">*</span></legend>
                      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                        {BHK_OPTIONS.map((bhk) => (
                          <button
                            type="button"
                            key={bhk}
                            aria-pressed={property.bhk === bhk}
                            onClick={() => updateProperty("bhk", bhk)}
                            className={`relative min-h-12 rounded-xl border px-2 text-xs font-bold transition-all last:col-span-2 last:mx-auto last:w-1/2 sm:last:col-span-1 sm:last:w-full sm:text-sm ${
                              property.bhk === bhk ? "border-blue-700 bg-gradient-to-r from-[#1762B7] to-[#086FD0] text-white shadow-md shadow-blue-200" : "border-blue-100 bg-white text-[#102B53] hover:border-blue-300 hover:bg-blue-50"
                            }`}
                          >
                            {bhk}
                            {property.bhk === bhk && <CheckCircle2 className="absolute right-1.5 top-1.5 h-3.5 w-3.5" />}
                          </button>
                        ))}
                      </div>
                      {errors.bhk && <p className="mt-1 text-xs text-red-600">{errors.bhk}</p>}
                    </fieldset>

                    <fieldset>
                      <legend className="mb-3 text-sm font-bold text-[#102B53]">Furnishing <span className="text-xs font-medium text-slate-500">(optional)</span></legend>
                      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                        {FURNISHING_OPTIONS.map((option) => (
                          <button
                            type="button"
                            key={option}
                            aria-pressed={property.furnishingStatus === option}
                            onClick={() => updateProperty("furnishingStatus", property.furnishingStatus === option ? "" : option)}
                            className={`min-h-12 rounded-xl border px-2 text-xs font-bold transition-all last:col-span-2 last:mx-auto last:w-1/2 sm:last:col-span-1 sm:last:w-full sm:px-3 sm:text-sm ${
                              property.furnishingStatus === option ? "border-blue-700 bg-gradient-to-r from-[#1762B7] to-[#086FD0] text-white shadow-md shadow-blue-200" : "border-blue-100 bg-white text-[#102B53] hover:border-blue-300 hover:bg-blue-50"
                            }`}
                          >
                            {option}
                          </button>
                        ))}
                      </div>
                    </fieldset>
                    </div>
                  </div>
                )}

                {property.propertyType === "Plot" && (
                  <div className="overflow-hidden rounded-3xl border border-blue-100 bg-white shadow-[0_18px_50px_-28px_rgba(20,64,130,0.35)]">
                    <div className="relative flex items-center gap-4 overflow-hidden bg-gradient-to-r from-[#173F7A] via-[#2462AE] to-[#0875D1] px-5 py-5 text-white sm:px-7 sm:py-6">
                      <div className="absolute -right-8 -top-16 h-48 w-48 rounded-full border-[24px] border-white/10" />
                      <div className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/15 shadow-inner ring-1 ring-white/20"><MapPin className="h-8 w-8" /></div>
                      <div className="relative"><h3 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Plot Details</h3><p className="mt-1 text-sm text-blue-50 sm:text-base">Enter the plot measurements, title information and price.</p></div>
                    </div>
                    <div className="space-y-6 p-5 sm:p-7">
                    <div className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
                      <div>
                        <label htmlFor="plot-number" className="mb-2 flex items-center gap-2 text-sm font-bold text-[#102B53]"><Tag className="h-4 w-4 text-blue-700" />Plot Number <span className="font-medium text-slate-500">(optional)</span></label>
                        <Input id="plot-number" value={plotDetails.plotNumber} onChange={(event) => updatePlotDetails("plotNumber", event.target.value)} placeholder="e.g. 24-B" className="min-h-12 rounded-xl border-blue-100 shadow-sm placeholder:text-slate-400 focus-visible:ring-blue-200" />
                      </div>
                      <div>
                        <label htmlFor="plot-area" className="mb-2 flex items-center gap-2 text-sm font-bold text-[#102B53]"><Maximize2 className="h-4 w-4 text-blue-700" />Area <span className="text-red-600">*</span></label>
                        <div className="flex gap-2">
                          <Input id="plot-area" type="number" min="0.01" step="any" value={plotDetails.area} onChange={(event) => updatePlotDetails("area", event.target.value)} placeholder="e.g. 150" className="min-h-12 rounded-xl border-blue-100 shadow-sm placeholder:text-slate-400 focus-visible:ring-blue-200" />
                          <div className="w-36 shrink-0"><StyledDropdown id="plot-area-unit" ariaLabel="Plot area unit" value={plotDetails.areaUnit} onChange={(value) => updatePlotDetails("areaUnit", value)} options={AREA_UNITS} placeholder="Unit" /></div>
                        </div>
                        {errors.plot_area && <p className="mt-1 text-xs text-red-600">{errors.plot_area}</p>}
                      </div>
                      <div>
                        <label htmlFor="plot-price" className="mb-1 block text-sm font-semibold">{property.purpose === "Rent" ? "Monthly Rent" : "Price Total"} (₹) <span className="text-red-600">*</span></label>
                        <div className="grid grid-cols-2 gap-3">
                          <div><label htmlFor="plot-price" className="mb-1 block text-xs font-semibold text-slate-600">Total Price (₹)</label><Input id="plot-price" type="number" min="1" step="1" inputMode="numeric" value={plotDetails.priceAmount} onChange={(event) => updatePlotDetails("priceAmount", event.target.value)} placeholder="Total price" className="min-h-12 rounded-xl border-blue-100 shadow-sm placeholder:text-slate-400 focus-visible:ring-blue-200" /></div>
                          <div><label htmlFor="plot-price-per-unit" className="mb-1 block text-xs font-semibold text-slate-600">Per {AREA_UNITS.find((unit) => unit.value === plotDetails.areaUnit)?.label || "Unit"} (₹)</label><Input id="plot-price-per-unit" type="number" min="0.01" step="any" inputMode="decimal" value={plotDetails.pricePerUnit} onChange={(event) => updatePlotDetails("pricePerUnit", event.target.value)} placeholder="Price per unit" className="min-h-12 rounded-xl border-blue-100 shadow-sm placeholder:text-slate-400 focus-visible:ring-blue-200" /></div>
                        </div>
                        {Number(plotDetails.priceAmount) > 0 && Number(plotDetails.area) > 0 && <p className="mt-1 text-xs font-semibold text-emerald-700">Approx. ₹{money(Number(plotDetails.priceAmount) / Number(plotDetails.area), 0)} per {AREA_UNITS.find((unit) => unit.value === plotDetails.areaUnit)?.label}</p>}
                        {errors.plot_priceAmount && <p className="mt-1 text-xs text-red-600">{errors.plot_priceAmount}</p>}
                      </div>
                      <div>
                        <label className="mb-2 flex items-center gap-2 text-sm font-bold text-[#102B53]"><Ruler className="h-4 w-4 text-blue-700" />Dimensions <span className="text-red-600">*</span></label>
                        <div className="grid grid-cols-2 gap-3"><Input aria-label="Plot length in feet" type="number" min="0.01" step="any" value={plotDetails.length} onChange={(event) => updatePlotDetails("length", event.target.value)} placeholder="Length (ft)" className="min-h-12 rounded-xl border-blue-100 shadow-sm placeholder:text-slate-400 focus-visible:ring-blue-200" /><Input aria-label="Plot width in feet" type="number" min="0.01" step="any" value={plotDetails.width} onChange={(event) => updatePlotDetails("width", event.target.value)} placeholder="Width (ft)" className="min-h-12 rounded-xl border-blue-100 shadow-sm placeholder:text-slate-400 focus-visible:ring-blue-200" /></div>
                        {(errors.plot_length || errors.plot_width) && <p className="mt-1 text-xs text-red-600">{errors.plot_length || errors.plot_width}</p>}
                      </div>
                      <div>
                        <label htmlFor="plot-road-width" className="mb-2 flex items-center gap-2 text-sm font-bold text-[#102B53]"><Route className="h-4 w-4 text-blue-700" />Road Width (ft) <span className="text-red-600">*</span></label>
                        <StyledDropdown id="plot-road-width" ariaLabel="Road width in feet" value={plotDetails.roadWidth} onChange={(value) => updatePlotDetails("roadWidth", value)} options={ROAD_WIDTH_OPTIONS.map((width) => ({ value: width, label: `${width} ft` }))} placeholder="Select road width" />
                        {errors.plot_roadWidth && <p className="mt-1 text-xs text-red-600">{errors.plot_roadWidth}</p>}
                      </div>
                      <div>
                        <label htmlFor="plot-patta" className="mb-2 flex items-center gap-2 text-sm font-bold text-[#102B53]"><Layers3 className="h-4 w-4 text-blue-700" />Patta <span className="font-medium text-slate-500">(optional)</span></label>
                        <StyledDropdown id="plot-patta" ariaLabel="Patta type" value={plotDetails.pattaType} onChange={(value) => updatePlotDetails("pattaType", value)} options={PATTA_OPTIONS.map((option) => ({ value: option, label: option }))} placeholder="Select patta type" />
                      </div>
                      <div>
                        <label htmlFor="plot-status" className="mb-2 flex items-center gap-2 text-sm font-bold text-[#102B53]"><Layers3 className="h-4 w-4 text-blue-700" />Status <span className="font-medium text-slate-500">(optional)</span></label>
                        <StyledDropdown id="plot-status" ariaLabel="Plot status" value={plotDetails.plotStatus} onChange={(value) => updatePlotDetails("plotStatus", value)} options={PLOT_STATUS_OPTIONS.map((option) => ({ value: option, label: option }))} placeholder="Select use" />
                      </div>
                    </div>
                    <fieldset>
                      <legend className="mb-3 flex items-center gap-2 text-sm font-bold text-[#102B53]"><Star className="h-4 w-4 text-blue-700" />Features <span className="font-medium text-slate-500">(optional)</span></legend>
                      <div className="flex flex-wrap gap-2">{["Corner", "T-Point"].map((feature) => {
                        const selected = plotDetails.features.includes(feature);
                        return <button type="button" key={feature} aria-pressed={selected} onClick={() => updatePlotDetails("features", selected ? plotDetails.features.filter((item) => item !== feature) : [...plotDetails.features, feature])} className={`rounded-full border px-4 py-2.5 text-sm font-semibold shadow-sm transition ${selected ? "border-blue-700 bg-blue-700 text-white" : "border-blue-100 bg-white text-slate-600 hover:border-blue-300 hover:bg-blue-50"}`}>{feature}</button>;
                      })}</div>
                    </fieldset>
                    <fieldset>
                      <legend className="mb-3 flex items-center gap-2 text-sm font-bold text-[#102B53]"><Compass className="h-4 w-4 text-blue-700" />Facing <span className="font-medium text-slate-500">(optional)</span></legend>
                      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">{FACING_OPTIONS.map(({ value }) => <button type="button" key={value} aria-pressed={plotDetails.facing === value} onClick={() => updatePlotDetails("facing", plotDetails.facing === value ? "" : value)} className={`relative min-h-12 rounded-xl border text-sm font-bold transition-all ${plotDetails.facing === value ? "border-blue-700 bg-gradient-to-r from-[#1762B7] to-[#086FD0] text-white shadow-md shadow-blue-200" : "border-blue-100 bg-white text-[#102B53] hover:border-blue-300 hover:bg-blue-50"}`}>{value}{plotDetails.facing === value && <CheckCircle2 className="absolute right-2 top-1/2 h-4 w-4 -translate-y-1/2 fill-white text-blue-700" />}</button>)}</div>
                      {plotDetails.facing && <p className="mt-2 text-sm font-medium text-[#0D233A]">Selected: {plotDetails.facing} — {FACING_LABELS[plotDetails.facing]}</p>}
                    </fieldset>
                    </div>
                  </div>
                )}

                {property.propertyType === "Villa" && (
                  <div className="overflow-hidden rounded-3xl border border-blue-100 bg-white shadow-[0_18px_50px_-28px_rgba(20,64,130,0.35)]">
                    <div className="relative flex items-center gap-4 overflow-hidden bg-gradient-to-r from-[#173F7A] via-[#2462AE] to-[#0875D1] px-5 py-5 text-white sm:px-7 sm:py-6">
                      <div className="absolute -right-8 -top-16 h-48 w-48 rounded-full border-[24px] border-white/10" />
                      <div className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/15 shadow-inner ring-1 ring-white/20"><Home className="h-7 w-7" /></div>
                      <div className="relative"><h3 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Villa Details</h3><p className="mt-1 text-sm text-blue-50 sm:text-base">Add the home configuration, area and total price.</p></div>
                    </div>
                    <div className="space-y-6 p-5 sm:p-7">
                    <div className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
                      <div>
                        <label htmlFor="villa-plot-number" className="mb-2 flex items-center gap-2 text-sm font-bold text-[#102B53]"><Tag className="h-4 w-4 text-blue-700" />Plot Number <span className="font-medium text-slate-500">(optional)</span></label>
                        <Input id="villa-plot-number" value={villaDetails.plotNumber} onChange={(event) => updateVillaDetails("plotNumber", event.target.value)} placeholder="e.g. Villa 12" className="min-h-12 rounded-xl border-blue-100 shadow-sm placeholder:text-slate-400 focus-visible:ring-blue-200" />
                      </div>
                      <div>
                        <label htmlFor="villa-area" className="mb-2 flex items-center gap-2 text-sm font-bold text-[#102B53]"><Maximize2 className="h-4 w-4 text-blue-700" />Area <span className="text-red-600">*</span></label>
                        <div className="flex gap-2">
                          <Input id="villa-area" type="number" min="0.01" step="any" value={villaDetails.area} onChange={(event) => updateVillaDetails("area", event.target.value)} placeholder="e.g. 1800" className="min-h-12 rounded-xl border-blue-100 shadow-sm placeholder:text-slate-400 focus-visible:ring-blue-200" />
                          <select aria-label="Villa area unit" value={villaDetails.areaUnit} onChange={(event) => updateVillaDetails("areaUnit", event.target.value)} className="min-h-12 rounded-xl border border-blue-100 bg-white px-3 text-sm font-semibold text-[#102B53] shadow-sm">{AREA_UNITS.map((unit) => <option key={unit.value} value={unit.value}>{unit.label}</option>)}</select>
                        </div>
                        {errors.villa_area && <p className="mt-1 text-xs text-red-600">{errors.villa_area}</p>}
                      </div>
                      <div>
                        <label htmlFor="villa-price" className="mb-1 block text-sm font-semibold">{property.purpose === "Rent" ? "Monthly Rent" : "Price Total"} (₹) <span className="text-red-600">*</span></label>
                        <div className="grid grid-cols-2 gap-3">
                          <div><label htmlFor="villa-price" className="mb-1 block text-xs font-semibold text-slate-600">Total Price (₹)</label><Input id="villa-price" type="number" min="1" step="1" inputMode="numeric" value={villaDetails.priceAmount} onChange={(event) => updateVillaDetails("priceAmount", event.target.value)} placeholder="Total price" className="min-h-12 rounded-xl border-blue-100 shadow-sm placeholder:text-slate-400 focus-visible:ring-blue-200" /></div>
                          <div><label htmlFor="villa-price-per-unit" className="mb-1 block text-xs font-semibold text-slate-600">Per {AREA_UNITS.find((unit) => unit.value === villaDetails.areaUnit)?.label || "Unit"} (₹)</label><Input id="villa-price-per-unit" type="number" min="0.01" step="any" inputMode="decimal" value={villaDetails.pricePerUnit} onChange={(event) => updateVillaDetails("pricePerUnit", event.target.value)} placeholder="Price per unit" className="min-h-12 rounded-xl border-blue-100 shadow-sm placeholder:text-slate-400 focus-visible:ring-blue-200" /></div>
                        </div>
                        {Number(villaDetails.priceAmount) > 0 && Number(villaDetails.area) > 0 && <p className="mt-1 text-xs font-semibold text-emerald-700">Approx. ₹{money(Number(villaDetails.priceAmount) / Number(villaDetails.area), 0)} per {AREA_UNITS.find((unit) => unit.value === villaDetails.areaUnit)?.label}</p>}
                        {errors.villa_priceAmount && <p className="mt-1 text-xs text-red-600">{errors.villa_priceAmount}</p>}
                      </div>
                      <div>
                        <label className="mb-2 flex items-center gap-2 text-sm font-bold text-[#102B53]"><Ruler className="h-4 w-4 text-blue-700" />Dimensions <span className="font-medium text-slate-500">(optional)</span></label>
                        <div className="grid grid-cols-2 gap-3"><Input aria-label="Villa length in feet" type="number" min="0.01" step="any" value={villaDetails.length} onChange={(event) => updateVillaDetails("length", event.target.value)} placeholder="Length (ft)" className="min-h-12 rounded-xl border-blue-100 shadow-sm placeholder:text-slate-400 focus-visible:ring-blue-200" /><Input aria-label="Villa width in feet" type="number" min="0.01" step="any" value={villaDetails.width} onChange={(event) => updateVillaDetails("width", event.target.value)} placeholder="Width (ft)" className="min-h-12 rounded-xl border-blue-100 shadow-sm placeholder:text-slate-400 focus-visible:ring-blue-200" /></div>
                      </div>
                      <div>
                        <label htmlFor="villa-patta" className="mb-2 flex items-center gap-2 text-sm font-bold text-[#102B53]"><Layers3 className="h-4 w-4 text-blue-700" />Patta <span className="font-medium text-slate-500">(optional)</span></label>
                        <select id="villa-patta" value={villaDetails.pattaType} onChange={(event) => updateVillaDetails("pattaType", event.target.value)} className="min-h-12 w-full rounded-xl border border-blue-100 bg-white px-3 text-sm font-medium text-[#102B53] shadow-sm"><option value="">Select patta type</option>{PATTA_OPTIONS.map((option) => <option key={option}>{option}</option>)}</select>
                      </div>
                      <fieldset>
                        <legend className="mb-2 flex items-center gap-2 text-sm font-bold text-[#102B53]"><Layers3 className="h-4 w-4 text-blue-700" />Floors <span className="font-medium text-slate-500">(optional)</span></legend>
                        <select aria-label="Villa floors" value={villaDetails.floorConfiguration} onChange={(event) => updateVillaDetails("floorConfiguration", event.target.value)} className="min-h-12 w-full rounded-xl border border-blue-100 bg-white px-3 text-sm font-medium text-[#102B53] shadow-sm"><option value="">Select floors</option>{VILLA_FLOOR_OPTIONS.map((option) => <option key={option}>{option}</option>)}</select>
                      </fieldset>
                    </div>
                    <fieldset>
                      <legend className="mb-3 text-sm font-bold text-[#102B53]">BHK <span className="text-red-600">*</span></legend>
                      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">{VILLA_BHK_OPTIONS.map((bhk) => <button type="button" key={bhk} aria-pressed={villaDetails.bhk === bhk} onClick={() => updateVillaDetails("bhk", bhk)} className={`min-h-12 rounded-xl border text-sm font-bold transition-all ${villaDetails.bhk === bhk ? "border-blue-700 bg-gradient-to-r from-[#1762B7] to-[#086FD0] text-white shadow-md shadow-blue-200" : "border-blue-100 bg-white text-[#102B53] hover:border-blue-300 hover:bg-blue-50"}`}>{bhk}</button>)}</div>
                      {errors.villa_bhk && <p className="mt-1 text-xs text-red-600">{errors.villa_bhk}</p>}
                    </fieldset>
                    <fieldset>
                      <legend className="mb-3 text-sm font-bold text-[#102B53]">Furnishing <span className="text-red-600">*</span></legend>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">{FURNISHING_OPTIONS.map((option) => <button type="button" key={option} aria-pressed={villaDetails.furnishingStatus === option} onClick={() => updateVillaDetails("furnishingStatus", option)} className={`min-h-12 rounded-xl border px-3 text-sm font-semibold transition-all ${villaDetails.furnishingStatus === option ? "border-blue-800 bg-[#173F7A] text-white shadow-md shadow-blue-200" : "border-blue-100 bg-white text-[#102B53] hover:border-blue-300 hover:bg-blue-50"}`}>{option}</button>)}</div>
                      {errors.villa_furnishingStatus && <p className="mt-1 text-xs text-red-600">{errors.villa_furnishingStatus}</p>}
                    </fieldset>
                    </div>
                  </div>
                )}

                <fieldset>
                  <legend className="mb-2 text-sm font-bold">Purpose <span className="text-red-600">*</span></legend>
                  <div className="grid grid-cols-2 gap-3">
                    {["Sell", "Rent"].map((purpose) => (
                      <button
                        type="button"
                        key={purpose}
                        aria-pressed={property.purpose === purpose}
                        onClick={() => {
                          updateProperty("purpose", purpose);
                          updateProperty("sellPriceLakhs", "");
                          updateProperty("monthlyRentThousands", "");
                          updateProperty("areaSqft", "");
                        }}
                        className={`min-h-12 rounded-xl border-2 text-sm font-bold ${
                          property.purpose === purpose ? "border-blue-700 bg-blue-50 text-blue-800 shadow-sm" : "border-slate-200 bg-white"
                        }`}
                      >
                        {purpose}
                      </button>
                    ))}
                  </div>
                  {errors.purpose && <p className="mt-1 text-xs text-red-600">{errors.purpose}</p>}
                </fieldset>

                {property.propertyType === "Flat" && property.purpose === "Sell" && (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="broker-price" className="mb-1 block text-sm font-bold">Price in Lakhs (₹) <span className="text-red-600">*</span></label>
                      <Input id="broker-price" type="number" min="0.01" step="any" inputMode="decimal" value={property.sellPriceLakhs} onChange={(e) => updateProperty("sellPriceLakhs", e.target.value)} placeholder="e.g. 75" className="min-h-12 text-base" />
                      {Number(property.sellPriceLakhs) > 0 && <p className="mt-1 text-xs text-slate-500">₹{money(Number(property.sellPriceLakhs) * 100000, 0)}</p>}
                      {errors.sellPriceLakhs && <p className="mt-1 text-xs text-red-600">{errors.sellPriceLakhs}</p>}
                    </div>
                    <div>
                      <label htmlFor="broker-area" className="mb-1 block text-sm font-bold">Area (Sq. Ft.) <span className="text-red-600">*</span></label>
                      <Input id="broker-area" type="number" min="0.01" step="any" inputMode="decimal" value={property.areaSqft} onChange={(e) => updateProperty("areaSqft", e.target.value)} placeholder="e.g. 1200" className="min-h-12 text-base" />
                      {errors.areaSqft && <p className="mt-1 text-xs text-red-600">{errors.areaSqft}</p>}
                    </div>
                    {perSqftPrice && (
                      <p className="sm:col-span-2 rounded-xl bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-800">
                        Approx. ₹{money(perSqftPrice, 0)} per Sq. Ft.
                      </p>
                    )}
                  </div>
                )}

                {property.propertyType === "Flat" && property.purpose === "Rent" && (
                  <div>
                    <label htmlFor="broker-rent" className="mb-1 block text-sm font-bold">Monthly rent (₹ Thousands) <span className="text-red-600">*</span></label>
                    <Input id="broker-rent" type="number" min="0.01" step="any" inputMode="decimal" value={property.monthlyRentThousands} onChange={(e) => updateProperty("monthlyRentThousands", e.target.value)} placeholder="e.g. 25" className="min-h-12 text-base" />
                    {Number(property.monthlyRentThousands) > 0 && <p className="mt-1 text-sm font-semibold text-[#0D233A]">Monthly rent: ₹{money(Number(property.monthlyRentThousands) * 1000, 0)}</p>}
                    {errors.monthlyRentThousands && <p className="mt-1 text-xs text-red-600">{errors.monthlyRentThousands}</p>}
                  </div>
                )}

                {property.propertyType && (property.propertyType !== "Flat" || property.buildingType === "Low Rise") && (
                  <fieldset className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                    <legend className="px-1 text-sm font-bold">Property Location <span className="text-red-600">*</span></legend>
                    {property.propertyType === "Flat" && <div>
                      <label htmlFor="broker-full-address" className="mb-1 block text-sm font-semibold">Full Address <span className="text-red-600">*</span></label>
                      <Input id="broker-full-address" value={property.fullAddress} onChange={(event) => updateProperty("fullAddress", event.target.value)} placeholder="Enter full property address" autoComplete="street-address" className="min-h-11" />
                      {errors.fullAddress && <p className="mt-1 text-xs text-red-600">{errors.fullAddress}</p>}
                    </div>}
                    <div>
                      <p className="mb-1 text-sm font-semibold">Mark property on map <span className="text-red-600">*</span></p>
                      <GoogleMapLocationPicker
                        latitude={property.latitude}
                        longitude={property.longitude}
                        heightClass="h-[300px]"
                        label="Search the property location or place"
                        currentLocationMode="preview"
                        onChange={({ latitude, longitude, address }) => setProperty((current) => ({
                          ...current,
                          latitude,
                          longitude,
                          fullAddress: current.propertyType === "Flat" ? (address || current.fullAddress) : "",
                        }))}
                      />
                      {errors.mapLocation && <p className="text-xs text-red-600">{errors.mapLocation}</p>}
                    </div>
                    <p className="text-xs text-slate-500">Select a place, click the map, or use current location. A map pin is required to continue.</p>
                  </fieldset>
                )}

                <Button type="button" onClick={() => validateProperty() && setStep(2)} className="min-h-12 w-full bg-[#1762B7] text-base font-bold text-white hover:bg-[#1159A8]">
                  Continue to Images & Contact <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </section>
            )}

            {step === 2 && (
              <section className="space-y-6">
                <div>
                  <h2 className="text-lg font-bold text-[#0D233A]">Step 2 · Images & Contact</h2>
                  <p className="mt-1 text-sm text-slate-500">Photos are optional. Add up to 8 JPG, PNG or WEBP images, up to 10 MB each.</p>
                </div>
                <div>
                  <h3 className="mb-3 text-sm font-bold text-[#0D233A]">Section A: Property Images</h3>
                  <label onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); addPhotos(event); }} className="flex min-h-40 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-blue-200 bg-blue-50/60 p-5 text-center transition-colors hover:bg-blue-50">
                  <Upload className="h-8 w-8 text-blue-700" />
                  <span className="mt-2 text-sm font-bold text-[#0D233A]">Choose property photos</span>
                  <span className="mt-1 text-xs text-slate-500">You can skip this step and add photos later.</span>
                  <input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={addPhotos} className="sr-only" />
                  </label>
                  {errors.photos && <p className="mt-2 text-xs text-red-600">{errors.photos}</p>}
                  {photos.length > 0 && (
                    <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                      {photos.map((photo, index) => (
                        <div key={`${photo.file.name}-${photo.file.lastModified}-${index}`} className="relative overflow-hidden rounded-xl border border-slate-200">
                          <img src={photo.preview} alt={photo.file.name} className="h-28 w-full object-cover" />
                          <button type="button" onClick={() => removePhoto(index)} aria-label={`Remove ${photo.file.name}`} className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-black/70 text-white">
                            <X className="h-4 w-4" />
                          </button>
                          <p className="truncate px-2 py-1 text-[11px] text-slate-600">{photo.file.name}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <div className="space-y-6 border-t border-slate-200 pt-5">
                  <div>
                    <h3 className="text-sm font-bold text-[#0D233A]">Section B: Owner / Broker Contact</h3>
                    <p className="mt-1 text-sm text-slate-500">Your contact details are only shared with PlotJi reviewers.</p>
                  </div>
                  <fieldset>
                    <legend className="mb-2 text-sm font-bold">Contact type <span className="text-red-600">*</span></legend>
                    <div className="grid grid-cols-2 gap-3">
                      {["Owner", "Broker"].map((type) => (
                        <button type="button" key={type} aria-pressed={contact.contactType === type} onClick={() => updateContact("contactType", type)} className={`min-h-12 rounded-xl border-2 text-sm font-bold ${contact.contactType === type ? "border-blue-700 bg-blue-50 text-blue-800" : "border-slate-200 bg-white"}`}>
                          {type}
                        </button>
                      ))}
                    </div>
                    {errors.contactType && <p className="mt-1 text-xs text-red-600">{errors.contactType}</p>}
                  </fieldset>
                  <div>
                    <label htmlFor="broker-contact-phone" className="mb-1 block text-sm font-bold">Mobile number <span className="text-red-600">*</span></label>
                    <Input id="broker-contact-phone" type="tel" inputMode="tel" autoComplete="tel" value={contact.contactPhone} onChange={(e) => updateContact("contactPhone", e.target.value)} placeholder="+91 98765 43210" className="min-h-12 text-base" />
                    {errors.contactPhone && <p className="mt-1 text-xs text-red-600">{errors.contactPhone}</p>}
                  </div>
                  {submitError && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{submitError}</p>}
                  {submitting && photos.length > 0 && <div aria-live="polite" className="space-y-1 text-xs text-slate-600"><div className="flex justify-between"><span>Uploading property photos</span><span>{uploadProgress}%</span></div><div className="h-1.5 overflow-hidden rounded bg-slate-200"><div className="h-full bg-blue-700 transition-all" style={{ width: `${uploadProgress}%` }} /></div></div>}
                  <div className="flex flex-col-reverse gap-3 sm:flex-row">
                    <Button type="button" variant="outline" onClick={() => setStep(1)} className="min-h-12 flex-1"><ArrowLeft className="mr-2 h-4 w-4" /> Previous</Button>
                    <Button type="submit" disabled={submitting} className="min-h-12 flex-1 bg-[#1762B7] text-base font-bold text-white hover:bg-[#1159A8] disabled:opacity-60">
                      {submitting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Submitting…</> : "Submit Property"}
                    </Button>
                  </div>
                  <p className="text-center text-xs text-slate-500">Your listing stays unpublished until an administrator approves it.</p>
                </div>
              </section>
            )}
          </form>
        )}
      </div>
    </main>
  );
}
