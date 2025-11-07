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
import { parseAsString, parseAsBoolean, useQueryState } from "nuqs";
import { groupMap, groupOption, usCanadaCountryOptions } from "@/data/data";
import { IoMdClose } from "react-icons/io";
import { useToggleFavorite } from "@/api/favorites";
import CountryFlag from "@/components/common/country-flag";
import { useInfiniteAgencies } from "@/api/agencies";
import { Skeleton } from "@/components/ui/skeleton";

const SORT_OPTIONS = [
  { label: "Recently joined", value: "asc" },
  { label: "Last active", value: "desc" },
];

export default function AgenciesPage() {
  const toggleFavoriteMutation = useToggleFavorite();

  // Query state
  const [search, setSearch] = useQueryState("search", parseAsString);
  const [sort, setSort] = useQueryState("sort", parseAsString.withDefault("asc"));
  const [limit] = useState(12);
  const [countryQuery, setCountryQuery] = useQueryState("country", parseAsString);
  const [stateQuery, setStateQuery] = useQueryState("state", parseAsString);
  const [assistedGroupQuery, setAssistedGroupQuery] = useQueryState("assistedGroup", parseAsString);
  const [workInternationalQuery, setWorkInternationalQuery] = useQueryState(
    "workInternational",
    parseAsBoolean
  );
  const [isVerifiedQuery, setIsVerifiedQuery] = useQueryState("isVerified", parseAsBoolean);

  // UI state
  const [isOpened, setIsOpened] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isClient, setIsClient] = useState(false);
  const [windowWidth, setWindowWidth] = useState(0);

  // Filter state
  const [country, setCountry] = useState(null);
  const [state, setState] = useState(null);
  const [assistedGroup, setAssistedGroup] = useState(null);
  const [workInternational, setWorkInternational] = useState(null);
  const [isVerified, setIsVerified] = useState(null);

  // Build query string for API
  const urlParams = {
    search: search || "",
    sortOrder: sort,
    limit: limit,
    country: countryQuery || "",
    state: stateQuery || "",
    assistedGroup: assistedGroupQuery || "",
    workInternational: workInternationalQuery !== undefined ? workInternationalQuery : null,
    isVerified: isVerifiedQuery !== undefined ? isVerifiedQuery : null,
  };

  const urlString = queryString.stringify(urlParams, { skipNull: true, skipEmptyString: true });

  const [debouncedUrlString] = useDebounce(urlString, 500);

  // Setup infinite query
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading, error } =
    useInfiniteAgencies(debouncedUrlString);

  // Intersection Observer for infinite scrolling
  const observerRef = useRef(null);
  const lastAgencyRef = useCallback(
    (node) => {
      if (isLoading || isFetchingNextPage) return;

      if (observerRef.current) observerRef.current.disconnect();

      observerRef.current = new IntersectionObserver(
        (entries) => {
          if (entries[0].isIntersecting && hasNextPage) {
            fetchNextPage();
          }
        },
        { rootMargin: "200px" }
      );

      if (node) observerRef.current.observe(node);
    },
    [isLoading, isFetchingNextPage, hasNextPage, fetchNextPage]
  );

  // Extract flat list of agencies from infinite query pages
  const agencies = data?.pages.flatMap((page) => page?.data?.agencies || []) || [];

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
    setAssistedGroup(null);
    setWorkInternational(null);
    setIsVerified(null);
  };

  const clearAllAppliedFilters = () => {
    setSort("asc");
    setCountryQuery(null);
    setStateQuery(null);
    setAssistedGroupQuery(null);
    setWorkInternationalQuery(null);
    setIsVerifiedQuery(null);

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
      case "assistedGroup":
        setAssistedGroupQuery(null);
        setAssistedGroup(null);
        break;
      case "workInternational":
        setWorkInternationalQuery(undefined);
        setWorkInternational(null);
        break;
      case "isVerified":
        setIsVerifiedQuery(undefined);
        setIsVerified(null);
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
      case "assistedGroup":
        return `${groupMap[value]}`;
      case "workInternational":
        return `International Work: ${value ? "Yes" : "No"}`;
      case "isVerified":
        return `Verified Agency: ${value ? "Yes" : "No"}`;
      default:
        return value;
    }
  };

  const hasActiveFilters =
    search ||
    countryQuery ||
    stateQuery ||
    assistedGroupQuery ||
    workInternationalQuery !== null ||
    isVerifiedQuery !== null;

  const applyHandler = () => {
    setCountryQuery(country?.value || null);
    setStateQuery(state?.value || null);
    setAssistedGroupQuery(assistedGroup || null);
    setWorkInternationalQuery(workInternational);
    setIsVerifiedQuery(isVerified);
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

    if (stateQuery && states.length > 0) {
      const foundState = states.find((s) => s.value === stateQuery);
      if (foundState) setState(foundState);
    }

    if (assistedGroupQuery) {
      setAssistedGroup(assistedGroupQuery);
    }

    if (workInternationalQuery !== undefined) {
      setWorkInternational(workInternationalQuery);
    }

    if (isVerifiedQuery !== undefined) {
      setIsVerified(isVerifiedQuery);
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
    <section className="pt-6 pb-6 md:pt-5 md:pb-12 mt-[60px] md:mt-[120px]">
      <div className="container overflow-x-hidden">
        <div className="space-y-6 md:space-y-8 mb-8 md:mb-14">
          <h1 className="text-dark-teal text-4xl md:text-5xl font-cab leading-[120%] font-semibold">Agencies</h1>
        </div>

        {/* Active Filters */}
        {hasActiveFilters && (
          <div className="flex flex-wrap items-center gap-2 mb-5 max-w-full overflow-hidden">
            <span className="text-dark-teal font-sat font-medium mr-2">Active Filters:</span>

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

            {assistedGroupQuery && (
              <Button
                variant="outline"
                className="flex items-center gap-1 py-1 px-3 text-sm text-truncate"
                onClick={() => removeFilter("assistedGroup")}
              >
                <span className="truncate">
                  {getFilterLabel("assistedGroup", assistedGroupQuery)}
                </span>
                <IoMdClose className="text-coral-red ml-1 flex-shrink-0" />
              </Button>
            )}

            {workInternationalQuery && (
              <Button
                variant="outline"
                className="flex items-center gap-1 py-1 px-3 text-sm text-truncate"
                onClick={() => removeFilter("workInternational")}
              >
                <span className="truncate">
                  {getFilterLabel("workInternational", workInternationalQuery)}
                </span>
                <IoMdClose className="text-coral-red ml-1 flex-shrink-0" />
              </Button>
            )}

            {isVerifiedQuery && (
              <Button
                variant="outline"
                className="flex items-center gap-1 py-1 px-3 text-sm text-truncate"
                onClick={() => removeFilter("isVerified")}
              >
                <span className="truncate">{getFilterLabel("isVerified", isVerifiedQuery)}</span>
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
            <p className="font-sat font-medium text-lg leading-[150%]">Error loading agencies</p>
          ) : agencies.length === 0 ? (
            <p className="font-sat font-medium text-lg leading-[150%]">No agencies found</p>
          ) : (
            agencies.map((profile, index) => {
              const isLastItem = index === agencies.length - 1;
              return (
                <div key={`${profile.id}-${index}`} ref={isLastItem ? lastAgencyRef : undefined}>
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
                  <label className="text-lg font-bold">Search</label>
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

                {/* Assisted Groups */}
                <div className="space-y-2">
                  <label className="text-lg font-bold">Assisted Groups</label>
                  <div className="space-y-3">
                    {groupOption.map((group) => (
                      <div key={group.value} className="flex items-center">
                        <input
                          type="checkbox"
                          id={`modal-${group.value}`}
                          checked={assistedGroup === group.value}
                          onChange={() =>
                            setAssistedGroup(assistedGroup === group.value ? null : group.value)
                          }
                          className="w-5 h-5 border-gray-300 rounded focus:ring-blue-500"
                        />
                        <label htmlFor={`modal-${group.value}`} className="ml-2 text-gray-700">
                          {group.label}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Work Internationally */}
                <div className="space-y-2">
                  <label className="text-lg font-bold">Work Internationally</label>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setWorkInternational(workInternational === true ? null : true)}
                      className={`px-5 py-2 border ${workInternational === true
                        ? "border-coral-red bg-coral-red text-white"
                        : "border-ui-gray-300 text-dark-teal"
                        } rounded-md`}
                    >
                      Yes
                    </button>
                    <button
                      onClick={() =>
                        setWorkInternational(workInternational === false ? null : false)
                      }
                      className={`px-5 py-2 border ${workInternational === false
                        ? "border-coral-red bg-coral-red text-white"
                        : "border-ui-gray-300 text-dark-teal"
                        } rounded-md`}
                    >
                      No
                    </button>
                  </div>
                </div>

                {/* Verified Agency */}
                <div className="space-y-2">
                  <label className="text-lg font-bold">Verified Agency</label>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setIsVerified(isVerified === true ? null : true)}
                      className={`px-5 py-2 border ${isVerified === true
                        ? "border-coral-red bg-coral-red text-white"
                        : "border-ui-gray-300 text-dark-teal"
                        } rounded-md`}
                    >
                      Yes
                    </button>
                    <button
                      onClick={() => setIsVerified(isVerified === false ? null : false)}
                      className={`px-5 py-2 border ${isVerified === false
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
                <Button onClick={applyHandler} variant="danger" className="w-auto">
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
                <label className="text-lg font-black">Search</label>
                <div className="relative">
                  <Input
                    variant="outline"
                    fieldType="text"
                    placeholder="Name,country, or state"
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

              {/* Assisted Groups */}
              <div className="py-5 border-b border-b-ui-gray-200">
                <label className="text-lg font-black">Assisted Groups</label>
                <div className="space-y-3 mt-3">
                  {groupOption.map((group) => (
                    <div key={group.value} className="flex items-center">
                      <input
                        type="checkbox"
                        id={`drawer-${group.value}`}
                        checked={assistedGroup === group.value}
                        onChange={() =>
                          setAssistedGroup(assistedGroup === group.value ? null : group.value)
                        }
                        className="w-5 h-5 border-gray-300 rounded focus:ring-blue-500"
                      />
                      <label htmlFor={`drawer-${group.value}`} className="ml-2 text-gray-700">
                        {group.label}
                      </label>
                    </div>
                  ))}
                </div>
              </div>

              {/* Work Internationally */}
              <div className="py-5 border-b border-b-ui-gray-200">
                <label className="text-lg font-black">Work Internationally</label>
                <div className="flex gap-2 mt-3">
                  <button
                    aria-label="Yes"
                    onClick={() => setWorkInternational(workInternational === true ? null : true)}
                    className={`px-5 py-2 border ${workInternational === true
                      ? "border-coral-red bg-coral-red text-white"
                      : "border-ui-gray-300 text-dark-teal"
                      } rounded-md`}
                  >
                    Yes
                  </button>
                  <button
                    aria-label="No"
                    onClick={() => setWorkInternational(workInternational === false ? null : false)}
                    className={`px-5 py-2 border ${workInternational === false
                      ? "border-coral-red bg-coral-red text-white"
                      : "border-ui-gray-300 text-dark-teal"
                      } rounded-md`}
                  >
                    No
                  </button>
                </div>
              </div>

              {/* Verified Agency */}
              <div className="py-5 border-b border-b-ui-gray-200">
                <label className="text-lg font-black">Verified Agency</label>
                <div className="flex gap-2 mt-3">
                  <button
                    aria-label="Yes"
                    onClick={() => setIsVerified(isVerified === true ? null : true)}
                    className={`px-5 py-2 border ${isVerified === true
                      ? "border-coral-red bg-coral-red text-white"
                      : "border-ui-gray-300 text-dark-teal"
                      } rounded-md`}
                  >
                    Yes
                  </button>
                  <button
                    aria-label="No"
                    onClick={() => setIsVerified(isVerified === false ? null : false)}
                    className={`px-5 py-2 border ${isVerified === false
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
