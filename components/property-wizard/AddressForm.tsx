"use client";

import { useMemo, useState, useEffect, useRef } from "react";
import {
  ChevronLeft,
  Eye,
  MapPin,
  Search,
  X,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StateOption, CityOption } from "@/lib/location-utils";
import { toast } from "sonner";
import { useUser } from "../providers/user-provider";
import { SearchableSelect } from "@/components/ui/searchable-select";
import {
  getCities,
  getStates,
  getUserProfile,
  getReportUsage,
  validateAddress,
  searchGooglePlaces,
  getGooglePlaceDetails,
  checkPropertyExists,
  type GooglePlacePrediction,
  type GooglePlaceDetails,
  type GooglePlaceCity,
  type GooglePlaceFlags,
  type ExistingProperty,
} from "@/lib/actions";
import { MapDialog } from "./MapDialog";
import { ExistingPropertyDialog } from "./ExistingPropertyDialog";
import { toTitleCase, cn } from "@/lib/utils";

export interface AddressData {
  address: string;
  address2?: string;
  property_type_id?: string;
  property_type_category?: string;
  other_property_type?: string;
  initial_other_property_type?: string;
  initial_property_type_id?: string;
  property_type?: string;
  city_id: string;
  city: string;
  state: string;
  zip: string;
  property_name: string;
  property_owner_id: string | null;
  latitude?: number | null;
  longitude?: number | null;
  other_city?: string;
  state_id?: string;
  state_name?: string;
  city_name?: string;
}

export interface PropertyOwnerOption {
  id: string;
  first_name: string;
  last_name: string;
  email?: string;
}

export interface PropertyTypeOption {
  id?: string;
  category?: string;
  name?: string;
}

interface AddressFormProps {
  data: AddressData;
  onChange: (data: AddressData) => void;
  onSubmit: (e: React.FormEvent, nextStep?: string) => void | Promise<any>;
  loading: boolean;
  states?: StateOption[];
  cities?: CityOption[];
  propertyOwners?: PropertyOwnerOption[];
  propertyTypes?: PropertyTypeOption[];
  alreadySaved?: boolean;
  isEdit?: boolean;
  onBack?: () => void;
  hasSavedImages?: boolean;
  errorFields?: string[];
  onErrorFieldsChange?: (fields: string[]) => void;
  apiErrorMessage?: string | null;
}

const triggerClass =
  "w-full h-[46px] md:h-[65px] px-[20px] md:px-[29px] rounded-[6px] md:rounded-[10px] border border-[rgba(112,128,144,0.2333)] md:border-[rgba(28,167,166,0.25)] bg-white text-[14px] md:text-[20px] font-medium text-[#1F2A44] data-placeholder:text-[#708090]/50 focus:ring-[#1CA7A6]/20 font-asap gap-2 justify-start text-left [&>span]:flex-1 [&>span]:truncate [&>span]:text-left";

export const getStateDisplayName = (
  stateVal?: string,
  stateIdVal?: string,
  stateNameVal?: string,
  statesList: StateOption[] = [],
): string => {
  if (stateNameVal) return stateNameVal;
  const target = stateIdVal || stateVal || "";
  if (!target) return "";
  const matchedState = statesList.find(
    (s) =>
      s.id === target ||
      (s.abbreviation &&
        s.abbreviation.toLowerCase() === target.toLowerCase()) ||
      (s.name && s.name.toLowerCase() === target.toLowerCase()),
  );
  if (matchedState) {
    return matchedState.abbreviation || matchedState.name;
  }
  if (target.includes("-") && target.length > 20) {
    return "";
  }
  return target;
};

export const getCityDisplayName = (
  cityVal?: string,
  cityIdVal?: string,
  cityNameVal?: string,
  otherCityVal?: string,
  citiesList: CityOption[] = [],
): string => {
  if (cityNameVal) return cityNameVal;
  if (otherCityVal) return otherCityVal;
  if (cityVal && (!cityVal.includes("-") || cityVal.length < 20)) {
    return cityVal;
  }
  const target = cityIdVal || cityVal || "";
  if (!target) return "";
  const matchedCity = citiesList.find((c) => c.id === target);
  if (matchedCity) {
    return matchedCity.name;
  }
  if (target.includes("-") && target.length > 20) {
    return "";
  }
  return target;
};

export const formatFullAddress = (
  addressObj: AddressData,
  statesList: StateOption[] = [],
  citiesList: CityOption[] = [],
): string => {
  if (!addressObj?.address) return "";
  const stateStr = getStateDisplayName(
    addressObj.state,
    addressObj.state_id,
    addressObj.state_name,
    statesList,
  );
  const cityStr = getCityDisplayName(
    addressObj.city,
    addressObj.city_id,
    addressObj.city_name,
    addressObj.other_city,
    citiesList,
  );
  const parts = [
    addressObj.address,
    addressObj.address2,
    cityStr,
    stateStr,
    addressObj.zip,
  ].filter(Boolean);
  return parts.join(", ");
};

