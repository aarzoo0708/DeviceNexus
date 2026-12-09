import { useAppData } from "../contexts/DataContext";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { get } from "../services/api";
import { FiUserPlus } from "react-icons/fi";
import PageHeader from "../components/common/PageHeader/PageHeader";
import Button from "../components/common/Button/Button";
import SearchInput from "../components/common/SearchInput/SearchInput";
import DataTable from "../components/common/DataTable/DataTable";
import { columns, getCustomerTableData } from "../components/customers/CustomerTableConfig";

function Customers() {
  const data = useAppData();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(!data.customersLoaded);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  // Customer data is shared through DataContext after its first API load.
  const customers = data.customers;
  const devices = data.devices;

  useEffect(() => {
    if (data.customersLoaded) {
      setIsLoading(false);
      return undefined;
    }

    const controller = new AbortController();
    let isActive = true;

    async function loadCustomers() {
      setIsLoading(true);
      setError("");

      try {
        const result = await get("/customers", { signal: controller.signal });
        if (!Array.isArray(result)) {
          throw new Error("The customers response was not a list.");
        }
        if (isActive) data.actions.loadCustomers(result);
      } catch (err) {
        if (isActive && err.name !== "CanceledError" && err.name !== "AbortError") {
          setError(err.message || "Could not load customers.");
        }
      } finally {
        if (isActive) setIsLoading(false);
      }
    }

    loadCustomers();
    return () => {
      isActive = false;
      controller.abort();
    };
  }, [data.actions, data.customersLoaded, retryCount]);

  const filteredCustomers = customers.filter((customer) => {
    const query = searchQuery.toLowerCase().trim();
    return (
      !query ||
      customer.name.toLowerCase().includes(query) ||
      customer.email.toLowerCase().includes(query) ||
      customer.phone.includes(query) ||
      String(customer.id).toLowerCase().includes(query)
    );
  });

  const tableData = getCustomerTableData(filteredCustomers, navigate, devices);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Customers"
        description="Manage customer profiles, contact info, and registered hardware units."
        action={
          <Button onClick={() => navigate("/customers/add")}>
            <span className="inline-flex items-center gap-1.5">
              <FiUserPlus size={16} /> Add Customer
            </span>
          </Button>
        }
      />

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-1">
        <div className="w-full max-w-md">
          <SearchInput
            placeholder="Search by customer name, email, phone, or ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {isLoading ? (
        <div className="w-full rounded-2xl border border-slate-200 dark:border-[#334155] bg-white dark:bg-[#1e293b] p-10 text-center text-sm text-slate-500 dark:text-slate-400" role="status">
          Loading customers...
        </div>
      ) : error ? (
        <div className="w-full rounded-2xl border border-rose-200 dark:border-rose-800 bg-white dark:bg-[#1e293b] p-6 text-center" role="alert">
          <p className="text-sm text-rose-600 dark:text-rose-400">{error}</p>
          <Button variant="outline" className="mt-3" onClick={() => setRetryCount((count) => count + 1)}>
            Retry
          </Button>
        </div>
      ) : (
        <DataTable
          columns={columns}
          data={tableData}
          minWidth="min-w-[850px]"
          emptyMessage={searchQuery.trim() ? "No customers found matching your search query." : "No customers found."}
        />
      )}
    </div>
  );
}

export default Customers;
