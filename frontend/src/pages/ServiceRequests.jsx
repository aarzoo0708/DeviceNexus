import { useAppData } from "../contexts/DataContext";
import { useState, useEffect } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router";
import { FiPlus, FiInbox } from "react-icons/fi";
import { post, patch } from "../services/api";
import { useJsonCollection } from "../hooks/useJsonCollection";
import { formatDateTimeStamp } from "../utils/dateFormat";
import { getNextAvailableId } from "../utils/idGenerator";
import PageHeader from "../components/common/PageHeader/PageHeader";
import Button from "../components/common/Button/Button";
import Card from "../components/common/Card/Card";
import SearchInput from "../components/common/SearchInput/SearchInput";
import DataTable from "../components/common/DataTable/DataTable";
import ApiErrorBanner from "../components/common/ApiErrorBanner/ApiErrorBanner";
import ServiceRequestFilters from "../components/serviceRequests/ServiceRequestFilters";
import ServiceRequestDetailModal from "../components/serviceRequests/ServiceRequestDetailModal";
import NewServiceRequestModal from "../components/serviceRequests/NewServiceRequestModal";
import {
  columns,
  getServiceRequestTableData,
} from "../components/serviceRequests/ServiceRequestTableConfig";

function ServiceRequests() {
  const data = useAppData();
  const customers = data.customers;
  const devices = data.devices;

  const {
    items: requests,
    setItems: setRequests,
    isLoading,
    errorMsg,
    setErrorMsg,
    retry,
  } = useJsonCollection("/serviceRequests", "service requests");

  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [searchQuery, setSearchQuery] = useState("");
  const requestedStatus = searchParams.get("status");
  const activeStatus = ["New", "Assigned", "In Progress", "Resolved", "On Hold"].includes(requestedStatus)
    ? requestedStatus
    : "All";
  const setActiveStatus = (status) => {
    setSearchParams(status === "All" ? {} : { status });
  };
  const [selectedRequestId, setSelectedRequestId] = useState(null);
  const [isCreatingRequest, setIsCreatingRequest] = useState(false);
  const [createRequestError, setCreateRequestError] = useState("");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(
    () => Boolean(location.state?.openCreateModal)
  );

  const requestedRequestId = searchParams.get("request");
  const activeRequestId = requestedRequestId || selectedRequestId;

  const selectedRequest = activeRequestId
    ? requests.find((r) => r.id === activeRequestId) || null
    : null;

  useEffect(() => {
    if (location.state?.openCreateModal) {
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location, navigate]);

  // Compute status counts for filter chips
  const counts = {
    All: requests.length,
    New: 0,
    Assigned: 0,
    "In Progress": 0,
    Resolved: 0,
    "On Hold": 0,
  };

  requests.forEach((req) => {
    if (counts[req.status] !== undefined) {
      counts[req.status]++;
    }
  });

  // Filter requests by search query and active status
  const filteredRequests = requests.filter((req) => {
    const matchesStatus =
      activeStatus === "All" || req.status === activeStatus;

    const query = searchQuery.toLowerCase().trim();
    if (!query) return matchesStatus;

    const customer = customers.find((c) => c.id === req.customerId);
    const device = devices.find((d) => d.id === req.deviceId);
    const customerName = customer ? customer.name.toLowerCase() : (req.customerName || "").toLowerCase();
    const deviceName = device ? device.name.toLowerCase() : (req.deviceName || "").toLowerCase();

    const matchesSearch =
      req.id.toLowerCase().includes(query) ||
      customerName.includes(query) ||
      deviceName.includes(query) ||
      req.issue.toLowerCase().includes(query) ||
      (req.assignedTo && req.assignedTo.toLowerCase().includes(query));

    return matchesStatus && matchesSearch;
  });

  // Handler for adding a new service request via JSON Server
  const handleCreateRequest = async (newReq) => {
    if (isCreatingRequest) return;
    setIsCreatingRequest(true);
    setCreateRequestError("");
    try {
      const created = await post("/serviceRequests", {
        ...newReq,
        id: getNextAvailableId("REQ-", [...requests, ...data.serviceRequests]),
      });
      setRequests((prev) => [created, ...prev]);
      data.actions.addServiceRequest(created);
      setIsCreateModalOpen(false);
      setErrorMsg("");
    } catch (err) {
      setCreateRequestError(err.message || "Failed to create service request.");
    } finally {
      setIsCreatingRequest(false);
    }
  };

  // Handler for status update via JSON Server
  const handleStatusChange = async (reqId, newStatus) => {
    const target = requests.find((entry) => entry.id === reqId);
    const updatedTimeline = [
      ...(target?.timeline || []),
      {
        step: newStatus,
        date: formatDateTimeStamp(),
        note: `Status updated to '${newStatus}' by staff member`,
      },
    ];

    try {
      const updated = await patch(`/serviceRequests/${encodeURIComponent(reqId)}`, {
        status: newStatus,
        timeline: updatedTimeline,
      });
      if (!updated || String(updated.id) !== String(reqId)) {
        throw new Error("The server did not return the updated service request.");
      }
      setRequests((prev) =>
        prev.map((entry) => (entry.id === reqId ? { ...entry, ...updated } : entry))
      );
      data.actions.updateServiceRequest(updated);
      setErrorMsg("");
    } catch (err) {
      setErrorMsg(err.message || `Failed to update status for ${reqId}.`);
    }
  };

  const tableData = getServiceRequestTableData(
    filteredRequests,
    (req) => setSelectedRequestId(req.id),
    customers,
    devices
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Service Requests"
        description="Track, assign, and resolve customer device issues and service requests."
        action={
          <Button onClick={() => { setCreateRequestError(""); setIsCreateModalOpen(true); }}>
            <span className="inline-flex items-center gap-1.5">
              <FiPlus size={16} /> New Request
            </span>
          </Button>
        }
      />

      <ApiErrorBanner message={errorMsg} onRetry={retry} />

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="w-full max-w-md">
          <SearchInput
            placeholder="Search by ID, customer, device, issue..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Filter Chips Bar */}
      <div>
        <ServiceRequestFilters
          activeStatus={activeStatus}
          onSelectStatus={setActiveStatus}
          counts={counts}
        />
      </div>

      {/* Main Table */}
      {isLoading ? (
        <Card>
          <div className="py-10 text-center text-sm font-medium text-slate-500 dark:text-slate-400">
            Loading service requests...
          </div>
        </Card>
      ) : tableData.length > 0 ? (
        <DataTable
          columns={columns}
          data={tableData}
          minWidth="min-w-[920px]"
          emptyMessage="No service requests found matching your filter criteria."
        />
      ) : (
        <div className="py-16 text-center panel space-y-3 shadow-xs">
          <FiInbox className="w-10 h-10 text-slate-400 mx-auto" />
          <h3 className="text-base font-semibold text-slate-800 dark:text-slate-200">
            No Service Requests Found
          </h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            {searchQuery
              ? `No requests matched "${searchQuery}" in ${activeStatus} status.`
              : `No requests currently in ${activeStatus} status.`}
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

      {/* Detail Modal */}
      {selectedRequest && (
        <ServiceRequestDetailModal
          request={selectedRequest}
          onClose={() => {
            setSelectedRequestId(null);
            if (requestedRequestId) {
              const nextParams = new URLSearchParams(searchParams);
              nextParams.delete("request");
              setSearchParams(nextParams, { replace: true });
            }
          }}
          onStatusChange={handleStatusChange}
        />
      )}

      {/* New Request Modal */}
      {isCreateModalOpen && (
        <NewServiceRequestModal
          onClose={() => { setCreateRequestError(""); setIsCreateModalOpen(false); }}
          onSubmit={handleCreateRequest}
          isSubmitting={isCreatingRequest}
          submitError={createRequestError}
        />
      )}
    </div>
  );
}

export default ServiceRequests;