export function AddressForm({
  data,
  onChange,
  onSubmit,
  loading,
  states = [],
  cities = [],
  propertyOwners = [],
  propertyTypes = [],
  alreadySaved = false,
  isEdit = false,
  onBack,
  hasSavedImages = false,
  errorFields = [],
  onErrorFieldsChange,
  apiErrorMessage,
}: AddressFormProps) {
  const { user, role: userRole, isHighTear } = useUser();
  console.log("aaa", isHighTear);
  const currentUser = user;
  const isAdmin =
    userRole === "admin" ||
    currentUser?.role?.toLowerCase() === "admin" ||
    currentUser?.roleEntity?.role_name?.toLowerCase() === "admin";
  const isNonAdminEdit = Boolean(isEdit && !isAdmin);
  const [internalErrorFields, setInternalErrorFields] = useState<string[]>(
    errorFields || [],
  );

  useEffect(() => {
    if (errorFields !== undefined) {
      setInternalErrorFields(errorFields);
    }
  }, [errorFields]);

  const updateErrorFields = (newFields: string[]) => {
    setInternalErrorFields(newFields);
    onErrorFieldsChange?.(newFields);
  };

  const hasFieldError = (fieldName: string): boolean => {
    if (!internalErrorFields || internalErrorFields.length === 0) return false;
    const lowerName = fieldName.toLowerCase();
    return internalErrorFields.some((f) => {
      const lowerF = f.toLowerCase();
      if (lowerName === "address") {
        return lowerF === "address";
      }
      if (lowerName === "address2") {
        return lowerF === "address2";
      }
      if (lowerName === "city") {
        return (
          lowerF === "city" || lowerF === "city_id" || lowerF === "other_city"
        );
      }
      if (lowerName === "state") {
        return lowerF === "state" || lowerF === "state_id";
      }
      if (lowerName === "zip") {
        return (
          lowerF === "zip" ||
          lowerF === "zip_code" ||
          lowerF === "zipcode" ||
          lowerF === "postal_code"
        );
      }
      if (lowerName === "property_name") {
        return lowerF === "property_name" || lowerF === "propertyname";
      }
      if (lowerName === "property_type") {
        return (
          lowerF === "property_type" ||
          lowerF === "property_type_id" ||
          lowerF === "property_type_category" ||
          lowerF === "other_property_type"
        );
      }
      if (lowerName === "property_owner") {
        return (
          lowerF === "property_owner" ||
          lowerF === "property_owner_id" ||
          lowerF === "propertyowner"
        );
      }
      return lowerF === lowerName;
    });
  };

  const clearFieldError = (fieldName: string) => {
    if (!internalErrorFields || internalErrorFields.length === 0) return;
    const lowerName = fieldName.toLowerCase();
    const updated = internalErrorFields.filter((f) => {
      const lowerF = f.toLowerCase();
      if (lowerName === "address") {
        return (
          lowerF !== "address" && lowerF !== "address1" && lowerF !== "street"
        );
      }
      if (lowerName === "address2") {
        return lowerF !== "address2";
      }
      if (lowerName === "city") {
        return (
          lowerF !== "city" && lowerF !== "city_id" && lowerF !== "other_city"
        );
      }
      if (lowerName === "state") {
        return lowerF !== "state" && lowerF !== "state_id";
      }
      if (lowerName === "zip") {
        return (
          lowerF !== "zip" &&
          lowerF !== "zip_code" &&
          lowerF !== "zipcode" &&
          lowerF !== "postal_code"
        );
      }
      if (lowerName === "property_name") {
        return lowerF !== "property_name" && lowerF !== "propertyname";
      }
      if (lowerName === "property_type") {
        return (
          lowerF !== "property_type" &&
          lowerF !== "property_type_id" &&
          lowerF !== "property_type_category" &&
          lowerF !== "other_property_type"
        );
      }
      if (lowerName === "property_owner") {
        return (
          lowerF !== "property_owner" &&
          lowerF !== "property_owner_id" &&
          lowerF !== "propertyowner"
        );
      }
      return lowerF !== lowerName;
    });
    if (updated.length !== internalErrorFields.length) {
      updateErrorFields(updated);
    }
  };
  const [citySearch, setCitySearch] = useState("");
  const [fetchedCities, setFetchedCities] = useState<CityOption[]>([]);
  const [loadingCities, setLoadingCities] = useState(false);
  const [isMapPopupOpen, setIsMapPopupOpen] = useState(false);

  // Google Places Search State and Refs
  const autocompleteInputRef = useRef<HTMLInputElement | null>(null);
  const dropdownContainerRef = useRef<HTMLDivElement | null>(null);
  const skipNextPlacesSearchRef = useRef<string | null>(null);
  const [searchValue, setSearchValue] = useState<string>(() => {
    return isEdit || alreadySaved
      ? formatFullAddress(data, states, cities)
      : "";
  });
  const [autocompleteError, setAutocompleteError] = useState<string | null>(
    null,
  );
  const [isAddress2Supported, setIsAddress2Supported] = useState<
    boolean | null
  >(null);
  const [address2Message, setAddress2Message] = useState<string | null>(null);
  const [suggestedCities, setSuggestedCities] = useState<GooglePlaceCity[]>([]);
  const [placeFlags, setPlaceFlags] = useState<GooglePlaceFlags | null>(null);
  const [existingProperties, setExistingProperties] = useState<
    ExistingProperty[]
  >([]);
  const [isExistingPropertyModalOpen, setIsExistingPropertyModalOpen] =
    useState(false);
  const canManuallyEditAddress = isHighTear && !isEdit;
  console.log(canManuallyEditAddress);
  const [selectedPlaceDetails, setSelectedPlaceDetails] = useState<{
    address: string;
    address2?: string | null;
    city?: string;
    state?: string;
    zip?: string;
  } | null>(null);
  const isAddressLocked = Boolean(data.address) && !canManuallyEditAddress;
  const isCitySelectDisabled = !isAdmin && !isHighTear && !isEdit;

  // Predictions and Loading states
  const [predictions, setPredictions] = useState<GooglePlacePrediction[]>([]);
  const [isSearchingPlaces, setIsSearchingPlaces] = useState(false);
  const [isLoadingPlaceDetails, setIsLoadingPlaceDetails] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState<number>(-1);

  // Stable refs for listener callback
  const dataRef = useRef(data);
  useEffect(() => {
    dataRef.current = data;
  }, [data]);

  const statesRef = useRef(states);
  useEffect(() => {
    statesRef.current = states;
  }, [states]);

  const citiesRef = useRef(cities);
  useEffect(() => {
    citiesRef.current = cities;
  }, [cities]);

  const onChangeRef = useRef(onChange);
  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  // Sync search input ONLY on initial mount for existing properties (isEdit or preloaded data)
  const isInitialMountRef = useRef(true);
  useEffect(() => {
    if (!isInitialMountRef.current) return;
    isInitialMountRef.current = false;

    // Only populate searchValue if editing or property was already pre-saved
    if ((isEdit || alreadySaved) && data.address) {
      const full = formatFullAddress(data, states, [
        ...cities,
        ...fetchedCities,
      ]);
      if (full) {
        setSearchValue(full);
      }
    }
  }, [isEdit, alreadySaved, states, cities, fetchedCities]);

  // When in edit mode, fetch cities based on state and zipcode to show city listing selection
  useEffect(() => {
    if (!isEdit || !data.zip) return;

    let active = true;
    const fetchEditCities = async () => {
      try {
        const stateVal = data.state || data.state_id;
        const res = await getCities(
          1,
          100,
          undefined,
          undefined,
          stateVal || undefined,
          false,
          false,
          false,
          data.zip,
        );

        const rawList: any[] = Array.isArray(res)
          ? res
          : (res as any)?.data || [];

        const cityItems: GooglePlaceCity[] = rawList.map((c: any) => ({
          id: String(c.id),
          name: c.city_name || c.name,
        }));

        if (active) {
          setSuggestedCities(cityItems);
          const newFetched = cityItems.map((ci) => ({
            id: ci.id,
            name: ci.name,
            state_id: stateVal || undefined,
          }));
          setFetchedCities(newFetched);
        }
      } catch (err) {
        console.error("Failed to load cities for edit form zipcode:", err);
      }
    };

    fetchEditCities();

    return () => {
      active = false;
    };
  }, [isEdit, data.zip, data.state, data.state_id]);

  // Debounced search for places predictions
  useEffect(() => {
    const trimmed = searchValue.trim();

    // If the search value was set by selecting a Google Place, do not trigger search
    if (
      skipNextPlacesSearchRef.current &&
      (skipNextPlacesSearchRef.current === "SKIP" ||
        trimmed.toLowerCase() ===
          skipNextPlacesSearchRef.current.toLowerCase() ||
        trimmed
          .toLowerCase()
          .includes(skipNextPlacesSearchRef.current.toLowerCase()) ||
        skipNextPlacesSearchRef.current
          .toLowerCase()
          .includes(trimmed.toLowerCase()))
    ) {
      setPredictions([]);
      setIsDropdownOpen(false);
      return;
    }

    if (!trimmed || trimmed.length < 3) {
      setPredictions([]);
      setIsDropdownOpen(false);
      return;
    }

    // If input matches already selected full address, don't trigger search
    const currentFull = formatFullAddress(data, states, [
      ...cities,
      ...fetchedCities,
    ]);
    if (
      data.address &&
      currentFull &&
      trimmed.toLowerCase() === currentFull.toLowerCase()
    ) {
      setPredictions([]);
      setIsDropdownOpen(false);
      return;
    }

    let active = true;
    setIsSearchingPlaces(true);

    const timer = setTimeout(async () => {
      try {
        const res = (await searchGooglePlaces(trimmed)) as any;
        if (!active) return;
        const predictionsList =
          res?.data?.predictions ||
          res?.predictions ||
          (Array.isArray(res?.data) ? res.data : []) ||
          (Array.isArray(res) ? res : []);

        if (Array.isArray(predictionsList) && predictionsList.length > 0) {
          setPredictions(predictionsList);
          setIsDropdownOpen(true);
          setHighlightedIndex(-1);
        } else {
          setPredictions([]);
          setIsDropdownOpen(false);
        }
      } catch (err) {
        if (active) {
          console.error("Failed to search places:", err);
          setPredictions([]);
          setIsDropdownOpen(false);
        }
      } finally {
        if (active) {
          setIsSearchingPlaces(false);
        }
      }
    }, 300);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [searchValue, data.address, states, cities, fetchedCities]);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownContainerRef.current &&
        !dropdownContainerRef.current.contains(e.target as Node) &&
        autocompleteInputRef.current &&
        !autocompleteInputRef.current.contains(e.target as Node)
      ) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleClearSearch = () => {
    skipNextPlacesSearchRef.current = null;
    setSearchValue("");
    setPredictions([]);
    setIsDropdownOpen(false);
    setAutocompleteError(null);
    setIsAddress2Supported(null);
    setAddress2Message(null);
    clearFieldError("address");
    clearFieldError("address2");
    clearFieldError("city");
    clearFieldError("state");
    clearFieldError("zip");
    onChange({
      ...dataRef.current,
      address: "",
      address2: "",
      state: "",
      state_id: "",
      city_id: "",
      city: "",
      other_city: "",
      zip: "",
      latitude: null,
      longitude: null,
    });
    if (autocompleteInputRef.current) {
      autocompleteInputRef.current.value = "";
      autocompleteInputRef.current.focus();
    }
  };

  const handleCitySelection = async (cityId: string, cityName: string) => {
    clearFieldError("city");
    const currentData = dataRef.current || data;
    const addressToUse =
      currentData.address || selectedPlaceDetails?.address || "";
    const address2ToUse =
      currentData.address2 || selectedPlaceDetails?.address2 || null;
    const zipToUse = currentData.zip || selectedPlaceDetails?.zip || "";
    const resolvedStateId = currentData.state_id || currentData.state || null;
    const resolvedStateName =
      currentData.state_name ||
      selectedPlaceDetails?.state ||
      states.find((s) => String(s.id) === String(resolvedStateId))?.name ||
      null;

    const isCustom = !cityId && Boolean(cityName);

    onChange({
      ...currentData,
      city_id: cityId || "",
      city: cityName,
      city_name: cityName,
      other_city: isCustom ? cityName : "",
    });

    setSelectedPlaceDetails((prev) =>
      prev
        ? { ...prev, city: cityName }
        : {
            address: addressToUse,
            address2: address2ToUse,
            city: cityName,
            state: resolvedStateName || "",
            zip: zipToUse,
          },
    );

    if (addressToUse) {
      try {
        const checkRes = await checkPropertyExists({
          address: addressToUse,
          address2: address2ToUse,
          city_id: cityId || null,
          state_id: resolvedStateId,
          zip: zipToUse,
        });

        if (checkRes.success && checkRes.data) {
          const rawData = checkRes.data as any;
          const toBool = (val: any) =>
            val === true || val === "true" || val === 1 || val === "1";

          const flags: GooglePlaceFlags = rawData.flags ||
            rawData.data?.flags || {
              already_exists: toBool(
                rawData.already_exists ?? rawData.data?.already_exists,
              ),
              is_different_city: toBool(
                rawData.is_different_city ?? rawData.data?.is_different_city,
              ),
            };
          const existingProps: ExistingProperty[] =
            rawData.existing_properties ||
            rawData.data?.existing_properties ||
            [];

          // Update placeFlags with the latest values from check API
          setPlaceFlags(flags);
          setExistingProperties(existingProps);

          const returnedCities = rawData.cities || rawData.data?.cities;
          if (Array.isArray(returnedCities) && returnedCities.length > 0) {
            setSuggestedCities(
              returnedCities.map((c: any) => ({
                id: String(c.id),
                name: c.name || c.city_name,
              })),
            );
          }

          const shouldOpen =
            toBool(flags.already_exists) ||
            toBool(flags.is_different_city) ||
            existingProps.length > 0;

          if (shouldOpen) {
            setIsExistingPropertyModalOpen(true);
          } else {
            setIsExistingPropertyModalOpen(false);
          }
        }
      } catch (err) {
        console.error("Failed to check existing property on city change:", err);
      }
    }
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    skipNextPlacesSearchRef.current = null;
    const val = e.target.value;
    const currentData = dataRef.current;

    setSearchValue(val);
    setAutocompleteError(null);

    // if (currentData.address) {
    //   onChange({
    //     ...currentData,
    //     address: "",
    //     address2: "",
    //     state: "",
    //     state_id: "",
    //     state_name: "",
    //     city_id: "",
    //     city: "",
    //     city_name: "",
    //     other_city: "",
    //     zip: "",
    //     latitude: null,
    //     longitude: null,
    //   });

    //   setSelectedPlaceDetails(null);
    //   setSuggestedCities([]);
    //   setPlaceFlags(null);
    //   setExistingProperties([]);
    //   setAutocompleteError(null);
    //   setAddress2Message(null);
    //   setIsAddress2Supported(null);
    // }

    if (!val.trim()) {
      handleClearSearch();
    }
  };

  const handleSelectPrediction = async (prediction: GooglePlacePrediction) => {
    try {
      skipNextPlacesSearchRef.current =
        prediction.description || prediction.main_text || "SKIP";
      setPredictions([]);
      setIsDropdownOpen(false);
      setIsLoadingPlaceDetails(true);
      setAutocompleteError(null);

      const res = await getGooglePlaceDetails(prediction.place_id);
      if (!res.success || !res.data) {
        const msg =
          res.message || "Failed to load details for the selected address.";
        setAutocompleteError(msg);
        toast.error(msg);
        setIsLoadingPlaceDetails(false);
        return;
      }

      const details = res.data;

      // Validate Country (Only US supported)
      if (
        details.country &&
        details.country.toUpperCase() !== "US" &&
        details.country.toLowerCase() !== "united states"
      ) {
        const msg =
          "Only United States properties are supported. Please select a US address.";
        setAutocompleteError(msg);
        toast.error(msg);
        setIsLoadingPlaceDetails(false);
        return;
      }

      const streetAddress = (details.address || "").trim();
      if (!streetAddress) {
        const msg =
          "Please select a specific address with a street number and name.";
        setAutocompleteError(msg);
        toast.error(msg);
        setIsLoadingPlaceDetails(false);
        return;
      }

      const stateShort = (details.state || "").trim();
      const stateLong = (details.state_name || "").trim();
      const googleCityName = (details.city || "").trim();
      const postalCode = (details.zip || "").trim();

      if (!postalCode) {
        const msg =
          "The selected address is missing a ZIP code. Please select a valid property address.";
        setAutocompleteError(msg);
        toast.error(msg);
        setIsLoadingPlaceDetails(false);
        return;
      }

      const hasSuggestedCities =
        Array.isArray(details.cities) && details.cities.length > 0;

      if (!googleCityName && !hasSuggestedCities) {
        const msg =
          "Could not determine the city for the selected address. Please select a valid property address.";
        setAutocompleteError(msg);
        toast.error(msg);
        setIsLoadingPlaceDetails(false);
        return;
      }

      // State resolution against existing application states
      let availableStates = statesRef.current;
      if (!availableStates || availableStates.length === 0) {
        try {
          const resStates = await getStates(1, 1000);
          const raw: any[] = Array.isArray(resStates)
            ? resStates
            : (resStates as any)?.data || [];
          availableStates = raw.map((s: any) => ({
            id: String(s.id),
            name: s.state_name || s.name,
            abbreviation: s.abbreviation,
          }));
        } catch (err) {
          console.error("Failed to load states for address search:", err);
        }
      }

      const matchedState = availableStates?.find(
        (s) =>
          Boolean(s) &&
          ((s.abbreviation &&
            stateShort &&
            s.abbreviation.trim().toUpperCase() ===
              stateShort.trim().toUpperCase()) ||
            (s.name &&
              stateLong &&
              s.name.trim().toLowerCase() === stateLong.trim().toLowerCase()) ||
            (s.id &&
              stateShort &&
              s.id.trim().toUpperCase() === stateShort.trim().toUpperCase())),
      );

      if (!matchedState) {
        const msg = `State (${stateShort || stateLong || "unknown"}) is not recognized in the system.`;
        setAutocompleteError(msg);
        toast.error(msg);
        setIsLoadingPlaceDetails(false);
        return;
      }

      const resolvedStateId = matchedState.id;

      // City resolution against existing application cities
      let resolvedCityId = "";
      let resolvedCityName = googleCityName;
      let resolvedOtherCity = "";

      if (hasSuggestedCities) {
        setSuggestedCities(details.cities!);
        setPlaceFlags(details.flags || null);
        setExistingProperties(details.existing_properties || []);

        setFetchedCities((prev) => {
          const newCities = details
            .cities!.filter((c) => !prev.some((p) => p.id === String(c.id)))
            .map((c) => ({
              id: String(c.id),
              name: c.name,
              state_id: resolvedStateId,
            }));
          return [...prev, ...newCities];
        });

        // Set city by default matching details.city from Google Place response
        const matchedSuggestedCity =
          details.cities!.find(
            (c) => c.name.trim().toLowerCase() === googleCityName.toLowerCase(),
          ) || details.cities![0];

        if (matchedSuggestedCity) {
          resolvedCityId = String(matchedSuggestedCity.id);
          resolvedCityName = matchedSuggestedCity.name;
          resolvedOtherCity = "";
        } else {
          resolvedCityId = "";
          resolvedCityName = googleCityName;
          resolvedOtherCity = googleCityName;
        }
      } else {
        setSuggestedCities([]);
        setPlaceFlags(details.flags || null);
        setExistingProperties(details.existing_properties || []);

        const matchedCityFromProps = citiesRef.current?.find(
          (c) =>
            Boolean(c?.name) &&
            c.name.trim().toLowerCase() ===
              googleCityName.trim().toLowerCase() &&
            (!c.state_id || c.state_id === resolvedStateId),
        );

        if (matchedCityFromProps) {
          resolvedCityId = matchedCityFromProps.id;
          resolvedCityName = matchedCityFromProps.name;
        } else {
          try {
            const apiRes = await getCities(
              1,
              20,
              undefined,
              googleCityName,
              resolvedStateId,
            );
            const rawList: any[] = Array.isArray(apiRes)
              ? apiRes
              : (apiRes as any)?.data || [];
            const matchedCityFromApi = rawList.find(
              (c: any) =>
                (c.city_name || c.name || "").trim().toLowerCase() ===
                googleCityName.trim().toLowerCase(),
            );

            if (matchedCityFromApi) {
              resolvedCityId = String(matchedCityFromApi.id);
              resolvedCityName =
                matchedCityFromApi.city_name || matchedCityFromApi.name;
            } else {
              // Not found in database -> use other_city fallback
              resolvedCityId = "";
              resolvedCityName = googleCityName;
              resolvedOtherCity = googleCityName;
            }
          } catch (err) {
            console.error("Failed to query city from API:", err);
            resolvedCityId = "";
            resolvedCityName = googleCityName;
            resolvedOtherCity = googleCityName;
          }
        }

        if (resolvedCityId && resolvedCityName) {
          setFetchedCities((prev) => {
            if (prev.some((c) => c.id === resolvedCityId)) return prev;
            return [
              ...prev,
              {
                id: resolvedCityId,
                name: resolvedCityName,
                state_id: resolvedStateId,
              },
            ];
          });
        }
      }

      const finalAddress2 = (details.address2 || "").trim();
      const stateAbbr =
        matchedState.abbreviation || stateShort || matchedState.name;

      const finalLat =
        details.latitude != null ? Number(details.latitude) : null;
      const finalLng =
        details.longitude != null ? Number(details.longitude) : null;

      const fullFormatted =
        details.formatted_address ||
        [streetAddress, finalAddress2, resolvedCityName, stateAbbr, postalCode]
          .filter(Boolean)
          .join(", ");
      skipNextPlacesSearchRef.current = fullFormatted;
      setSearchValue(fullFormatted);

      clearFieldError("address");
      clearFieldError("address2");
      clearFieldError("city");
      clearFieldError("state");
      clearFieldError("zip");

      onChangeRef.current({
        ...dataRef.current,
        address: streetAddress,
        address2: finalAddress2,
        state: resolvedStateId,
        state_id: resolvedStateId,
        state_name: matchedState.name,
        city_id: resolvedCityId,
        city: resolvedCityName,
        city_name: resolvedCityName,
        other_city: resolvedOtherCity,
        zip: postalCode,
        latitude: finalLat,
        longitude: finalLng,
      });

      setSelectedPlaceDetails({
        address: streetAddress,
        address2: finalAddress2 || null,
        city: details.city || resolvedCityName || "",
        state: matchedState.name || stateLong || stateShort,
        zip: postalCode,
      });

      if (
        details.flags?.already_exists ||
        details.flags?.is_different_city ||
        (Array.isArray(details.existing_properties) &&
          details.existing_properties.length > 0)
      ) {
        setIsExistingPropertyModalOpen(true);
      }
    } catch (err: any) {
      console.error("Error processing selected place:", err);
      const msg =
        err?.message || "Failed to process selected address. Please try again.";
      setAutocompleteError(msg);
      toast.error(msg);
    } finally {
      setIsLoadingPlaceDetails(false);
    }
  };

  const [usageLimitInfo, setUsageLimitInfo] = useState<{
    isLimitReached: boolean;
    errorMessage: string | null;
    loading: boolean;
  }>({
    isLimitReached: false,
    errorMessage: null,
    loading: false,
  });

  useEffect(() => {
    const currentRole = user?.role?.toLowerCase() || userRole?.toLowerCase();
    const isContractorOrManufacturer =
      currentRole === "contractor" || currentRole === "manufacturer";

    if (!isContractorOrManufacturer || alreadySaved) return;

    let active = true;
    const fetchLimits = async () => {
      setUsageLimitInfo((prev) => ({ ...prev, loading: true }));
      try {
        const [profile, usage] = await Promise.all([
          getUserProfile(),
          getReportUsage(),
        ]);

        if (!active) return;

        const profilePayload = profile?.data ?? profile;
        const usagePayload = usage?.data ?? usage;

        const level = (profilePayload as any)?.level;
        const subscriptionLevel =
          (profilePayload as any)?.current_subscription?.status === "ACTIVE"
            ? (profilePayload as any)?.current_subscription?.plan?.level
            : undefined;
        const effectivelevel = (level || subscriptionLevel || "").toUpperCase();

        const propertiesUsed = usagePayload?.propertiesUsed ?? 0;
        const propertiesProvided = usagePayload?.propertiesProvided ?? 0;
        const propertiesUnlimited =
          usagePayload?.propertiesUnlimited === true ||
          usagePayload?.propertiesUnlimited === "true";

        const remainingLimit = propertiesUnlimited
          ? 999999
          : propertiesProvided - propertiesUsed;
        const isLimitReached = !propertiesUnlimited && remainingLimit <= 0;

        let errorMessage = null;
        if (isLimitReached) {
          errorMessage =
            "You have reached your monthly limit of new property submissions for your current membership plan. Your limit will reset on the first day of next month, or you may upgrade your membership to continue submitting properties.";
        }

        setUsageLimitInfo({
          isLimitReached,
          errorMessage,
          loading: false,
        });
      } catch (err) {
        console.error("Failed to fetch limit info:", err);
        if (active) {
          setUsageLimitInfo((prev) => ({ ...prev, loading: false }));
        }
      }
    };

    fetchLimits();

    return () => {
      active = false;
    };
  }, [user?.role, userRole, alreadySaved]);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      if (!data.state && !citySearch) {
        setFetchedCities([]);
        return;
      }
      setLoadingCities(true);
      try {
        const citiesData = await getCities(
          undefined,
          undefined,
          undefined,
          citySearch || undefined,
          data.state || undefined,
          false,
          false,
          false,
          isEdit ? data.zip : undefined,
        );
        const rawCities = Array.isArray(citiesData)
          ? citiesData
          : citiesData?.data || [];
        const formatted = rawCities.map((c: any) => ({
          id: String(c.id),
          name: c.city_name || c.name,
          state_id: c.state_id ? String(c.state_id) : undefined,
          latitude: c.latitude ? String(c.latitude) : undefined,
          longitude: c.longitude ? String(c.longitude) : undefined,
        }));
        if (active) {
          setFetchedCities(formatted);
        }
      } catch (err) {
        console.error(err);
      } finally {
        if (active) {
          setLoadingCities(false);
        }
      }
    }, 300);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [citySearch, data.state]);

  const cityOptions = useMemo(() => {
    if (isEdit) {
      return fetchedCities;
    }
    if (!citySearch && fetchedCities.length === 0) {
      return cities.filter((c) => !data.state || c.state_id === data.state);
    }
    return fetchedCities;
  }, [isEdit, cities, fetchedCities, citySearch, data.state]);

  // Determine whether an alternative valid city is available
  const hasAlternativeCity = useMemo(() => {
    const candidates =
      suggestedCities.length > 0
        ? suggestedCities
        : fetchedCities.length > 0
          ? fetchedCities
          : cityOptions;

    if (!candidates || candidates.length === 0) return false;

    const uniqueCityNames = new Set(
      candidates
        .map((c: any) => (c.name || c.city_name || "").trim().toLowerCase())
        .filter(Boolean),
    );

    return uniqueCityNames.size > 1;
  }, [suggestedCities, fetchedCities, cityOptions]);

  const selectedCity = useMemo(() => {
    if (!data.city_id) return null;
    return (
      cityOptions.find((c) => c.id === data.city_id) ||
      cities.find((c) => c.id === data.city_id) ||
      null
    );
  }, [data.city_id, cityOptions, cities]);

  const propertyTypeOptions = useMemo(() => {
    if (!propertyTypes || propertyTypes.length === 0) return [];
    return propertyTypes.map((pt: any, index: number) => {
      const id = pt.id || pt.category || pt.name || `pt-${index}`;
      const rawLabel = pt.category || pt.name || pt.id || "";
      const name =
        rawLabel === "OTHER"
          ? "Other"
          : rawLabel
              .replace(/_/g, " ")
              .replace(/-/g, " ")
              .replace(/\b\w/g, (c: any) => c.toUpperCase());
      return { id, name };
    });
  }, [propertyTypes]);

  const isOtherSelected =
    data.property_type_category === "OTHER" ||
    data.property_type_id === "OTHER" ||
    data.property_type === "OTHER" ||
    !!data.other_property_type;

  const handleFormSubmit = async (e: React.FormEvent, nextStep?: string) => {
    e.preventDefault();

    if (isOtherSelected) {
      if (!data.other_property_type?.trim()) {
        toast.error("Specify other property type");
        return;
      }
    } else if (!data.property_type_id && !data.property_type) {
      toast.error("Property type is required");
      return;
    }

    if (!data.address.trim()) {
      toast.error("Address is required");
      return;
    }
    if (!data.state) {
      toast.error("State is required");
      return;
    }
    if (!data.city_id && !data.other_city) {
      toast.error("City is required");
      return;
    }

    const res = (await onSubmit(e, nextStep)) as any;
    if (res) {
      const fields = res.errorFields || res?.data?.errorFields;
      if (Array.isArray(fields) && fields.length > 0) {
        updateErrorFields(fields);
      }
    }
  };

  return (
    <div className="w-full max-w-[1170px] mx-auto space-y-[20px] md:space-y-[26px] animate-in fade-in zoom-in-95 duration-500 font-asap">
      <div className="text-center pb-[10px] md:pb-[20px]">
        <h2 className="text-[22px] md:text-[36px] font-bold text-[#1F2A44] uppercase leading-tight md:leading-[41px]">
          {isEdit ? "Edit Property" : "Enter a New Property"}
        </h2>
      </div>

      {/* Validation Error Banner */}
      {internalErrorFields.length > 0 && (
        <div className="flex items-start gap-3 p-4 md:p-5 rounded-[6px] md:rounded-[10px] border border-red-200 bg-red-50/90 text-red-800 text-[14px] md:text-[16px] font-medium leading-relaxed font-asap shadow-sm animate-in fade-in slide-in-from-top-2 duration-300">
          <svg
            className="size-5 md:size-6 text-red-500 shrink-0 mt-0.5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
          <div>
            {apiErrorMessage ||
              `The provided ${internalErrorFields.join(", ")} are invalid. Please check the highlighted fields.`}
          </div>
        </div>
      )}

      <div className="space-y-[15px] md:space-y-[28px]">
        {/* Property Type */}
        <div className="space-y-1">
          <SearchableSelect
            options={propertyTypeOptions}
            value={
              isOtherSelected
                ? "OTHER"
                : (data.property_type_id ?? data.property_type ?? "")
            }
            placeholder="Property Type"
            searchPlaceholder="Search property type..."
            emptyMessage={
              propertyTypes.length === 0
                ? "Loading..."
                : "No property type found"
            }
            disabled={isNonAdminEdit}
            triggerClassName={cn(
              triggerClass,
              isNonAdminEdit &&
                "!bg-slate-50/80 !text-slate-700 !border-slate-200 !cursor-not-allowed opacity-90",
            )}
            isError={hasFieldError("property_type")}
            onValueChange={(val) => {
              if (isNonAdminEdit) return;
              clearFieldError("property_type");
              if (val === "OTHER") {
                onChange({
                  ...data,
                  property_type_id: "OTHER",
                  property_type_category: "OTHER",
                  property_type: "OTHER",
                  other_property_type: data.other_property_type || "",
                });
              } else {
                const selected = propertyTypes.find(
                  (pt: any) =>
                    pt.id === val ||
                    pt.category === val ||
                    pt.name === val ||
                    (pt.id || pt.category || pt.name) === val,
                );
                const categoryName =
                  selected?.category || selected?.name || val;
                onChange({
                  ...data,
                  property_type_id: selected?.id || val,
                  property_type_category: categoryName,
                  property_type: selected?.id || val,
                  other_property_type: "",
                });
              }
            }}
            keyboardSelectHighlighted
          />
          {hasFieldError("property_type") && (
            <p className="text-[12px] md:text-[14px] text-red-500 font-medium font-asap mt-1 ml-1">
              Please select a valid property type
            </p>
          )}
        </div>

        {/* Other Property Type Input (Shown when Other is selected) */}
        {isOtherSelected && (
          <div className="space-y-1">
            <Input
              placeholder="Specify Other Property Type"
              required
              disabled={isNonAdminEdit}
              readOnly={isNonAdminEdit}
              tabIndex={isNonAdminEdit ? -1 : undefined}
              className={cn(
                "h-[46px] md:h-[65px] px-[20px] md:px-[29px] bg-white rounded-[6px] md:rounded-[10px] text-[14px] md:text-[20px] font-medium text-[#1F2A44] placeholder:text-[#708090]/50 font-asap transition-colors",
                hasFieldError("property_type")
                  ? "!border-red-500 md:!border-red-500 focus-visible:!border-red-500 focus-visible:!ring-red-500/20 bg-red-50/10 text-red-900 border"
                  : "border border-[rgba(112,128,144,0.2333)] md:border-[rgba(28,167,166,0.25)]",
                isNonAdminEdit &&
                  "!bg-slate-50/80 !text-slate-700 !border-slate-200 !cursor-not-allowed select-none",
              )}
              value={data.other_property_type || ""}
              aria-invalid={hasFieldError("property_type") ? "true" : undefined}
              onChange={(e) => {
                if (isNonAdminEdit) return;
                clearFieldError("property_type");
                onChange({ ...data, other_property_type: e.target.value });
              }}
            />
          </div>
        )}

        {/* Property Name */}
        <div className="space-y-1 hidden">
          <Input
            placeholder="Property Name"
            required
            className={cn(
              "h-[46px] md:h-[65px] px-[20px] md:px-[29px] bg-white rounded-[6px] md:rounded-[10px] text-[14px] md:text-[20px] font-medium text-[#1F2A44] placeholder:text-[#708090]/50 font-asap transition-colors",
              hasFieldError("property_name")
                ? "!border-red-500 md:!border-red-500 focus-visible:!border-red-500 focus-visible:!ring-red-500/20 bg-red-50/10 text-red-900 border"
                : "border border-[rgba(112,128,144,0.2333)] md:border-[rgba(28,167,166,0.25)]",
            )}
            value={data.property_name}
            aria-invalid={hasFieldError("property_name") ? "true" : undefined}
            onChange={(e) => {
              clearFieldError("property_name");
              onChange({ ...data, property_name: e.target.value });
            }}
          />
          {hasFieldError("property_name") && (
            <p className="text-[12px] md:text-[14px] text-red-500 font-medium font-asap mt-1 ml-1">
              Please enter a valid property name
            </p>
          )}
        </div>

        {/* Google Places Address Autocomplete Search */}
        <div className="space-y-1 relative">
          <label
            htmlFor="google-address-search"
            className="text-[13px] md:text-[15px] font-semibold text-[#1F2A44] flex items-center justify-between"
          >
            <span className="flex items-center gap-1.5">
              <MapPin className="size-4 text-[#1CA7A6]" />
              Search Full Property Address From Google
            </span>
            {isNonAdminEdit ? (
              <span className="text-[11px] md:text-[12px] font-medium text-[#708090] bg-slate-100 px-2 py-0.5 rounded-full flex items-center gap-1">
                Address Locked (Edit Mode)
              </span>
            ) : isAddressLocked ? (
              <span className="text-[11px] md:text-[12px] font-medium text-[#1CA7A6] bg-[#1CA7A6]/10 px-2 py-0.5 rounded-full flex items-center gap-1">
                ✓ Google Address Selected (Read-Only)
              </span>
            ) : null}
          </label>
          <div className="relative flex items-center">
            <Input
              id="google-address-search"
              ref={autocompleteInputRef}
              value={isNonAdminEdit ? data.address || searchValue : searchValue}
              onChange={(e) => {
                if (isNonAdminEdit) return;
                handleSearchChange(e);
              }}
              disabled={isNonAdminEdit}
              readOnly={isNonAdminEdit}
              tabIndex={isNonAdminEdit ? -1 : undefined}
              onFocus={() => {
                if (isNonAdminEdit) return;
                if (predictions.length > 0) {
                  setIsDropdownOpen(true);
                }
              }}
              onKeyDown={(e) => {
                if (isNonAdminEdit) return;
                if (e.key === "ArrowDown") {
                  e.preventDefault();
                  if (!isDropdownOpen && predictions.length > 0) {
                    setIsDropdownOpen(true);
                  } else if (predictions.length > 0) {
                    setHighlightedIndex((prev) =>
                      prev < predictions.length - 1 ? prev + 1 : 0,
                    );
                  }
                } else if (e.key === "ArrowUp") {
                  e.preventDefault();
                  if (predictions.length > 0) {
                    setHighlightedIndex((prev) =>
                      prev > 0 ? prev - 1 : predictions.length - 1,
                    );
                  }
                } else if (e.key === "Enter") {
                  e.preventDefault();
                  if (
                    isDropdownOpen &&
                    highlightedIndex >= 0 &&
                    predictions[highlightedIndex]
                  ) {
                    handleSelectPrediction(predictions[highlightedIndex]);
                  }
                } else if (e.key === "Escape") {
                  setIsDropdownOpen(false);
                }
              }}
              placeholder={
                isNonAdminEdit
                  ? "Address locked (Only city can be edited)"
                  : "Search property address with Google Places..."
              }
              title={
                isNonAdminEdit
                  ? "Address locked (Only city can be edited)"
                  : undefined
              }
              autoComplete="off"
              className={cn(
                "h-[46px] md:h-[65px] px-[20px] md:px-[29px] pr-[44px] md:pr-[56px] bg-white rounded-[6px] md:rounded-[10px] text-[14px] md:text-[20px] font-medium text-[#1F2A44] placeholder:text-[#708090]/50 font-asap transition-colors border border-[rgba(112,128,144,0.2333)] md:border-[rgba(28,167,166,0.25)] focus-visible:border-[#1CA7A6] focus-visible:ring-[#1CA7A6]/20",
                autocompleteError &&
                  "!border-red-500 focus-visible:!border-red-500 focus-visible:!ring-red-500/20 bg-red-50/10 text-red-900",
                isNonAdminEdit &&
                  "!bg-slate-50/80 !text-slate-700 !border-slate-200 !cursor-not-allowed select-none opacity-90",
              )}
            />
            {isLoadingPlaceDetails || isSearchingPlaces ? (
              <div className="absolute right-[14px] md:right-[20px] p-1.5 flex items-center justify-center pointer-events-none">
                <Loader2 className="size-4 md:size-5 text-[#1CA7A6] animate-spin" />
              </div>
            ) : isNonAdminEdit ? (
              <div className="absolute right-[18px] md:right-[24px] pointer-events-none">
                <Search className="size-5 md:size-6 text-slate-400 opacity-60" />
              </div>
            ) : searchValue ? (
              <button
                type="button"
                onClick={handleClearSearch}
                title="Clear address search"
                className="absolute right-[14px] md:right-[20px] p-1.5 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="size-4 md:size-5" />
              </button>
            ) : (
              <Search className="absolute right-[18px] md:right-[24px] size-5 md:size-6 text-[#1CA7A6] pointer-events-none" />
            )}
          </div>

          {/* Autocomplete Predictions Dropdown */}
          {!isNonAdminEdit && isDropdownOpen && predictions.length > 0 && (
            <div
              ref={dropdownContainerRef}
              className="absolute z-50 left-0 right-0 top-[calc(100%+6px)] bg-white rounded-[8px] md:rounded-[10px] border border-[rgba(28,167,166,0.3)] shadow-xl max-h-[300px] md:max-h-[380px] overflow-y-auto divide-y divide-slate-100"
            >
              {predictions.map((p, idx) => {
                const isSelected = idx === highlightedIndex;
                return (
                  <button
                    key={p.place_id || idx}
                    type="button"
                    onClick={() => handleSelectPrediction(p)}
                    onMouseEnter={() => setHighlightedIndex(idx)}
                    className={cn(
                      "w-full text-left px-3.5 md:px-4 py-2.5 md:py-3 flex items-center gap-2.5 md:gap-3 transition-colors cursor-pointer font-asap",
                      isSelected
                        ? "bg-[#1CA7A6]/10 text-[#1CA7A6]"
                        : "hover:bg-slate-50 text-[#1F2A44]",
                    )}
                  >
                    <MapPin className="size-4 md:size-4.5 text-[#1CA7A6] shrink-0" />
                    <div className="flex-1 min-w-0 truncate text-[14px] md:text-[16px] leading-normal">
                      <span className="font-semibold text-[#1F2A44]">
                        {p.main_text || p.description}
                      </span>
                      {p.secondary_text && (
                        <span className="text-[#708090] font-normal text-[13px] md:text-[15px] ml-2">
                          {p.secondary_text}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
              <div className="px-3.5 md:px-4 py-2 bg-slate-50/80 flex items-center justify-end">
                <span className="text-[11px] md:text-[12px] text-slate-400 font-medium">
                  powered by{" "}
                  <span className="font-semibold tracking-tight">
                    <span className="text-[#4285F4]">G</span>
                    <span className="text-[#EA4335]">o</span>
                    <span className="text-[#FBBC05]">o</span>
                    <span className="text-[#4285F4]">g</span>
                    <span className="text-[#34A853]">l</span>
                    <span className="text-[#EA4335]">e</span>
                  </span>
                </span>
              </div>
            </div>
          )}

          {autocompleteError && (
            <p className="text-[12px] md:text-[14px] text-red-500 font-medium font-asap mt-1 ml-1 flex items-center gap-1.5">
              <AlertCircle className="size-3.5 md:size-4 shrink-0" />
              {autocompleteError}
            </p>
          )}
        </div>

        {/* Suggested Cities Bullet Selection */}
        {suggestedCities.length > 0 && (
          <div className="space-y-1.5 animate-in fade-in duration-300">
            <div className="text-[12px] sm:text-[13px] md:text-[15px] font-semibold text-[#1F2A44] flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-2">
              <span className="flex items-center gap-1.5 leading-tight">
                <MapPin className="size-3.5 sm:size-4 text-[#1CA7A6] shrink-0" />
                <span>
                  {data.zip
                    ? `The inputted ZIP code (${data.zip}) is in these cities:`
                    : "The selected address ZIP code is in these cities:"}
                  <span className="text-red-500 ml-0.5">*</span>
                </span>
              </span>
              {data.city && (
                <span className="self-start sm:self-auto text-[10px] sm:text-[11px] md:text-[12px] font-medium text-[#1CA7A6] bg-[#1CA7A6]/10 px-2 py-0.5 rounded-full whitespace-nowrap">
                  Selected: {toTitleCase(data.city)}
                </span>
              )}
            </div>
            <div
              className={cn(
                "p-3 sm:px-[16px] md:px-[24px] sm:py-2.5 bg-white rounded-[8px] md:rounded-[10px] border transition-colors flex flex-wrap gap-x-4 sm:gap-x-6 gap-y-2 sm:gap-y-2.5 items-center min-h-[44px] md:min-h-[60px]",
                hasFieldError("city")
                  ? "!border-red-500 focus-visible:!ring-red-500/20 bg-red-50/10"
                  : "border-[rgba(112,128,144,0.2333)] md:border-[rgba(28,167,166,0.25)]",
              )}
            >
              {suggestedCities.map((c) => {
                const isSelected =
                  data.city_id === String(c.id) ||
                  (Boolean(data.city) &&
                    data.city.trim().toLowerCase() ===
                      c.name.trim().toLowerCase());
                return (
                  <button
                    type="button"
                    key={c.id}
                    onClick={() => {
                      handleCitySelection(String(c.id), c.name);
                    }}
                    className="flex items-center gap-2 sm:gap-2.5 cursor-pointer group select-none py-1.5 sm:py-1 bg-transparent border-0 text-left p-0 touch-manipulation active:opacity-80"
                  >
                    <div
                      className={cn(
                        "size-[18px] md:size-[22px] rounded-full border border-[rgba(112,128,144,0.4333)] md:border-[rgba(112,128,144,0.3)] flex items-center justify-center transition-all bg-white group-hover:border-[#1CA7A6] shrink-0",
                        isSelected && "border-[#1CA7A6]",
                      )}
                    >
                      {isSelected && (
                        <div className="size-[10px] md:size-[12px] rounded-full bg-[#1CA7A6]" />
                      )}
                    </div>
                    <span
                      className={cn(
                        "text-[13px] sm:text-[15px] md:text-[18px] font-medium font-asap transition-colors whitespace-nowrap",
                        isSelected
                          ? "text-[#1CA7A6] font-semibold"
                          : "text-[#1F2A44] group-hover:text-[#1CA7A6]",
                      )}
                    >
                      {toTitleCase(c.name)}
                    </span>
                  </button>
                );
              })}
            </div>
            {hasFieldError("city") && (
              <p className="text-[12px] md:text-[14px] text-red-500 font-medium font-asap mt-1 ml-1 flex items-center gap-1.5">
                <AlertCircle className="size-3.5 shrink-0" />
                Please select a valid city
              </p>
            )}
          </div>
        )}

        <label
          htmlFor="google-address-search"
          className="text-[13px] md:text-[15px] font-semibold text-[#1F2A44] flex items-center justify-between"
        >
          <span className="flex items-center gap-1.5">
            <MapPin className="size-4 text-[#1CA7A6]" />
            Property Address
          </span>
        </label>

        {/* Address 1 */}
        <div className="space-y-1">
          <Input
            placeholder={
              isAddressLocked || isNonAdminEdit
                ? "Address 1"
                : "Address 1 (Search and select address above)"
            }
            required
            readOnly={isAddressLocked || isNonAdminEdit}
            tabIndex={isAddressLocked || isNonAdminEdit ? -1 : undefined}
            title={
              isNonAdminEdit
                ? "Address locked (Only city can be edited)"
                : isAddressLocked
                  ? "Address is populated from Google Places search. Use search above to change."
                  : undefined
            }
            onClick={() => {
              if (isNonAdminEdit || canManuallyEditAddress) return;

              if (!data.address) {
                autocompleteInputRef.current?.focus();
              }
            }}
            className={cn(
              "h-[46px] md:h-[65px] px-[20px] md:px-[29px] bg-white rounded-[6px] md:rounded-[10px] text-[14px] md:text-[20px] font-medium text-[#1F2A44] placeholder:text-[#708090]/50 font-asap transition-colors",
              hasFieldError("address")
                ? "!border-red-500 md:!border-red-500 focus-visible:!border-red-500 focus-visible:!ring-red-500/20 bg-red-50/10 text-red-900 border"
                : "border border-[rgba(112,128,144,0.2333)] md:border-[rgba(28,167,166,0.25)]",
              (isAddressLocked || isNonAdminEdit) &&
                "!bg-slate-50/80 !text-slate-700 !border-slate-200 !cursor-not-allowed select-none",
            )}
            value={data.address}
            aria-invalid={hasFieldError("address") ? "true" : undefined}
            onChange={(e) => {
              if (isAddressLocked || isNonAdminEdit) return;
              clearFieldError("address");
              onChange({ ...data, address: e.target.value });
            }}
          />
          {hasFieldError("address") && (
            <p className="text-[12px] md:text-[14px] text-red-500 font-medium font-asap mt-1 ml-1">
              Please provide a valid address
            </p>
          )}
        </div>

        {/* Address 2 */}
        <div className="space-y-1">
          <Input
            placeholder={
              isNonAdminEdit
                ? "Address 2 locked"
                : isAddress2Supported === false
                  ? "Address 2 not required for this property"
                  : "Address 2 (e.g., Apt, Suite, Unit - optional)"
            }
            disabled={isNonAdminEdit || isAddress2Supported === false}
            title={
              isNonAdminEdit
                ? "Address locked (Only city can be edited)"
                : isAddress2Supported === false
                  ? "Address 2 is not supported for this property address."
                  : undefined
            }
            className={cn(
              "h-[46px] md:h-[65px] px-[20px] md:px-[29px] bg-white rounded-[6px] md:rounded-[10px] text-[14px] md:text-[20px] font-medium text-[#1F2A44] placeholder:text-[#708090]/50 font-asap transition-colors",
              hasFieldError("address2") && isAddress2Supported !== false
                ? "!border-red-500 md:!border-red-500 focus-visible:!border-red-500 focus-visible:!ring-red-500/20 bg-red-50/10 text-red-900 border"
                : "border border-[rgba(112,128,144,0.2333)] md:border-[rgba(28,167,166,0.25)]",
              isAddress2Supported === false && "hidden",
              isNonAdminEdit &&
                "!bg-slate-50/80 !text-slate-700 !border-slate-200 !cursor-not-allowed select-none",
            )}
            value={isAddress2Supported === false ? "" : data.address2 || ""}
            aria-invalid={
              hasFieldError("address2") && isAddress2Supported !== false
                ? "true"
                : undefined
            }
            onChange={(e) => {
              if (isNonAdminEdit || isAddress2Supported === false) return;
              clearFieldError("address2");
              setAddress2Message(null);
              onChange({ ...data, address2: e.target.value });
            }}
          />
          {hasFieldError("address2") && isAddress2Supported !== false && (
            <p className="text-[12px] md:text-[14px] text-red-500 font-medium font-asap mt-1 ml-1">
              {address2Message || "Please provide a valid address line 2"}
            </p>
          )}
          {isAddress2Supported === false && (
            <p className="text-[12px] md:text-[13px] text-slate-400 font-normal font-asap mt-1 ml-1">
              Address 2 is not required for this property address.
            </p>
          )}
        </div>

        <div className="grid md:grid-cols-2 gap-[10px] md:gap-[19.8px]">
          {/* State */}
          <div className="space-y-1">
            <SearchableSelect
              options={states.map((s) => ({ id: s.id, name: s.name }))}
              value={data.state || data.state_id || ""}
              displayValueFallback={data.state_name}
              placeholder="State"
              searchPlaceholder="Search state..."
              disabled={isAddressLocked || isNonAdminEdit}
              triggerClassName={cn(
                triggerClass,
                (isAddressLocked || isNonAdminEdit) &&
                  "!bg-slate-50/80 !text-slate-700 !border-slate-200 !cursor-not-allowed opacity-90",
              )}
              isError={hasFieldError("state")}
              onValueChange={(val) => {
                if (isAddressLocked || isNonAdminEdit) return;
                clearFieldError("state");
                setCitySearch("");
                setSuggestedCities([]);
                setFetchedCities([]);
                onChange({
                  ...data,
                  state: val,
                  state_id: val,
                  city_id: "",
                  city: "",
                  other_city: "",
                });
              }}
            />
            {hasFieldError("state") && (
              <p className="text-[12px] md:text-[14px] text-red-500 font-medium font-asap mt-1 ml-1">
                Please select a valid state
              </p>
            )}
          </div>

          {/* City */}
          <div className="space-y-1">
            <SearchableSelect
              options={cityOptions.map((c) => ({ id: c.id, name: c.name }))}
              value={
                data.other_city
                  ? `__custom__:${data.other_city}`
                  : data.city_id || ""
              }
              displayValueFallback={data.city}
              disabled={isCitySelectDisabled}
              triggerClassName={cn(
                triggerClass,
                isCitySelectDisabled &&
                  "!bg-slate-50/80 !text-slate-700 !border-slate-200 !cursor-not-allowed opacity-90",
              )}
              isError={hasFieldError("city")}
              onValueChange={(val) => {
                if (isCitySelectDisabled) return;

                if (val.startsWith("__custom__:")) {
                  const customName = val.slice("__custom__:".length);
                  handleCitySelection("", customName);
                } else {
                  const selectedCity =
                    cities.find((c) => c.id === val) ||
                    fetchedCities.find((c) => c.id === val);

                  handleCitySelection(val, selectedCity?.name || "");
                }
              }}
              placeholder="City"
              searchPlaceholder={
                !data.state && !data.state_id
                  ? "Select state first..."
                  : "Search city..."
              }
              emptyMessage={
                !data.state && !data.state_id
                  ? "Please select a state first"
                  : isEdit || Boolean(data.zip)
                    ? "Either the ZIP code is invalid or the ZIP code has only 1 city."
                    : "No cities found"
              }
              loading={loadingCities}
              allowCustom
              searchValue={citySearch}
              onSearchValueChange={setCitySearch}
            />
            {hasFieldError("city") && (
              <p className="text-[12px] md:text-[14px] text-red-500 font-medium font-asap mt-1 ml-1">
                Please select a valid city
              </p>
            )}
          </div>
        </div>

        {/* Zip Code */}
        <div className="space-y-1">
          <Input
            placeholder="Zip Code"
            required
            inputMode="numeric"
            readOnly={isAddressLocked || isNonAdminEdit}
            tabIndex={isAddressLocked || isNonAdminEdit ? -1 : undefined}
            title={
              isNonAdminEdit
                ? "Address locked (Only city can be edited)"
                : isAddressLocked
                  ? "Zip Code is populated from Google Places search. Use search above to change."
                  : undefined
            }
            onClick={() => {
              if (isNonAdminEdit || canManuallyEditAddress) return;
              if (!data.address) {
                autocompleteInputRef.current?.focus();
              }
            }}
            className={cn(
              "h-11.5 md:h-16.25 px-5 md:px-7.25 bg-white rounded-[6px] md:rounded-[10px] text-[14px] md:text-[20px] font-medium text-[#1F2A44] placeholder:text-[#708090]/50 font-asap transition-colors",
              hasFieldError("zip")
                ? "!border-red-500 md:!border-red-500 focus-visible:!border-red-500 focus-visible:!ring-red-500/20 bg-red-50/10 text-red-900 border"
                : "border border-[rgba(112,128,144,0.2333)] md:border-[rgba(28,167,166,0.25)]",
              (isAddressLocked || isNonAdminEdit) &&
                "!bg-slate-50/80 !text-slate-700 !border-slate-200 !cursor-not-allowed select-none",
            )}
            value={data.zip}
            aria-invalid={hasFieldError("zip") ? "true" : undefined}
            onChange={(e) => {
              if (isAddressLocked || isNonAdminEdit) return;
              clearFieldError("zip");
              const val = e.target.value;
              onChange({ ...data, zip: val });
            }}
          />
          {hasFieldError("zip") && (
            <p className="text-[12px] md:text-[14px] text-red-500 font-medium font-asap mt-1 ml-1">
              Please enter a valid zip code
            </p>
          )}
        </div>

        {/* Property Owner */}
        <div className="w-full space-y-1">
          <SearchableSelect
            options={[
              { id: "__none__", name: "None" },
              ...propertyOwners.map((owner) => ({
                id: owner.id,
                name:
                  owner.email ||
                  `${owner.first_name || ""} ${owner.last_name || ""}`.trim() ||
                  owner.id,
              })),
            ]}
            value={data.property_owner_id || ""}
            isError={
              hasFieldError("property_owner_id") ||
              hasFieldError("property_owner")
            }
            onValueChange={(val) => {
              if (isNonAdminEdit) return;
              clearFieldError("property_owner_id");
              clearFieldError("property_owner");
              onChange({
                ...data,
                property_owner_id: !val || val === "__none__" ? null : val,
              });
            }}
            placeholder="Property Owner"
            searchPlaceholder="Search property owner..."
            disabled={isNonAdminEdit}
            triggerClassName={cn(
              triggerClass,
              isNonAdminEdit &&
                "!bg-slate-50/80 !text-slate-700 !border-slate-200 !cursor-not-allowed opacity-90",
            )}
            keyboardSelectHighlighted
          />
          {(hasFieldError("property_owner_id") ||
            hasFieldError("property_owner")) && (
            <p className="text-[12px] md:text-[14px] text-red-500 font-medium font-asap mt-1 ml-1">
              Please select a valid property owner
            </p>
          )}
        </div>
        <div className={cn("space-y-3.75 md:space-y-5 ", !isEdit && "hidden")}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <span className="text-[12px] md:text-[14px] font-mono text-[#708090] bg-white px-4 py-2 rounded-[6px] border border-slate-200/60 shadow-sm flex items-center gap-2">
              <MapPin className="size-[16px] md:size-[18px] text-[#1CA7A6]" />
              Pin Coordinates:{" "}
              {data.latitude != null && data.longitude != null
                ? `${data.latitude}, ${data.longitude}`
                : "Not set"}
            </span>
          </div>
        </div>
      </div>

      <div className="space-y-[15px] md:space-y-[17px] pt-[15px] md:pt-[23px]">
        {usageLimitInfo.errorMessage && !alreadySaved && (
          <div className="flex items-start gap-3 p-4 md:p-5 rounded-[6px] md:rounded-[10px] border border-red-100 bg-red-50/80 text-red-800 text-[14px] md:text-[16px] font-medium leading-relaxed font-asap shadow-sm">
            <svg
              className="size-5 md:size-6 text-red-500 shrink-0 mt-0.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
            <div>{usageLimitInfo.errorMessage}</div>
          </div>
        )}

        <Button
          type="button"
          disabled={
            loading ||
            usageLimitInfo.loading ||
            (!!usageLimitInfo.errorMessage && !alreadySaved)
          }
          onClick={(e) => handleFormSubmit(e, "SAVE")}
          className="w-full h-[52px] md:h-[77px] border border-[#1CA7A6] bg-white text-[#1CA7A6] hover:bg-[#1CA7A6]/5 disabled:opacity-50 disabled:cursor-not-allowed font-bold rounded-[10px] text-[20px] md:text-[30px] font-asap shadow-none"
        >
          {loading ? "Saving..." : alreadySaved ? "Saved ✓" : "Save"}
        </Button>

        <Button
          type="button"
          disabled={
            loading ||
            usageLimitInfo.loading ||
            (!!usageLimitInfo.errorMessage && !alreadySaved)
          }
          onClick={(e) => handleFormSubmit(e, "IMAGES")}
          className="w-full h-[52px] md:h-[77px] border border-[#1F2A44] bg-white text-[#1F2A44] hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed font-bold rounded-[6px] text-[20px] md:text-[30px] flex items-center justify-center gap-4 font-asap shadow-none"
        >
          {hasSavedImages && !isEdit ? (
            <>
              <Eye className="size-[20px] md:size-[28px] text-[#1F2A44]" />
              View Images
            </>
          ) : (
            <>
              <div className="size-[20px] md:size-[28px] rounded-full border border-[#1F2A44] flex items-center justify-center">
                <span className="text-[14px] md:text-[20px] mt-[-2px]">+</span>
              </div>
              Upload Images
            </>
          )}
        </Button>
      </div>

      <div className="hidden md:flex justify-center pt-8 md:pt-[100px]">
        <button
          type="button"
          onClick={onBack}
          className="flex cursor-pointer items-center gap-[21px] text-[14px] md:text-[18px] font-bold text-[#1CA7A6] uppercase tracking-normal hover:opacity-80 transition-opacity font-asap"
        >
          <div className="size-[26px] md:size-[32px] rounded-full bg-[rgba(28,167,166,0.25)] flex items-center justify-center">
            <ChevronLeft className="size-4 md:size-5" />
          </div>
          Back
        </button>
      </div>

      <MapDialog
        isOpen={isMapPopupOpen}
        onClose={() => setIsMapPopupOpen(false)}
        latitude={data.latitude}
        longitude={data.longitude}
        cityId={data.city_id}
        stateId={data.state || data.state_id}
        cityLat={selectedCity?.latitude ? Number(selectedCity.latitude) : null}
        cityLng={
          selectedCity?.longitude ? Number(selectedCity.longitude) : null
        }
        addressString={
          data.address
            ? formatFullAddress(data, states, [...cities, ...fetchedCities])
            : undefined
        }
        onSave={(lat, lng) =>
          onChange({ ...data, latitude: lat, longitude: lng })
        }
      />

      <ExistingPropertyDialog
        open={isExistingPropertyModalOpen}
        flags={placeFlags}
        existingProperties={existingProperties}
        selectedProperty={selectedPlaceDetails}
        isEdit={isEdit}
        isAdmin={isAdmin}
        hasAlternativeCity={hasAlternativeCity}
        onCancel={() => {
          setIsExistingPropertyModalOpen(false);
        }}
        onKeep={() => {
          setIsExistingPropertyModalOpen(false);
        }}
      />
    </div>
  );
}
