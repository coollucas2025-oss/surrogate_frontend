"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import ProfileCard from "@/components/common/cards/ProfileCard";
import Select from "react-select";
import { reactSelectStyle, cn } from "@/lib/utils";
import { IoSearchSharp } from "react-icons/io5";
import { MdOutlineFilterList } from "react-icons/md";
import { IoCloseSharp } from "react-icons/io5";
import { useDebounce } from "use-debounce";
import queryString from "query-string";
import Button from "@/components/ui/button";
import Input from "@/components/ui/input";
import { State } from "country-state-city";
import { parseAsString, useQueryState } from "nuqs";
import {
  usCanadaCountryOptions,
  surrogacyTypeOption,
  relationshipOptions,
  surrogacyTypeMap,
  whenPlanMap,
  whenPlanOption,
  whetherOption,
  whetherMap,
} from "@/data/data";
import { IoMdClose } from "react-icons/io";
import { useToggleFavorite } from "@/api/favorites";
import CountryFlag from "@/components/common/country-flag";
import { useInfiniteParents } from "@/api/parents";
import { Skeleton } from "@/components/ui/skeleton";

const SORT_OPTIONS = [
  { label: "Recently Joined", value: "recently_joined" }, // Sort by createdAt (newest first)
  { label: "Last Active", value: "last_active" }, // Sort by lastLogin (most recently active first)
];

