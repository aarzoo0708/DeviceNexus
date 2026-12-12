import { useAppData } from "../contexts/DataContext";
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router";
import { get, put, patch } from "../services/api";
import { validateName, validateEmail, validatePhone, validateText } from "../utils/validation";
import { FiArrowLeft, FiPlusCircle, FiTool } from "react-icons/fi";
import PageHeader from "../components/common/PageHeader/PageHeader";
import Button from "../components/common/Button/Button";
import Card from "../components/common/Card/Card";
import Badge from "../components/common/Badge/Badge";
import DataTable from "../components/common/DataTable/DataTable";
import CustomerForm from "../components/customers/CustomerForm";
import {
  deviceColumns,
  getFormattedDevices,
  serviceColumns,
  getFormattedServices,
} from "../components/customers/CustomerDetailsTableConfig";

function CustomerDetails() {
  const data = useAppData();
  const { id } = useParams();
  const navigate = useNavigate();

  // Read shared application data
  const customers = data.customers;
  const allDevices = data.devices;
  const allServices = data.serviceRequests;

  const customer = customers.find((entry) => String(entry.id) === id);
  const [isLoading, setIsLoading] = useState(!data.customersLoaded && !customer);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({});
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [deleteError, setDeleteError] = useState("");

  useEffect(() => {
    if (data.customersLoaded || customer) return undefined;

    const controller = new AbortController();
    let isActive = true;

    async function fetchCustomers() {
      try {
        const result = await get("/customers", { signal: controller.signal });
        if (isActive && Array.isArray(result)) {
          data.actions.loadCustomers(result);
        }
      } catch (err) {
        if (isActive && err.name !== "CanceledError" && err.name !== "AbortError") {
          setApiError(err.message || "Could not load customer details.");
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    fetchCustomers();
    return () => {
      isActive = false;
      controller.abort();
    };
  }, [customer, data.actions, data.customersLoaded]);

  if (isLoading && !customer) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Customer Details"
          description="Loading customer profile..."
        />
        <Card>
          <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400" role="status">
            Loading customer details...
          </div>
        </Card>
      </div>
    );
  }

  if (!customer) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Customer Not Found"
          description="The requested customer profile could not be located in records."
          action={
            <Button onClick={() => navigate("/customers")}>
              <span className="inline-flex items-center gap-1.5">
                <FiArrowLeft size={16} /> Back to Customers
              </span>
            </Button>
          }
        />
        <Card>
          <div className="p-8 text-center text-slate-500">
            <p>
              No customer found matching identifier: <strong>{id}</strong>
            </p>
          </div>
        </Card>
      </div>
    );
  }

  // Relational Lookup: filter devices and service requests by customerId
  const customerDevices = allDevices.filter((d) => d.customerId === customer.id);
  const customerServices = allServices.filter((s) => s.customerId === customer.id);

  let badgeVariant = "default";
  if (customer.status === "Active") badgeVariant = "success";
  if (customer.status === "Pending") badgeVariant = "warning";
  if (customer.status === "Inactive") badgeVariant = "danger";

  const formattedDevices = getFormattedDevices(customerDevices);
  const formattedServices = getFormattedServices(customerServices);

  const handleEdit = () => {
    setFormData({
      name: customer.name || "",
      email: customer.email || "",
      phone: customer.phone || "",
      address: customer.address || "",
      customerType: customer.customerType || "Individual",
      status: customer.status || "Active",
    });
    setErrors({});
    setApiError("");
    setIsEditing(true);
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: "" }));
    setApiError("");
  };

  const handleUpdate = async (event) => {
    event.preventDefault();
    const nextErrors = {};
    const nameError = formData.customerType === "Business"
      ? validateText(formData.name, "Business name", 2, 100)
      : validateName(formData.name);
    const emailError = validateEmail(formData.email);
    const phoneError = validatePhone(formData.phone);
    const addressError = validateText(formData.address, "Address", 5, 250);

    if (nameError) nextErrors.name = nameError;
    if (emailError) nextErrors.email = emailError;
    if (phoneError) nextErrors.phone = phoneError;
    if (addressError) nextErrors.address = addressError;
    const duplicateEmail = customers.some((entry) =>
      String(entry.id) !== String(customer.id) &&
      entry.email.toLowerCase() === formData.email.trim().toLowerCase()
    );
    if (!emailError && duplicateEmail) nextErrors.email = "A customer with this email already exists.";

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const updatedCustomer = {
      ...customer,
      name: formData.name.trim(),
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      address: formData.address.trim(),
      customerType: formData.customerType,
      status: formData.status,
    };

    setApiError("");
    try {
      const savedCustomer = await put(`/customers/${encodeURIComponent(customer.id)}`, updatedCustomer);
      if (!savedCustomer || savedCustomer.id === undefined || savedCustomer.id === null) {
        throw new Error("The server did not return the updated customer.");
      }
      data.actions.updateCustomer(savedCustomer);
      setIsEditing(false);
    } catch (err) {
      setApiError(err.message || "Could not update customer. Please try again.");
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(`Archive customer ${customer.id}? This keeps the customer and all related history; it will not be permanently deleted.`)) return;

    setDeleteError("");
    try {
      const archivedCustomer = await patch(`/customers/${encodeURIComponent(customer.id)}`, { archivedAt: new Date().toISOString() });
      if (!archivedCustomer || String(archivedCustomer.id) !== String(customer.id)) {
        throw new Error("The server did not return the archived customer.");
      }
      data.actions.archiveCustomer(archivedCustomer);
      navigate("/customers");
    } catch (err) {
      setDeleteError(err.message || "Could not archive customer. Please try again.");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <Button variant="outline" onClick={() => navigate("/customers")}>
          <span className="inline-flex items-center gap-1.5">
            <FiArrowLeft size={16} /> Back to Customers
          </span>
        </Button>
      </div>

      <PageHeader
        title={customer.name}
        description={`Customer ID: ${customer.id} • Joined: ${customer.joinedDate || "N/A"}`}
        action={
          <div className="flex flex-wrap items-center gap-2.5">
            <Badge variant={badgeVariant}>{customer.status}</Badge>
            <Button
              variant="outline"
              onClick={() => navigate("/devices", { state: { openAddModal: true } })}
            >
              <span className="inline-flex items-center gap-1.5">
                <FiPlusCircle size={15} /> Add Device
              </span>
            </Button>
            <Button variant="outline" onClick={handleEdit}>Edit Customer</Button>
            {customer.archivedAt ? <Badge variant="default">Archived</Badge> : <Button variant="danger" onClick={handleDelete}>Archive Customer</Button>}
            <Button
              onClick={() => navigate("/service-requests", { state: { openCreateModal: true } })}
            >
              <span className="inline-flex items-center gap-1.5">
                <FiTool size={15} /> New Ticket
              </span>
            </Button>
          </div>
        }
      />

      <div className="space-y-6">
        {/* Customer Profile Summary */}
        <Card>
          <div className="p-1">
            {deleteError && (
              <p className="mb-4 text-sm text-rose-600 dark:text-rose-400" role="alert">
                {deleteError}
              </p>
            )}
            {isEditing ? (
              <>
                {apiError && (
                  <p className="mb-4 text-sm text-rose-600 dark:text-rose-400" role="alert">
                    {apiError}
                  </p>
                )}
                <CustomerForm
                  formData={formData}
                  errors={errors}
                  onChange={handleChange}
                  onSubmit={handleUpdate}
                  onCancel={() => setIsEditing(false)}
                  submitLabel="Save Changes"
                />
              </>
            ) : (
              <>
                <h3 className="text-base font-bold text-slate-900 dark:text-white mb-5">
                  Customer Profile
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <strong className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                      Email Address
                    </strong>
                    <span className="text-sm text-slate-800 dark:text-slate-200">{customer.email}</span>
                  </div>
                  <div>
                    <strong className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                      Phone Number
                    </strong>
                    <span className="text-sm text-slate-800 dark:text-slate-200">{customer.phone}</span>
                  </div>
                  <div>
                    <strong className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                      Address
                    </strong>
                    <span className="text-sm text-slate-800 dark:text-slate-200">{customer.address || "Not provided"}</span>
                  </div>
                  <div>
                    <strong className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                      Customer Type
                    </strong>
                    <span className="text-sm text-slate-800 dark:text-slate-200">{customer.customerType || "Individual"}</span>
                  </div>
                  <div>
                    <strong className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                      Total Linked Devices
                    </strong>
                    <span className="text-sm font-semibold text-slate-900 dark:text-white">{customerDevices.length} unit(s)</span>
                  </div>
                  <div>
                    <strong className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                      Total Service Tickets
                    </strong>
                    <span className="text-sm font-semibold text-slate-900 dark:text-white">{customerServices.length} ticket(s)</span>
                  </div>
                </div>
              </>
            )}
          </div>
        </Card>

        {/* Linked Devices Table (Dynamically filtered by customerId) */}
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white mb-3.5">
            Registered Devices ({customerDevices.length})
          </h3>
          <DataTable
            columns={deviceColumns}
            data={formattedDevices}
            minWidth="min-w-[700px]"
            emptyMessage="No devices are currently registered to this customer. Click 'Add Device' to register one."
          />
        </div>

        {/* Linked Service Requests Table (Dynamically filtered by customerId) */}
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white mb-3.5">
            Service & Repair History ({customerServices.length})
          </h3>
          <DataTable
            columns={serviceColumns}
            data={formattedServices}
            minWidth="min-w-[700px]"
            emptyMessage="No previous service requests recorded for this customer."
          />
        </div>
      </div>
    </div>
  );
}

export default CustomerDetails;
