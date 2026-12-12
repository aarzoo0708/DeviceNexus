import { useAppData } from "../contexts/DataContext";
import { useState } from "react";
import { useSearchParams } from "react-router";
import { FiPlus, FiShield } from "react-icons/fi";
import { post, patch } from "../services/api";
import { useJsonCollection } from "../hooks/useJsonCollection";
import { formatShortDate } from "../utils/dateFormat";
import { getNextAvailableId } from "../utils/idGenerator";
import PageHeader from "../components/common/PageHeader/PageHeader";
import Button from "../components/common/Button/Button";
import Card from "../components/common/Card/Card";
import SearchInput from "../components/common/SearchInput/SearchInput";
import DataTable from "../components/common/DataTable/DataTable";
import ApiErrorBanner from "../components/common/ApiErrorBanner/ApiErrorBanner";
import WarrantyFilters from "../components/warranty/WarrantyFilters";
import WarrantyDetailModal from "../components/warranty/WarrantyDetailModal";
import RegisterWarrantyModal from "../components/warranty/RegisterWarrantyModal";
import {
  columns,
  getWarrantyTableData,
  calculateWarrantyStatus,
} from "../components/warranty/WarrantyTableConfig";

function Warranty() {
  const data = useAppData();
  const [searchParams, setSearchParams] = useSearchParams();
  const customers = data.customers;
  const devices = data.devices;

  const {
    items: warranties,
    setItems: setWarranties,
    isLoading,
    errorMsg,
    setErrorMsg,
    retry,
  } = useJsonCollection("/warranties", "warranty records");

  const [searchQuery, setSearchQuery] = useState("");
  const [activeStatus, setActiveStatus] = useState("All");
  const [selectedWarrantyId, setSelectedWarrantyId] = useState(null);
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const [isRegisteringWarranty, setIsRegisteringWarranty] = useState(false);
  const [registerWarrantyError, setRegisterWarrantyError] = useState("");

  // Derive dynamic status & daysRemaining for every warranty based on actual expiry date
  const processedWarranties = warranties.map((w) => {
    const { status, daysRemaining } = calculateWarrantyStatus(w.expiryDate);
    return {
      ...w,
      status,
      daysRemaining,
    };
  });

  const requestedPolicyId = searchParams.get("policy");
  const activeWarrantyId = requestedPolicyId || selectedWarrantyId;

  // Keep selectedWarranty updated when data changes
  const activeSelectedWarranty = activeWarrantyId
    ? processedWarranties.find((w) => w.id === activeWarrantyId) || null
    : null;

  // Compute status counts for filter chips
  const counts = {
    All: processedWarranties.length,
    Active: 0,
    "Expiring Soon": 0,
    Expired: 0,
  };

  processedWarranties.forEach((w) => {
    if (counts[w.status] !== undefined) {
      counts[w.status]++;
    }
  });

  // Filter warranties by search query and active status
  const filteredWarranties = processedWarranties.filter((w) => {
    const matchesStatus =
      activeStatus === "All" || w.status === activeStatus;

    const query = searchQuery.toLowerCase().trim();
    if (!query) return matchesStatus;

    const customer = customers.find((c) => c.id === w.customerId);
    const device = devices.find((d) => d.id === w.deviceId);
    const customerName = customer ? customer.name.toLowerCase() : (w.customerName || "").toLowerCase();
    const deviceName = device ? device.name.toLowerCase() : (w.deviceName || "").toLowerCase();
    const serialNumber = device ? device.serialNumber.toLowerCase() : (w.serialNumber || "").toLowerCase();

    const matchesSearch =
      w.id.toLowerCase().includes(query) ||
      deviceName.includes(query) ||
      customerName.includes(query) ||
      serialNumber.includes(query) ||
      w.warrantyType.toLowerCase().includes(query) ||
      w.provider.toLowerCase().includes(query);

    return matchesStatus && matchesSearch;
  });

  // Handler for adding a new warranty via JSON Server
  const handleRegisterWarranty = async (newWarranty) => {
    if (isRegisteringWarranty) return;
    setIsRegisteringWarranty(true);
    setRegisterWarrantyError("");
    try {
      const created = await post("/warranties", {
        ...newWarranty,
        id: getNextAvailableId("WAR-", [...warranties, ...data.warranties]),
      });
      setWarranties((prev) => [created, ...prev]);
      data.actions.addWarranty(created);
      setIsRegisterModalOpen(false);
      setErrorMsg("");
    } catch (err) {
      setRegisterWarrantyError(err.message || "Failed to register warranty policy.");
    } finally {
      setIsRegisteringWarranty(false);
    }
  };

  // Handler for extending a warranty via JSON Server
  const handleExtendWarranty = async (id) => {
    const target = warranties.find((entry) => entry.id === id);
    if (!target) return;

    const additionalYears = 1;
    const expiry = new Date(target.expiryDate);
    expiry.setFullYear(expiry.getFullYear() + additionalYears);
    const updatedFields = {
      expiryDate: formatShortDate(expiry),
      status: "Active",
      daysRemaining: (target.daysRemaining || 0) + additionalYears * 365,
    };

    try {
      const updated = await patch(`/warranties/${encodeURIComponent(id)}`, updatedFields);
      setWarranties((prev) =>
        prev.map((entry) => (entry.id === id ? updated : entry))
      );
      data.actions.extendWarranty({ id, additionalYears });
      setErrorMsg("");
    } catch (err) {
      setErrorMsg(err.message || `Failed to extend warranty ${id}.`);
    }
  };

  const tableData = getWarrantyTableData(
    filteredWarranties,
    (warranty) => setSelectedWarrantyId(warranty?.id || null),
    customers,
    devices
  );

  // KPI Summary stats dynamically calculated
  const totalActive = processedWarranties.filter((w) => w.status === "Active").length;
  const totalExpiring = processedWarranties.filter((w) => w.status === "Expiring Soon").length;
  const totalExpired = processedWarranties.filter((w) => w.status === "Expired").length;
  const totalClaims = processedWarranties.reduce((acc, curr) => acc + (curr.claimsCount || 0), 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Warranty Management"
        description="Monitor device warranty terms, upcoming expiration alerts, and coverage claims."
        action={
          <Button onClick={() => { setRegisterWarrantyError(""); setIsRegisterModalOpen(true); }}>
            <span className="inline-flex items-center gap-1.5">
              <FiPlus size={16} /> Register Warranty
            </span>
          </Button>
        }
      />

      <ApiErrorBanner message={errorMsg} onRetry={retry} />

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6">
        <div className="panel p-6 shadow-sm min-h-42.5 flex flex-col justify-between">
          <div className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            Active Warranties
          </div>
          <div className="text-4xl font-extrabold text-emerald-500 dark:text-emerald-400 my-2">
            {totalActive}
          </div>
          <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">Protected devices</div>
        </div>

        <div className="panel p-6 shadow-sm min-h-42.5 flex flex-col justify-between">
          <div className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            Expiring in 30 Days
          </div>
          <div className="text-4xl font-extrabold text-amber-500 dark:text-amber-400 my-2">
            {totalExpiring}
          </div>
          <div className="text-xs font-semibold text-amber-600 dark:text-amber-400">Action recommended</div>
        </div>

        <div className="panel p-6 shadow-sm min-h-42.5 flex flex-col justify-between">
          <div className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            Expired Policies
          </div>
          <div className="text-4xl font-extrabold text-rose-500 dark:text-rose-400 my-2">
            {totalExpired}
          </div>
          <div className="text-xs font-semibold text-rose-600 dark:text-rose-400">Out of coverage</div>
        </div>

        <div className="panel p-6 shadow-sm min-h-42.5 flex flex-col justify-between">
          <div className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            Service Claims
          </div>
          <div className="text-4xl font-extrabold text-slate-900 dark:text-white my-2">
            {totalClaims}
          </div>
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">Total claims filed</div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-1">
        <div className="w-full max-w-md">
          <SearchInput
            placeholder="Search by device, customer, serial, provider..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Filter Chips */}
      <div className="pt-1 pb-1">
        <WarrantyFilters
          activeStatus={activeStatus}
          onSelectStatus={setActiveStatus}
          counts={counts}
        />
      </div>

      {/* Main Table */}
      {isLoading ? (
        <Card>
          <div className="py-10 text-center text-sm font-medium text-slate-500 dark:text-slate-400">
            Loading warranty records...
          </div>
        </Card>
      ) : tableData.length > 0 ? (
        <DataTable
          columns={columns}
          data={tableData}
          minWidth="min-w-[920px]"
          emptyMessage="No warranty policies found matching your filter criteria."
        />
      ) : (
        <div className="py-16 text-center bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl space-y-3 shadow-xs">
          <FiShield className="w-10 h-10 text-slate-400 mx-auto" />
          <h3 className="text-base font-semibold text-slate-800 dark:text-slate-200">
            No Warranty Records Found
          </h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            {searchQuery
              ? `No warranty policies matched "${searchQuery}" in ${activeStatus} status.`
              : `No warranty policies currently in ${activeStatus} status.`}
          </p>
          <div className="pt-2">
            <Button
              variant="secondary"
              onClick={() => {
                setSearchQuery("");
                setActiveStatus("All");
              }}
            >
              Clear Filters
            </Button>
          </div>
        </div>
      )}

      {/* Details Modal */}
      {activeSelectedWarranty && (
        <WarrantyDetailModal
          warranty={activeSelectedWarranty}
          onClose={() => {
            setSelectedWarrantyId(null);
            if (requestedPolicyId) {
              const nextParams = new URLSearchParams(searchParams);
              nextParams.delete("policy");
              setSearchParams(nextParams, { replace: true });
            }
          }}
          onExtend={handleExtendWarranty}
        />
      )}

      {/* Register Warranty Modal */}
      {isRegisterModalOpen && (
        <RegisterWarrantyModal
          onClose={() => { setRegisterWarrantyError(""); setIsRegisterModalOpen(false); }}
          onSubmit={handleRegisterWarranty}
          isSubmitting={isRegisteringWarranty}
          submitError={registerWarrantyError}
        />
      )}
    </div>
  );
}

export default Warranty;