export default function ParentsIndex() {
  const toggleFavoriteMutation = useToggleFavorite();

  const [search, setSearch] = useQueryState("search", parseAsString);
  const [sort, setSort] = useQueryState("sort", parseAsString.withDefault("recently_joined"));
  const [limit] = useState(15);
  const [countryQuery, setCountryQuery] = useQueryState("country", parseAsString);
  const [stateQuery, setStateQuery] = useQueryState("state", parseAsString);
  const [surrogacyTypeQuery, setSurrogacyTypeQuery] = useQueryState("surrogacyType", parseAsString);

  const [workingWithAgencyQuery, setWorkingWithAgencyQuery] = useQueryState(
    "workingWithAgency",
    parseAsString
  );
  const [whenToStartQuery, setWhenToStartQuery] = useQueryState("whenToStart", parseAsString);
  const [relationshipStatusQuery, setRelationshipStatusQuery] = useQueryState(
    "relationshipStatus",
    parseAsString
  );
  const [isFirstJourneyQuery, setIsFirstJourneyQuery] = useQueryState(
    "isFirstJourney",
    parseAsString
  );
  const [agencyRepresentedQuery, setAgencyRepresentedQuery] = useQueryState(
    "agencyRepresented",
    parseAsString
  );
  const [surrogateLocationQuery, setSurrogateLocationQuery] = useQueryState(
    "surrogateLocation",
    parseAsString
  );

  const [isOpened, setIsOpened] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isClient, setIsClient] = useState(false);
  const [windowWidth, setWindowWidth] = useState(0);

  const [country, setCountry] = useState(null);
  const [state, setState] = useState(null);
  const [surrogacyType, setSurrogacyType] = useState(null);
  const [workingWithAgency, setWorkingWithAgency] = useState(null);
  const [whenToStart, setWhenToStart] = useState(null);
  const [relationshipStatus, setRelationshipStatus] = useState(null);
  const [isFirstJourney, setIsFirstJourney] = useState(null);
  const [agencyRepresented, setAgencyRepresented] = useState(null);
  const [surrogateLocation, setSurrogateLocation] = useState(null);

  const urlParams = {
    search: search || "",
    sortOrder: sort,
    limit: limit,
    country: countryQuery || "",
    state: stateQuery || "",
    surrogacyType: surrogacyTypeQuery || "",
    workingWithAgency: workingWithAgencyQuery !== undefined ? workingWithAgencyQuery : null,
    whenToStart: whenToStartQuery || "",
    relationshipStatus: relationshipStatusQuery || "",
    isFirstJourney: isFirstJourneyQuery !== undefined ? isFirstJourneyQuery : null,
    agencyRepresented: agencyRepresentedQuery !== undefined ? agencyRepresentedQuery : null,
    surrogateLocation: surrogateLocationQuery || "",
  };

  const urlString = queryString.stringify(urlParams, { skipNull: true, skipEmptyString: true });

  const [debouncedUrlString] = useDebounce(urlString, 300);

  // Set up infinite query
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading, error } =
    useInfiniteParents(debouncedUrlString);

  // Intersection Observer for infinite scrolling
  const observerRef = useRef(null);
  const lastParentRef = useCallback(
    (node) => {
      if (isLoading || isFetchingNextPage) return;

      if (observerRef.current) observerRef.current.disconnect();

      observerRef.current = new IntersectionObserver(
        (entries) => {
          if (entries[0].isIntersecting && hasNextPage) {
            fetchNextPage();
          }
        },
        { threshold: 1.0, rootMargin: "300px" }
      );

      if (node) observerRef.current.observe(node);
    },
    [isLoading, isFetchingNextPage, hasNextPage, fetchNextPage]
  );

  // Extract flat list of parents from infinite query pages
  const parents = data?.pages.flatMap((page) => page?.data?.parents || []) || [];
  // const parents = (data?.pages.flatMap((page) => page?.data?.parents || []) || []).reverse();


  const states = State.getStatesOfCountry(country?.isoCode).map((state) => ({
    label: state.name,
    value: state.name,
  }));

  const handleSortChange = (option) => {
    setSort(option.value);
  };

  const handleSearchChange = (e) => {
    setSearch(e.target.value);
  };

  const clearFilterHandler = () => {
    setSearch(null);
    setCountry(null);
    setState(null);
    setSurrogacyType(null);
    setWorkingWithAgency(null);
    setWhenToStart(null);
    setRelationshipStatus(null);
    setIsFirstJourney(null);
    setAgencyRepresented(null);
    setSurrogateLocation(null);
  };

  const clearAllAppliedFilters = () => {
    setSort("recently_joined"); // Reset to "Recently Joined" default
    setCountryQuery(null);
    setStateQuery(null);
    setSurrogacyTypeQuery(null);
    setWorkingWithAgencyQuery(null);
    setWhenToStartQuery(null);
    setRelationshipStatusQuery(null);
    setIsFirstJourneyQuery(null);
    setAgencyRepresentedQuery(null);
    setSurrogateLocationQuery(null);

    clearFilterHandler();
  };

  const removeFilter = (filterName) => {
    switch (filterName) {
      case "search":
        setSearch(null);
        break;
      case "country":
        setCountryQuery(null);
        setCountry(null);
        setStateQuery(null);
        setState(null);
        break;
      case "state":
        setStateQuery(null);
        setState(null);
        break;
      case "surrogacyType":
        setSurrogacyTypeQuery(null);
        setSurrogacyType(null);
        break;
      case "workingWithAgency":
        setWorkingWithAgencyQuery(null);
        setWorkingWithAgency(null);
        break;
      case "whenToStart":
        setWhenToStartQuery(null);
        setWhenToStart(null);
        break;
      case "relationshipStatus":
        setRelationshipStatusQuery(null);
        setRelationshipStatus(null);
        break;
      case "isFirstJourney":
        setIsFirstJourneyQuery(null);
        setIsFirstJourney(null);
        break;
      case "agencyRepresented":
        setAgencyRepresentedQuery(null);
        setAgencyRepresented(null);
        break;
      case "surrogateLocation":
        setSurrogateLocationQuery(null);
        setSurrogateLocation(null);
        break;
      default:
        break;
    }
  };

  const getFilterLabel = (filterName, value) => {
    switch (filterName) {
      case "search":
        return value;
      case "country":
        return `${usCanadaCountryOptions.find((c) => c.value === value)?.label || value}`;
      case "state":
        return `${states.find((s) => s.value === value)?.label || value}`;
      case "surrogacyType":
        return `${surrogacyTypeMap[value] || value}`;
      case "workingWithAgency":
        return `${whetherMap[value] || value}`;
      case "whenToStart":
        return `${whenPlanMap[value] || value}`;
      case "relationshipStatus":
        return `${relationshipOptions.find((r) => r.value === value)?.label || value}`;
      case "isFirstJourney":
        return `${whetherMap[value] || value}`;
      case "agencyRepresented":
        return `${whetherMap[value] || value}`;
      case "surrogateLocation":
        return `Surrogate Location: ${usCanadaCountryOptions.find((c) => c.value === value)?.label || value
          }`;
      default:
        return value;
    }
  };

  const hasActiveFilters =
    search ||
    countryQuery ||
    stateQuery ||
    surrogacyTypeQuery ||
    workingWithAgencyQuery ||
    whenToStartQuery ||
    relationshipStatusQuery ||
    isFirstJourneyQuery ||
    agencyRepresentedQuery ||
    surrogateLocationQuery;

  const applyHandler = () => {
    setCountryQuery(country?.value || null);
    setStateQuery(state?.value || null);
    setSurrogacyTypeQuery(surrogacyType?.value || null);
    setWorkingWithAgencyQuery(
      workingWithAgency === null ? null : workingWithAgency ? "true" : "false"
    );
    setWhenToStartQuery(whenToStart?.value || null);
    setRelationshipStatusQuery(relationshipStatus?.value || null);
    setIsFirstJourneyQuery(isFirstJourney === null ? null : isFirstJourney ? "true" : "false");
    setAgencyRepresentedQuery(
      agencyRepresented?.value === undefined ? null : agencyRepresented?.value ? "true" : "false"
    );
    setSurrogateLocationQuery(surrogateLocation?.value || null);

    closeFilters();
  };

  const closeFilters = () => {
    setIsOpened(false);
    setIsModalOpen(false);
  };

  useEffect(() => {
    if (countryQuery) {
      const foundCountry = usCanadaCountryOptions.find((c) => c.value === countryQuery);
      if (foundCountry) setCountry(foundCountry);
    }

    if (stateQuery && country) {
      const foundState = states.find((s) => s.value === stateQuery);
      if (foundState) setState(foundState);
    }

    if (surrogacyTypeQuery) {
      const foundType = surrogacyTypeOption.find((t) => t.value === surrogacyTypeQuery);
      if (foundType) setSurrogacyType(foundType);
    }

    if (workingWithAgencyQuery === "true") {
      setWorkingWithAgency(true);
    } else if (workingWithAgencyQuery === "false") {
      setWorkingWithAgency(false);
    }

    if (whenToStartQuery) {
      const foundWhen = whenPlanOption.find((w) => w.value === whenToStartQuery);
      if (foundWhen) setWhenToStart(foundWhen);
    }

    if (relationshipStatusQuery) {
      const foundStatus = relationshipOptions.find((r) => r.value === relationshipStatusQuery);
      if (foundStatus) setRelationshipStatus(foundStatus);
    }

    if (isFirstJourneyQuery === "true") {
      setIsFirstJourney(true);
    } else if (isFirstJourneyQuery === "false") {
      setIsFirstJourney(false);
    }

    if (agencyRepresentedQuery === "true") {
      setAgencyRepresented(whetherOption.find((o) => o.value === true));
    } else if (agencyRepresentedQuery === "false") {
      setAgencyRepresented(whetherOption.find((o) => o.value === false));
    }

    if (surrogateLocationQuery) {
      setSurrogateLocation(surrogateLocationQuery);
    }

    setIsClient(true);

    const handleResize = () => {
      setWindowWidth(window.innerWidth);
    };

    handleResize();

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (isModalOpen || isOpened) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }

    return () => {
      document.body.style.overflow = "auto";
    };
  }, [isModalOpen, isOpened]);

  if (!isClient) return null;
  const openFilters = () => {
    if (windowWidth < 768) {
      setIsOpened(true);
    } else {
      setIsModalOpen(true);
    }
  };

  const handleFavoriteToggle = async (profileId) => {
    toggleFavoriteMutation.mutate({
      favoritedId: profileId,
    });
  };

  return (
    <section className="pt-5 pb-6 md:pt-5 md:pb-12 mt-[60px] md:mt-[120px]">
      <div className="container overflow-x-hidden">
        <div className="pace-y-6 md:space-y-8 mb-8 md:mb-14">
          <h1 className="text-dark-teal text-4xl md:text-5xl font-cab leading-[120%] font-semibold">Intended Parents</h1>
        </div>

        {/* Active Filters */}
        {hasActiveFilters && (
          <div className="flex flex-wrap items-center gap-2 mb-5 max-w-full overflow-hidden">
            <span className="text-dark-teal font-medium mr-2">Active Filters:</span>

            {search && (
              <Button
                variant="outline"
                className="flex items-center gap-1 py-1 px-3 text-sm text-truncate"
                onClick={() => removeFilter("search")}
              >
                <span className="truncate">{getFilterLabel("search", search)}</span>
                <IoMdClose className="text-coral-red ml-1 flex-shrink-0" />
              </Button>
            )}

            {countryQuery && (
              <Button
                variant="outline"
                className="flex items-center gap-1 py-1 px-3 text-sm text-truncate"
                onClick={() => removeFilter("country")}
              >
                <span className="truncate">{getFilterLabel("country", countryQuery)}</span>
                <IoMdClose className="text-coral-red ml-1 flex-shrink-0" />
              </Button>
            )}

            {stateQuery && (
              <Button
                variant="outline"
                className="flex items-center gap-1 py-1 px-3 text-sm text-truncate"
                onClick={() => removeFilter("state")}
              >
                <span className="truncate">{getFilterLabel("state", stateQuery)}</span>
                <IoMdClose className="text-coral-red ml-1 flex-shrink-0" />
              </Button>
            )}

            {surrogacyTypeQuery && (
              <Button
                variant="outline"
                className="flex items-center gap-1 py-1 px-3 text-sm text-truncate"
                onClick={() => removeFilter("surrogacyType")}
              >
                <span className="truncate">
                  {getFilterLabel("surrogacyType", surrogacyTypeQuery)}
                </span>
                <IoMdClose className="text-coral-red ml-1 flex-shrink-0" />
              </Button>
            )}

            {workingWithAgencyQuery && (
              <Button
                variant="outline"
                className="flex items-center gap-1 py-1 px-3 text-sm text-truncate"
                onClick={() => removeFilter("workingWithAgency")}
              >
                <span className="truncate">
                  {getFilterLabel("workingWithAgency", workingWithAgencyQuery)}
                </span>
                <IoMdClose className="text-coral-red ml-1 flex-shrink-0" />
              </Button>
            )}

            {whenToStartQuery && (
              <Button
                variant="outline"
                className="flex items-center gap-1 py-1 px-3 text-sm text-truncate"
                onClick={() => removeFilter("whenToStart")}
              >
                <span className="truncate">{getFilterLabel("whenToStart", whenToStartQuery)}</span>
                <IoMdClose className="text-coral-red ml-1 flex-shrink-0" />
              </Button>
            )}

            {relationshipStatusQuery && (
              <Button
                variant="outline"
                className="flex items-center gap-1 py-1 px-3 text-sm text-truncate"
                onClick={() => removeFilter("relationshipStatus")}
              >
                <span className="truncate">
                  {getFilterLabel("relationshipStatus", relationshipStatusQuery)}
                </span>
                <IoMdClose className="text-coral-red ml-1 flex-shrink-0" />
              </Button>
            )}

            {isFirstJourneyQuery && (
              <Button
                variant="outline"
                className="flex items-center gap-1 py-1 px-3 text-sm text-truncate"
                onClick={() => removeFilter("isFirstJourney")}
              >
                <span className="truncate">
                  {getFilterLabel("isFirstJourney", isFirstJourneyQuery)}
                </span>
                <IoMdClose className="text-coral-red ml-1 flex-shrink-0" />
              </Button>
            )}

            {agencyRepresentedQuery && (
              <Button
                variant="outline"
                className="flex items-center gap-1 py-1 px-3 text-sm text-truncate"
                onClick={() => removeFilter("agencyRepresented")}
              >
                <span className="truncate">
                  {getFilterLabel("agencyRepresented", agencyRepresentedQuery)}
                </span>
                <IoMdClose className="text-coral-red ml-1 flex-shrink-0" />
              </Button>
            )}

            {surrogateLocationQuery && (
              <Button
                variant="outline"
                className="flex items-center gap-1 py-1 px-3 text-sm text-truncate"
                onClick={() => removeFilter("surrogateLocation")}
              >
                <span className="truncate">
                  {getFilterLabel("surrogateLocation", surrogateLocationQuery)}
                </span>
                <IoMdClose className="text-coral-red ml-1 flex-shrink-0" />
              </Button>
            )}

            {hasActiveFilters && (
              <Button
                variant="danger"
                className="flex items-center gap-1 py-1 px-3 text-sm ml-auto flex-shrink-0"
                onClick={clearAllAppliedFilters}
              >
                Clear All
                <IoMdClose className="ml-1" />
              </Button>
            )}
          </div>
        )}

        <div className="flex items-center justify-between pb-9 flex-wrap gap-3">
          <button
            type="button"
            onClick={openFilters}
            className=" px-5 border border-ui-gray-300 rounded-md flex gap-3 font-sat items-center text-dark-teal hover:bg-coral-red hover:text-white hover:border-coral-red h-[48px] transition-all duration-500 flex-shrink-0"
            aria-label="Open filters"
          >
            <span>Filters</span>
            <MdOutlineFilterList size={20} />
          </button>
          <Select
            className="flex-shrink-0 z-[12] h-[48px] font-sat border-ui-gray-300 max-w-[170px] w-full"
            options={SORT_OPTIONS}
            value={SORT_OPTIONS.find((option) => option.value === sort)}
            styles={reactSelectStyle}
            placeholder="Sort by"
            isSearchable={false}
            onChange={handleSortChange}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-5 py-4 md:py-5 overflow-hidden">
          {isLoading ? (
            // Skeleton loading cards
            Array.from({ length: 12 }).map((_, index) => (
              <div key={index} className="rounded-xl overflow-hidden shadow-lg bg-white">
                <Skeleton className="h-48 w-full" />
                <div className="p-4 space-y-3">
                  <Skeleton className="h-6 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="h-4 w-full" />
                  <div className="flex justify-between items-center">
                    <Skeleton className="h-8 w-20" />
                    <Skeleton className="h-8 w-8 rounded-full" />
                  </div>
                </div>
              </div>
            ))
          ) : error ? (
            <p className="font-sat font-medium text-lg leading-[150%]">Error loading parents</p>
          ) : parents.length === 0 ? (
            <p className="font-sat font-medium text-lg leading-[150%]">No parents found</p>
          ) : (
            parents.map((profile, index) => {
              // Apply ref to last item for infinite scrolling
              const isLastItem = index === parents.length - 1;
              return (
                <div key={`${profile.id}-${index}`}
                  ref={isLastItem ? lastParentRef : null}>
                  <ProfileCard
                    profile={profile}
                    onFavoriteToggle={() => handleFavoriteToggle(profile.id)}
                  />
                </div>
              );
            })
          )}
        </div>

        {/* Loading indicator for infinite scroll */}
        {isFetchingNextPage && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 mt-8">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={`loading-${index}`} className="rounded-xl overflow-hidden shadow-lg bg-white">
                <Skeleton className="h-48 w-full" />
                <div className="p-4 space-y-3">
                  <Skeleton className="h-6 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="h-4 w-full" />
                  <div className="flex justify-between items-center">
                    <Skeleton className="h-8 w-20" />
                    <Skeleton className="h-8 w-8 rounded-full" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Filter Modal */}
        {isModalOpen && (
          <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center">
            <div className="bg-white rounded-lg max-w-xl w-full max-h-[90vh] flex flex-col">
              <div className="flex justify-between items-center p-5 border-b sticky top-0 bg-white z-10">
                <h2 className="text-xl font-bold">Filters</h2>
                <button
                  aria-label="Close"
                  onClick={() => setIsModalOpen(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <IoCloseSharp size={24} />
                </button>
              </div>

              <div className="p-5 space-y-5 overflow-y-auto flex-grow">
                {/* Search */}
                <div className="space-y-2">
                  <label className="text-lg font-bold">
                    Search
                  </label>
                  <div className="relative">
                    <Input
                      variant="outline"
                      fieldType="text"
                      placeholder="Name, country, or state"
                      className="pl-10"
                      value={search || ""}
                      onChange={handleSearchChange}
                    />
                    <IoSearchSharp className="absolute top-1/2 left-4 -translate-y-1/2 text-ui-gray-400 text-lg" />
                  </div>
                </div>

                {/* Country */}
                <div className="space-y-2">
                  <label className="text-lg font-bold">Country</label>
                  <Select
                    value={country}
                    options={usCanadaCountryOptions}
                    styles={reactSelectStyle}
                    placeholder="Select Country"
                    onChange={setCountry}
                    formatOptionLabel={(option) => (
                      <div className="flex items-center gap-2">
                        <CountryFlag countryCode={option.isoCode} />
                        <span>{option.label}</span>
                      </div>
                    )}
                  />
                </div>

                {/* State */}
                <div className="space-y-2">
                  <label className="text-lg font-bold">State</label>
                  <Select
                    value={state}
                    options={states}
                    styles={reactSelectStyle}
                    placeholder="Select State"
                    onChange={setState}
                    isDisabled={!country}
                  />
                </div>

                {/* Type of Surrogacy */}
                <div className="space-y-2">
                  <label className="text-lg font-bold">Type of Surrogacy</label>
                  <Select
                    value={surrogacyType}
                    options={surrogacyTypeOption}
                    styles={reactSelectStyle}
                    placeholder="Select Type"
                    onChange={setSurrogacyType}
                  />
                </div>

                {/* Surrogate Location */}
                <div className="space-y-2">
                  <label className="text-lg font-bold">Surrogate Location</label>
                  <div className="relative">
                    <Select
                      value={surrogateLocation}
                      options={usCanadaCountryOptions}
                      styles={reactSelectStyle}
                      placeholder="Select Country"
                      onChange={setSurrogateLocation}
                      formatOptionLabel={(option) => (
                        <div className="flex items-center gap-2">
                          <CountryFlag countryCode={option.isoCode} />
                          <span>{option.label}</span>
                        </div>
                      )}
                    />
                  </div>
                </div>

                {/* Working with agency */}
                <div className="space-y-2">
                  <label className="text-lg font-bold">Working with an agency?</label>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setWorkingWithAgency(workingWithAgency === true ? null : true)}
                      className={`px-5 py-2 border ${workingWithAgency === true
                        ? "border-coral-red bg-coral-red text-white"
                        : "border-ui-gray-300 text-dark-teal"
                        } rounded-md`}
                    >
                      Yes
                    </button>
                    <button
                      onClick={() =>
                        setWorkingWithAgency(workingWithAgency === false ? null : false)
                      }
                      className={`px-5 py-2 border ${workingWithAgency === false
                        ? "border-coral-red bg-coral-red text-white"
                        : "border-ui-gray-300 text-dark-teal"
                        } rounded-md`}
                    >
                      No
                    </button>
                  </div>
                </div>

                {/* When to start */}
                <div className="space-y-2">
                  <label className="text-lg font-bold">
                    When do you plan to start your journey?
                  </label>
                  <Select
                    value={whenToStart}
                    options={whenPlanOption}
                    styles={reactSelectStyle}
                    placeholder="Select"
                    onChange={setWhenToStart}
                  />
                </div>

                {/* Relationship Status */}
                <div className="space-y-2">
                  <label className="text-lg font-bold">Relationship Status</label>
                  <Select
                    value={relationshipStatus}
                    options={relationshipOptions}
                    styles={reactSelectStyle}
                    placeholder="Select"
                    onChange={setRelationshipStatus}
                  />
                </div>

                {/* First surrogacy journey */}
                <div className="space-y-2">
                  <label className="text-lg font-bold">Is this your first surrogacy journey?</label>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setIsFirstJourney(isFirstJourney === true ? null : true)}
                      className={`px-5 py-2 border ${isFirstJourney === true
                        ? "border-coral-red bg-coral-red text-white"
                        : "border-ui-gray-300 text-dark-teal"
                        } rounded-md`}
                    >
                      Yes
                    </button>
                    <button
                      onClick={() => setIsFirstJourney(isFirstJourney === false ? null : false)}
                      className={`px-5 py-2 border ${isFirstJourney === false
                        ? "border-coral-red bg-coral-red text-white"
                        : "border-ui-gray-300 text-dark-teal"
                        } rounded-md`}
                    >
                      No
                    </button>
                  </div>
                </div>

                {/* Agency represented */}
                <div className="space-y-2">
                  <label className="text-lg font-bold">Agency Represented</label>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setAgencyRepresented(agencyRepresented === true ? null : true)}
                      className={`px-5 py-2 border ${agencyRepresented === true
                        ? "border-coral-red bg-coral-red text-white"
                        : "border-ui-gray-300 text-dark-teal"
                        } rounded-md`}
                    >
                      Yes
                    </button>
                    <button
                      onClick={() =>
                        setAgencyRepresented(agencyRepresented === false ? null : false)
                      }
                      className={`px-5 py-2 border ${agencyRepresented === false
                        ? "border-coral-red bg-coral-red text-white"
                        : "border-ui-gray-300 text-dark-teal"
                        } rounded-md`}
                    >
                      No
                    </button>
                  </div>
                </div>
              </div>

              <div className="p-5 border-t flex justify-between sticky bottom-0 bg-white z-10">
                <button
                  aria-label="Clear all"
                  onClick={clearFilterHandler}
                  className="text-coral-red"
                >
                  Clear all
                </button>
                <Button
                  aria-label="Apply"
                  onClick={applyHandler}
                  variant="danger"
                  className="w-auto"
                >
                  Apply
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Filter Drawer */}
        <div
          className={cn(
            "fixed top-0 bottom-0 w-full bg-black/80 transition-all duration-300 z-50",
            isOpened ? "left-0" : "-left-full"
          )}
          onClick={closeFilters}
        ></div>

        <div
          className={cn(
            "fixed inset-y-0 left-0 w-full md:w-[560px] max-h-full bg-white transition-transform duration-300 z-50 overflow-hidden",
            isOpened ? "translate-x-0" : "-translate-x-full"
          )}
        >
          <button
            aria-label="Close"
            className="absolute top-5 right-5 z-[21]"
            onClick={closeFilters}
          >
            <IoCloseSharp size={25} className="text-ui-gray-400" />
          </button>
          <div className="flex flex-col h-full">
            <div className="py-5 px-6 md:px-10 border-b border-b-ui-gray-200 bg-white z-20 w-full">
              <h3 className="text-xl font-bold">Filters</h3>
            </div>
            <div className="overflow-y-auto overflow-x-hidden flex-grow px-6 md:px-10 pb-[80px]">
              {/* Search */}
              <div className="py-5 border-b border-b-ui-gray-200">
                <label className="text-lg font-black">
                  Search
                </label>
                <div className="relative">
                  <Input
                    variant="outline"
                    fieldType="text"
                    placeholder="Name, country, or state"
                    className="pl-10"
                    value={search || ""}
                    onChange={handleSearchChange}
                  />
                  <IoSearchSharp className="absolute top-1/2 left-4 -translate-y-1/2 text-ui-gray-400 text-lg" />
                </div>
              </div>

              {/* Country */}
              <div className="py-5 border-b border-b-ui-gray-200">
                <label className="text-lg font-black">Country</label>
                <Select
                  value={country}
                  options={usCanadaCountryOptions}
                  styles={reactSelectStyle}
                  placeholder="Select Country"
                  onChange={setCountry}
                  formatOptionLabel={(option) => (
                    <div className="flex items-center gap-2">
                      <CountryFlag countryCode={option.isoCode} />
                      <span>{option.label}</span>
                    </div>
                  )}
                />
              </div>

              {/* State */}
              <div className="py-5 border-b border-b-ui-gray-200">
                <label className="text-lg font-black">State</label>
                <Select
                  value={state}
                  options={states}
                  styles={reactSelectStyle}
                  placeholder="Select State"
                  onChange={setState}
                  isDisabled={!country}
                />
              </div>

              {/* Type of Surrogacy */}
              <div className="py-5 border-b border-b-ui-gray-200">
                <label className="text-lg font-black">Type of Surrogacy</label>
                <Select
                  value={surrogacyType}
                  options={surrogacyTypeOption}
                  styles={reactSelectStyle}
                  placeholder="Select Type"
                  onChange={setSurrogacyType}
                />
              </div>

              {/* Surrogate Location */}
              <div className="py-5 border-b border-b-ui-gray-200">
                <label className="text-lg font-black">Surrogate Location</label>
                <div className="relative">
                  <Select
                    value={surrogateLocation}
                    options={usCanadaCountryOptions}
                    styles={reactSelectStyle}
                    placeholder="Select Country"
                    onChange={setSurrogateLocation}
                    formatOptionLabel={(option) => (
                      <div className="flex items-center gap-2">
                        <CountryFlag countryCode={option.isoCode} />
                        <span>{option.label}</span>
                      </div>
                    )}
                  />
                </div>
              </div>

              {/* Working with agency */}
              <div className="py-5 border-b border-b-ui-gray-200">
                <label className="text-lg font-black">Working with an agency?</label>
                <div className="flex gap-2 mt-2">
                  <button
                    aria-label="Yes"
                    onClick={() => setWorkingWithAgency(workingWithAgency === true ? null : true)}
                    className={`px-5 py-2 border ${workingWithAgency === true
                      ? "border-coral-red bg-coral-red text-white"
                      : "border-ui-gray-300 text-dark-teal"
                      } rounded-md`}
                  >
                    Yes
                  </button>
                  <button
                    aria-label="No"
                    onClick={() => setWorkingWithAgency(workingWithAgency === false ? null : false)}
                    className={`px-5 py-2 border ${workingWithAgency === false
                      ? "border-coral-red bg-coral-red text-white"
                      : "border-ui-gray-300 text-dark-teal"
                      } rounded-md`}
                  >
                    No
                  </button>
                </div>
              </div>

              {/* When to start */}
              <div className="py-5 border-b border-b-ui-gray-200">
                <label className="text-lg font-black">
                  When do you plan to start your journey?
                </label>
                <Select
                  value={whenToStart}
                  options={whenPlanOption}
                  styles={reactSelectStyle}
                  placeholder="Select"
                  onChange={setWhenToStart}
                />
              </div>

              {/* Relationship Status */}
              <div className="py-5 border-b border-b-ui-gray-200">
                <label className="text-lg font-black">Relationship Status</label>
                <Select
                  value={relationshipStatus}
                  options={relationshipOptions}
                  styles={reactSelectStyle}
                  placeholder="Select"
                  onChange={setRelationshipStatus}
                />
              </div>

              {/* First surrogacy journey */}
              <div className="py-5 border-b border-b-ui-gray-200">
                <label className="text-lg font-black">Is this your first surrogacy journey?</label>
                <div className="flex gap-2 mt-2">
                  <button
                    aria-label="Yes"
                    onClick={() => setIsFirstJourney(isFirstJourney === true ? null : true)}
                    className={`px-5 py-2 border ${isFirstJourney === true
                      ? "border-coral-red bg-coral-red text-white"
                      : "border-ui-gray-300 text-dark-teal"
                      } rounded-md`}
                  >
                    Yes
                  </button>
                  <button
                    aria-label="No"
                    onClick={() => setIsFirstJourney(isFirstJourney === false ? null : false)}
                    className={`px-5 py-2 border ${isFirstJourney === false
                      ? "border-coral-red bg-coral-red text-white"
                      : "border-ui-gray-300 text-dark-teal"
                      } rounded-md`}
                  >
                    No
                  </button>
                </div>
              </div>

              {/* Agency represented */}
              <div className="py-5 border-b border-b-ui-gray-200">
                <label className="text-lg font-black">Agency Represented</label>
                <div className="flex flex-wrap gap-2 mt-2">
                  <button
                    aria-label="Yes"
                    onClick={() => setAgencyRepresented(agencyRepresented === true ? null : true)}
                    className={`px-5 py-2 border ${agencyRepresented === true
                      ? "border-coral-red bg-coral-red text-white"
                      : "border-ui-gray-300 text-dark-teal"
                      } rounded-md`}
                  >
                    Yes
                  </button>
                  <button
                    aria-label="No"
                    onClick={() => setAgencyRepresented(agencyRepresented === false ? null : false)}
                    className={`px-5 py-2 border ${agencyRepresented === false
                      ? "border-coral-red bg-coral-red text-white"
                      : "border-ui-gray-300 text-dark-teal"
                      } rounded-md`}
                  >
                    No
                  </button>
                </div>
              </div>
            </div>

            {/* Apply / Clear Buttons */}
            <div className="border-t border-t-ui-gray-200 p-6 md:px-10 md:py-6 flex justify-between items-center bg-white w-full absolute bottom-0 left-0 right-0">
              <button
                aria-label="Clear all"
                onClick={clearFilterHandler}
                className="text-coral-red"
              >
                Clear all
              </button>
              <Button onClick={applyHandler} variant="danger" className="w-auto">
                Apply
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
