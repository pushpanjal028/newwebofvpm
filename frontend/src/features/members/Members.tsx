"use client";

import { useState } from "react";
import Link from "next/link";
import { Users, ShieldCheck, Loader2, Search, MapPin, Building, CreditCard } from "lucide-react";
import { motion } from "framer-motion";
import Pagination from "@/components/common/pagination/pagination";
import Tilt from "@/components/ui/Tilt";
import { routes } from "@/config/routes";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { cn } from "@/lib/utils/cn";
import { getErrorMessage } from "@/lib/utils/get-error-message";
import { getUploadUrl } from "@/lib/utils/storage-url";
import { usePublicMembersQuery } from "@/module/members/hooks/use-members";
import {
  DEFAULT_MEMBERS_PAGE_SIZE,
  MEMBERS_PAGE_SIZE_OPTIONS,
} from "@/module/members/utils/constants";

export default function Members() {
  // Filter & pagination states (debounced for server-side $facet filtering)
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<number>(DEFAULT_MEMBERS_PAGE_SIZE);
  const [searchName, setSearchName] = useState("");
  const [searchOrg, setSearchOrg] = useState("");
  const [searchState, setSearchState] = useState("");
  const [searchCity, setSearchCity] = useState("");

  const debouncedSearch = useDebouncedValue(searchName, 300);
  const debouncedOrg = useDebouncedValue(searchOrg, 300);
  const debouncedState = useDebouncedValue(searchState, 300);
  const debouncedCity = useDebouncedValue(searchCity, 300);

  const query = usePublicMembersQuery({
    page,
    pageSize,
    search: debouncedSearch,
    org: debouncedOrg,
    state: debouncedState,
    city: debouncedCity,
  });

  const members = query.data?.data ?? [];
  const pagination = query.data?.pagination;
  const totalCount = pagination?.totalCount ?? members.length;
  const totalPages = pagination?.totalPages ?? 1;
  const loading = query.isPending;
  const isFetching = query.isFetching;
  const error =
    query.isError && !query.data
      ? getErrorMessage(query.error, "Failed to fetch directory from the server.")
      : "";

  const fetchMembersList = () => {
    void query.refetch();
  };

  const handleFilterChange =
    (setter: (value: string) => void) =>
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setter(e.target.value);
      setPage(1);
    };

  const handlePageChange = (nextPage: number) => {
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handlePageSizeChange = (nextSize: number) => {
    setPageSize(nextSize);
    setPage(1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="py-24 bg-slate-50 dark:bg-[#030712] text-slate-800 dark:text-slate-100 transition-colors duration-300 min-h-screen relative overflow-hidden">
      <div className="absolute inset-0 grid-3d-bg opacity-15 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-12">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center space-y-4"
        >
          <div className="inline-flex p-3 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-600 mb-1 animate-bounce">
            <Users className="h-6 w-6" />
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight">
            Registered Journalists
          </h1>
          <p className="text-slate-500 text-sm max-w-xl mx-auto">
            Meet the official directory of active, verified press correspondents representing Vishwa Patrakar Mahasangh globally.
          </p>
          <div className="w-16 h-1 bg-gradient-to-r from-amber-500 to-amber-600 mx-auto rounded-full" />
        </motion.div>

        {/* Filters Panel */}
        <div className="bg-white border rounded-3xl p-6 shadow-md grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Search by Name */}
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by Name..."
              value={searchName}
              onChange={handleFilterChange(setSearchName)}
              className="w-full bg-slate-50 border rounded-xl py-2.5 pl-10 pr-4 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500/20 text-slate-800"
            />
          </div>

          {/* Search by Org */}
          <div className="relative">
            <Building className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by Organization..."
              value={searchOrg}
              onChange={handleFilterChange(setSearchOrg)}
              className="w-full bg-slate-50 border rounded-xl py-2.5 pl-10 pr-4 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500/20 text-slate-800"
            />
          </div>

          {/* Search by State */}
          <div className="relative">
            <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by State..."
              value={searchState}
              onChange={handleFilterChange(setSearchState)}
              className="w-full bg-slate-50 border rounded-xl py-2.5 pl-10 pr-4 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500/20 text-slate-800"
            />
          </div>

          {/* Search by City */}
          <div className="relative">
            <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by City..."
              value={searchCity}
              onChange={handleFilterChange(setSearchCity)}
              className="w-full bg-slate-50 border rounded-xl py-2.5 pl-10 pr-4 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500/20 text-slate-800"
            />
          </div>
        </div>

        {/* Loading / Error states */}
        {loading ? (
          <div className="py-24 text-center space-y-4">
            <Loader2 className="h-12 w-12 text-amber-600 animate-spin mx-auto" />
            <p className="text-slate-400 text-xs font-semibold tracking-widest uppercase">Loading verified registry...</p>
          </div>
        ) : error ? (
          <div className="py-16 text-center space-y-4 max-w-md mx-auto">
            <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-red-700 text-xs">
              <p className="font-bold mb-1">Registry Offline</p>
              <p className="text-slate-500 leading-normal">{error}</p>
            </div>
            <button
              onClick={fetchMembersList}
              className="bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs border border-transparent px-6 py-2.5 rounded-xl transition-all shadow-sm"
            >
              Retry Connection
            </button>
          </div>
        ) : members.length === 0 ? (
          <div className="text-center max-w-lg mx-auto">
            <div className="bg-white border rounded-3xl p-12 space-y-4 shadow-sm">
              <Users className="h-12 w-12 text-slate-300 mx-auto" />
              <h3 className="text-base font-extrabold text-slate-850">No Verified Members Found</h3>
              <p className="text-slate-500 text-xs leading-normal">
                No active correspondents match your filters. Try adjusting your search query.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            <div className="text-center">
              <span className="inline-flex items-center space-x-1.5 bg-green-50 border border-green-200 rounded-full px-4 py-1 text-xs font-bold text-green-700">
                <ShieldCheck className="h-4 w-4" />
                <span>{totalCount} Active Verified Press Members</span>
              </span>
            </div>

            <div
              className={cn(
                "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 transition-opacity",
                isFetching && !loading && "opacity-60",
              )}
            >
              {members.map((member) => (
                <Tilt key={member._id}>
                  <div className="bg-white rounded-3xl p-6 flex flex-col justify-between h-full relative overflow-hidden group border border-slate-200 hover:border-amber-400 hover:shadow-xl transition-all duration-300 min-h-[220px]">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 rounded-full blur-2xl group-hover:bg-amber-500/10 transition-colors" />

                    <div className="flex gap-4 items-start">
                      <div className="h-16 w-16 bg-slate-100 rounded-2xl overflow-hidden flex-shrink-0 border shadow-inner">
                        {member.photo ? (
                          <img
                            src={getUploadUrl(member.photo)}
                            alt={member.name}
                            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        ) : (
                          <span className="h-full w-full flex items-center justify-center font-bold text-slate-500 bg-amber-50">
                            {member.name.charAt(0).toUpperCase()}
                          </span>
                        )}
                      </div>

                      <div className="space-y-1 min-w-0 flex-1">
                        <span className="inline-flex items-center gap-1 bg-green-50 border border-green-200 text-green-700 rounded-full px-2 py-0.5 text-[9px] font-black uppercase tracking-wider">
                          <ShieldCheck className="h-2.5 w-2.5" /> Verified
                        </span>
                        
                        <h3 className="text-base font-extrabold text-slate-900 truncate leading-snug group-hover:text-amber-600 transition-colors">
                          {member.name}
                        </h3>
                        
                        <p className="text-[11px] font-bold text-slate-700 truncate">
                          {member.designation}
                        </p>
                        
                        {member.organization ? (
                          <p className="text-[11px] text-slate-500 truncate flex items-center gap-1">
                            <Building className="h-3 w-3 text-slate-400" />
                            {member.organization}
                          </p>
                        ) : (
                          <p className="text-[11px] text-slate-450 italic truncate">Independent Journalist</p>
                        )}
                      </div>
                    </div>

                    <div className="border-t pt-4 mt-6 flex justify-between items-center text-xs">
                      <div>
                        <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest leading-none">Membership ID</p>
                        <p className="font-mono text-amber-700 font-bold tracking-wider mt-1">{member.membershipId?.toLowerCase()}</p>
                      </div>
                      
                      <Link
                        href={routes.account.idCard(member.membershipId)}
                        className="inline-flex items-center gap-1.5 bg-slate-900 hover:bg-amber-500 text-white hover:text-slate-950 font-bold px-3 py-1.5 rounded-xl transition-all text-[10px]"
                      >
                        <CreditCard className="h-3.5 w-3.5" />
                        ID Card
                      </Link>
                    </div>
                  </div>
                </Tilt>
              ))}
            </div>

            {pagination && pagination.totalCount > 0 && (
              <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                <Pagination
                  page={page}
                  pageSize={pageSize}
                  totalPages={totalPages}
                  totalItems={pagination.totalCount}
                  handlePageChange={handlePageChange}
                  handlePageSizeChange={handlePageSizeChange}
                  pageSizeOptions={[...MEMBERS_PAGE_SIZE_OPTIONS]}
                  pageSizeLabel="Per page:"
                  disabled={isFetching}
                  className="border-t-0"
                />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
