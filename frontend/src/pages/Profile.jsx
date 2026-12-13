import { validateName, validateEmail, validatePhone, validateText } from "../utils/validation";
import { useEffect, useState } from "react";
import { get, patch } from "../services/api";
import {
  FiEdit2,
  FiCheck,
  FiX,
  FiUser,
  FiBriefcase,
} from "react-icons/fi";
import PageHeader from "../components/common/PageHeader/PageHeader";
import Button from "../components/common/Button/Button";
import Card from "../components/common/Card/Card";
import { useAuth } from "../contexts/AuthContext";

function safeProfileData(profile, fallbackRole) {
  return {
    id: profile.id,
    name: profile.name,
    email: profile.email,
    role: profile.role || fallbackRole,
    phone: profile.phone,
    department: profile.department,
  };
}

function Profile() {
  const { user, updateProfile } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [fetchedProfile, setFetchedProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(user?.id !== undefined && user?.id !== null);
  const [fetchErrorState, setFetchError] = useState("");
  const missingUserId = user?.id === undefined || user?.id === null;
  const fetchError = missingUserId
    ? "Cannot load profile because the signed-in user has no server ID."
    : fetchErrorState;
  const [retryCount, setRetryCount] = useState(0);

  const [extraProfile, setExtraProfile] = useState({
    phone: user?.phone || "9876543210",
    department: user?.department || "Customer Service & Field Engineering",
  });

  const [errors, setErrors] = useState({});
  const [successMsg, setSuccessMsg] = useState("");
  const [apiError, setApiError] = useState("");

  useEffect(() => {
    if (missingUserId) return undefined;

    const controller = new AbortController();
    let isActive = true;

    async function loadProfile() {
      setIsLoading(true);
      setFetchError("");
      try {
        const result = await get(`/users/${encodeURIComponent(user.id)}`, {
          signal: controller.signal,
        });
        if (
          !result ||
          String(result.id) !== String(user.id) ||
          !result.name ||
          !result.email ||
          typeof result.phone !== "string" ||
          typeof result.department !== "string"
        ) {
          throw new Error("The server returned incomplete profile data.");
        }

        if (isActive) {
          const safeProfile = safeProfileData(result, "Service Executive");
          setFetchedProfile(safeProfile);
          setExtraProfile({ phone: safeProfile.phone, department: safeProfile.department });
        }
      } catch (err) {
        if (isActive && err.name !== "CanceledError" && err.name !== "AbortError") {
          setFetchError(err.message || "Could not load profile.");
        }
      } finally {
        if (isActive) setIsLoading(false);
      }
    }

    loadProfile();
    return () => {
      isActive = false;
      controller.abort();
    };
  }, [user?.id, retryCount, missingUserId]);

  const userProfile = fetchedProfile || user;
  const profileData = {
    name: userProfile?.name || "Alex Morgan",
    email: userProfile?.email || "alex.morgan@devicenexus.com",
    role: userProfile?.role || "Service Lead",
    phone: fetchedProfile?.phone || extraProfile.phone,
    department: fetchedProfile?.department || extraProfile.department,
  };
  const [editData, setEditData] = useState(profileData);

  const handleEdit = () => {
    setEditData(profileData);
    setErrors({});
    setSuccessMsg("");
    setApiError("");
    setIsEditing(true);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setErrors({});
  };

  const validate = () => {
    const newErrors = {};
    const nameError = validateName(editData.name);
    const emailError = validateEmail(editData.email);
    const phoneError = validatePhone(editData.phone);
    const departmentError = validateText(editData.department, "Department", 2, 100);

    if (nameError) newErrors.name = nameError;
    if (emailError) newErrors.email = emailError;
    if (phoneError) newErrors.phone = phoneError;
    if (departmentError) newErrors.department = departmentError;

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    if (user?.id === undefined || user?.id === null) {
      setApiError("Cannot update profile because the signed-in user has no server ID.");
      return;
    }

    const profileUpdate = {
      name: editData.name.trim(),
      email: editData.email.trim(),
      role: editData.role,
      phone: editData.phone,
      department: editData.department,
    };

    setApiError("");
    try {
      const savedUser = await patch(`/users/${encodeURIComponent(user.id)}`, profileUpdate);
      if (!savedUser || savedUser.id === undefined || savedUser.id === null) {
        throw new Error("The server did not return the updated profile.");
      }

      const safeSavedUser = safeProfileData(savedUser, profileUpdate.role);
      setFetchedProfile(safeSavedUser);
      setExtraProfile({ phone: safeSavedUser.phone, department: safeSavedUser.department });
      updateProfile(safeSavedUser);
      setIsEditing(false);
      setSuccessMsg("Profile updated successfully.");
      setTimeout(() => setSuccessMsg(""), 3500);
    } catch (err) {
      setApiError(err.message || "Could not update profile. Please try again.");
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setEditData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
    if (apiError) setApiError("");
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="User Profile"
          description="View and update your active operator account and personal details."
        />
        <div role="status" className="p-6 text-sm text-slate-500 dark:text-slate-400">
          Loading profile...
        </div>
      </div>
    );
  }

  if (fetchError) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="User Profile"
          description="View and update your active operator account and personal details."
        />
        <div role="alert" className="p-4 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/30 text-sm font-medium">
          {fetchError}
        </div>
        <Button variant="outline" onClick={() => setRetryCount((count) => count + 1)}>
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="User Profile"
        description="View and update your active operator account and personal details."
        action={
          !isEditing ? (
            <Button onClick={handleEdit}>
              <FiEdit2 className="inline mr-1" /> Edit Profile
            </Button>
          ) : null
        }
      />

      {successMsg && (
        <div className="p-4 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 flex items-center gap-3 text-sm font-medium">
          <FiCheck className="text-emerald-500 text-lg shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {apiError && (
        <div role="alert" className="p-4 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/30 text-sm font-medium">
          {apiError}
        </div>
      )}

      <div className="space-y-6">
        {/* Header Card */}
        <Card>
          <div className="flex items-center gap-5">
            <div className="w-16 h-16 rounded-2xl bg-blue-600 text-white font-bold text-2xl flex items-center justify-center shrink-0 shadow-md">
              {profileData.name.charAt(0)}
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">{profileData.name}</h2>
              <p className="text-sm text-blue-600 dark:text-blue-400 font-semibold mt-1">{profileData.role}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{profileData.email}</p>
            </div>
          </div>
        </Card>

        {/* Details Form / View */}
        <form onSubmit={handleSave}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <h3 className="text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2 mb-5 pb-3 border-b border-slate-100 dark:border-[#334155]">
                <FiUser className="text-blue-500" /> Personal Information
              </h3>

              <div className="flex flex-col gap-1.5 mb-5">
                <label htmlFor="profile-name" className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Full Name</label>
                {isEditing ? (
                  <div>
                    <input
                      type="text"
                      id="profile-name"
                      name="name"
                      value={editData.name}
                      onChange={handleChange}
                      className={`w-full px-4 py-2.5 bg-white dark:bg-[#111827] border ${
                        errors.name ? "border-rose-500" : "border-slate-300 dark:border-[#334155]"
                      } rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-500 transition-colors`}
                    />
                    {errors.name && <span className="text-xs text-rose-500 mt-1 block">{errors.name}</span>}
                  </div>
                ) : (
                  <p className="text-sm font-medium text-slate-800 dark:text-slate-200 py-1">{profileData.name}</p>
                )}
              </div>

              <div className="flex flex-col gap-1.5 mb-5">
                <label htmlFor="profile-email" className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Email Address</label>
                {isEditing ? (
                  <div>
                    <input
                      type="email"
                      id="profile-email"
                      name="email"
                      value={editData.email}
                      onChange={handleChange}
                      className={`w-full px-4 py-2.5 bg-white dark:bg-[#111827] border ${
                        errors.email ? "border-rose-500" : "border-slate-300 dark:border-[#334155]"
                      } rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-500 transition-colors`}
                    />
                    {errors.email && <span className="text-xs text-rose-500 mt-1 block">{errors.email}</span>}
                  </div>
                ) : (
                  <p className="text-sm font-medium text-slate-800 dark:text-slate-200 py-1">{profileData.email}</p>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="profile-phone" className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Direct Phone</label>
                {isEditing ? (
                  <div>
                    <input
                      type="tel"
                      id="profile-phone"
                      name="phone"
                      value={editData.phone}
                      onChange={handleChange}
                      className={`w-full px-4 py-2.5 bg-white dark:bg-[#111827] border ${
                        errors.phone ? "border-rose-500" : "border-slate-300 dark:border-[#334155]"
                      } rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-500 transition-colors`}
                    />
                    {errors.phone && <span className="text-xs text-rose-500 mt-1 block">{errors.phone}</span>}
                  </div>
                ) : (
                  <p className="text-sm font-medium text-slate-800 dark:text-slate-200 py-1">{profileData.phone}</p>
                )}
              </div>
            </Card>

            <Card>
              <h3 className="text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2 mb-5 pb-3 border-b border-slate-100 dark:border-[#334155]">
                <FiBriefcase className="text-indigo-400" /> Professional Information
              </h3>

              <div className="flex flex-col gap-1.5 mb-5">
                <label htmlFor="profile-role" className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Role / Designation</label>
                {isEditing ? (
                  <select
                    id="profile-role"
                    name="role"
                    className="w-full px-4 py-2.5 bg-white dark:bg-[#111827] border border-slate-300 dark:border-[#334155] rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-500 transition-colors cursor-pointer"
                    value={editData.role}
                    onChange={handleChange}
                  >
                    <option value="Service Lead">Service Lead</option>
                    <option value="Senior Technician">Senior Technician</option>
                    <option value="Support Executive">Support Executive</option>
                    <option value="Service Manager">Service Manager</option>
                  </select>
                ) : (
                  <p className="text-sm font-medium text-slate-800 dark:text-slate-200 py-1">{profileData.role}</p>
                )}
              </div>

              <div className="flex flex-col gap-1.5 mb-5">
                <label htmlFor="profile-department" className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Department</label>
                {isEditing ? (
                  <div>
                    <input
                      type="text"
                      id="profile-department"
                      name="department"
                      value={editData.department}
                      onChange={handleChange}
                      className={`w-full px-4 py-2.5 bg-white dark:bg-[#111827] border ${
                        errors.department ? "border-rose-500" : "border-slate-300 dark:border-[#334155]"
                      } rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-500 transition-colors`}
                    />
                    {errors.department && <span className="text-xs text-rose-500 mt-1 block">{errors.department}</span>}
                  </div>
                ) : (
                  <p className="text-sm font-medium text-slate-800 dark:text-slate-200 py-1">{profileData.department}</p>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Access Level</label>
                <p className="text-sm font-semibold text-emerald-600 dark:text-emerald-400 py-1">Full Operator & Demo Administrator</p>
              </div>
            </Card>
          </div>

          {isEditing && (
            <div className="flex gap-3 justify-end mt-7">
              <Button variant="secondary" type="button" onClick={handleCancel}>
                <FiX className="inline mr-1" /> Cancel
              </Button>
              <Button variant="primary" type="submit">
                <FiCheck className="inline mr-1" /> Save Changes
              </Button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}

export default Profile;
