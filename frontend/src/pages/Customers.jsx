import { useAppData } from "../contexts/DataContext";
import { useState } from "react";
import { useNavigate } from "react-router";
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
  const isLoading = data.collectionStatus.customers.status === "loading";

  // Customer data is shared through DataContext after its first API load.
  const customers = data.customers;
  const devices = data.devices;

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
