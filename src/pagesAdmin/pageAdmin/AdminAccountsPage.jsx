import React, { useCallback, useEffect, useState } from 'react';
import {
  createRoleInvite,
  getAccounts,
  toggleAccountStatus,
  updateRoleAccount,
} from '../../services/admin';

const ROLE_OPTIONS = [
  { value: 'ssc', label: 'SSC Accounts' },
  { value: 'department', label: 'Department Accounts' },
];

const EMPTY_INVITE_FORM = { email: '' };

const EMPTY_EDIT_FORM = {
  fullName: '',
  email: '',
  sscPosition: '',
  sscYear: '',
  departmentName: '',
  departmentCode: '',
};

const AdminAccountsPage = () => {
  const [selectedRole, setSelectedRole] = useState('ssc');
  const [accounts, setAccounts] = useState([]);
  const [isLoadingList, setIsLoadingList] = useState(true);
  const [listError, setListError] = useState('');

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedAccount, setSelectedAccount] = useState(null);

  const [inviteForm, setInviteForm] = useState(EMPTY_INVITE_FORM);
  const [inviteError, setInviteError] = useState('');
  const [inviteLoading, setInviteLoading] = useState(false);

  const [editForm, setEditForm] = useState(EMPTY_EDIT_FORM);
  const [editError, setEditError] = useState('');
  const [editLoading, setEditLoading] = useState(false);

  const [generatedInvite, setGeneratedInvite] = useState(null);
  const [showInviteResultModal, setShowInviteResultModal] = useState(false);

  const loadAccounts = useCallback(async () => {
    setIsLoadingList(true);
    setListError('');
    try {
      const { accounts: data } = await getAccounts(selectedRole);
      setAccounts(data);
    } catch (err) {
      setListError(err.message || `Failed to load ${selectedRole} accounts.`);
    } finally {
      setIsLoadingList(false);
    }
  }, [selectedRole]);

  useEffect(() => {
    loadAccounts();
  }, [loadAccounts]);

  const filteredAccounts = accounts.filter((account) => {
    const term = searchTerm.toLowerCase();
    const matchesSearch =
      account.full_name?.toLowerCase().includes(term) ||
      account.email?.toLowerCase().includes(term) ||
      account.ssc_position?.toLowerCase().includes(term) ||
      account.department_name?.toLowerCase().includes(term) ||
      account.department_code?.toLowerCase().includes(term);

    const matchesStatus =
      statusFilter === 'All' ||
      (statusFilter === 'Active' && account.is_active) ||
      (statusFilter === 'Inactive' && !account.is_active);

    return matchesSearch && matchesStatus;
  });

  const openEditModal = (account) => {
    setSelectedAccount(account);
    setEditForm({
      fullName: account.full_name || '',
      email: account.email || '',
      sscPosition: account.ssc_position || '',
      sscYear: account.ssc_year || '',
      departmentName: account.department_name || '',
      departmentCode: account.department_code || '',
    });
    setEditError('');
    setShowEditModal(true);
  };

  const closeInviteModal = () => {
    setShowInviteModal(false);
    setInviteForm(EMPTY_INVITE_FORM);
    setInviteError('');
  };

  const closeEditModal = () => {
    setShowEditModal(false);
    setSelectedAccount(null);
    setEditForm(EMPTY_EDIT_FORM);
    setEditError('');
  };

  const handleInviteInputChange = (e) => {
    const { name, value } = e.target;
    setInviteForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleEditInputChange = (e) => {
    const { name, value } = e.target;
    setEditForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleCreateInvite = async (e) => {
    e.preventDefault();
    setInviteError('');
    setInviteLoading(true);

    try {
      const { invite } = await createRoleInvite(selectedRole, {
        email: inviteForm.email.trim().toLowerCase(),
      });

      closeInviteModal();
      setGeneratedInvite(invite);
      setShowInviteResultModal(true);
    } catch (err) {
      setInviteError(err.message || `Failed to create ${selectedRole} invite.`);
    } finally {
      setInviteLoading(false);
    }
  };

  const handleUpdateAccount = async (e) => {
    e.preventDefault();
    if (!selectedAccount) return;

    setEditError('');
    setEditLoading(true);

    try {
      const payload = selectedRole === 'ssc'
        ? {
            fullName: editForm.fullName,
            email: editForm.email,
            sscPosition: editForm.sscPosition,
            sscYear: editForm.sscYear || null,
          }
        : {
            fullName: editForm.fullName,
            email: editForm.email,
            departmentName: editForm.departmentName,
            departmentCode: editForm.departmentCode,
          };

      const { account } = await updateRoleAccount(selectedRole, selectedAccount.id, payload);
      setAccounts((prev) => prev.map((item) => (item.id === account.id ? account : item)));
      closeEditModal();
    } catch (err) {
      setEditError(err.message || `Failed to update ${selectedRole} account.`);
    } finally {
      setEditLoading(false);
    }
  };

  const handleToggleStatus = async (id) => {
    try {
      const { account } = await toggleAccountStatus(id);
      setAccounts((prev) => prev.map((item) => (item.id === account.id ? account : item)));
    } catch (err) {
      alert(err.message || 'Failed to update status.');
    }
  };

  const handleCopyInvite = async () => {
    if (!generatedInvite?.inviteUrl) return;

    try {
      await navigator.clipboard.writeText(generatedInvite.inviteUrl);
    } catch {
      window.prompt('Copy this invite link:', generatedInvite.inviteUrl);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 bg-gray-50 dark:bg-gray-900 min-h-screen transition-colors">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">Role Invitations</h1>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            Generate one-hour invite links for SSC and department signups, then manage existing accounts.
          </p>
        </div>
        <button
          onClick={() => {
            setInviteForm(EMPTY_INVITE_FORM);
            setInviteError('');
            setShowInviteModal(true);
          }}
          className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg font-medium transition flex items-center gap-2 shadow-sm"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Create {selectedRole === 'ssc' ? 'SSC' : 'Department'} Invite
        </button>
      </div>

      <div className="mb-6 flex gap-3">
        {ROLE_OPTIONS.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => setSelectedRole(option.value)}
            className={`px-4 py-2.5 rounded-lg text-sm font-medium transition ${
              selectedRole === option.value
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-white text-gray-700 border border-gray-200 hover:border-blue-300 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-700'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4 mb-6 shadow-sm">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input
            type="text"
            placeholder={`Search ${selectedRole === 'ssc' ? 'name, email, position' : 'name, email, department'}...`}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="All">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>
      </div>

      {listError && (
        <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-sm text-red-700 dark:text-red-400">
          {listError}
          <button onClick={loadAccounts} className="ml-3 underline font-medium">Retry</button>
        </div>
      )}

      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-800/50">
              <tr>
                {selectedRole === 'ssc'
                  ? ['Name', 'Email', 'Position', 'Year', 'Last Login', 'Status', 'Actions'].map((heading) => (
                      <th key={heading} className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        {heading}
                      </th>
                    ))
                  : ['Name', 'Email', 'Department', 'Code', 'Last Login', 'Status', 'Actions'].map((heading) => (
                      <th key={heading} className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        {heading}
                      </th>
                    ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {isLoadingList ? (
                <tr>
                  <td colSpan={7} className="px-6 py-10 text-center text-gray-500 dark:text-gray-400">
                    Loading accounts...
                  </td>
                </tr>
              ) : filteredAccounts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-10 text-center text-gray-500 dark:text-gray-400">
                    No {selectedRole} accounts found matching your filters.
                  </td>
                </tr>
              ) : (
                filteredAccounts.map((account) => (
                  <tr key={account.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
                    <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                      {account.full_name || '-'}
                    </td>
                    <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-600 dark:text-gray-400">
                      {account.email}
                    </td>
                    <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-600 dark:text-gray-400">
                      {selectedRole === 'ssc' ? (account.ssc_position || '-') : (account.department_name || '-')}
                    </td>
                    <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-600 dark:text-gray-400">
                      {selectedRole === 'ssc' ? (account.ssc_year || '-') : (account.department_code || '-')}
                    </td>
                    <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-600 dark:text-gray-400">
                      {account.last_sign_in_at ? new Date(account.last_sign_in_at).toLocaleString() : '-'}
                    </td>
                    <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                      <span className={`px-2.5 py-1 text-xs rounded-full font-medium ${
                        account.is_active
                          ? 'bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300'
                          : 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300'
                      }`}>
                        {account.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex gap-4">
                        <button
                          onClick={() => openEditModal(account)}
                          className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 transition-colors"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleToggleStatus(account.id)}
                          className={`transition-colors ${
                            account.is_active
                              ? 'text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300'
                              : 'text-green-600 hover:text-green-800 dark:text-green-400 dark:hover:text-green-300'
                          }`}
                        >
                          {account.is_active ? 'Deactivate' : 'Activate'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showInviteModal && (
        <Modal title={`Create ${selectedRole === 'ssc' ? 'SSC' : 'Department'} Invite`} onClose={closeInviteModal}>
          <form onSubmit={handleCreateInvite} className="space-y-5">
            {inviteError && <FormError message={inviteError} />}

            <Field label="Recipient Email *">
              <input
                type="email"
                name="email"
                value={inviteForm.email}
                onChange={handleInviteInputChange}
                required
                disabled={inviteLoading}
                className={inputCls}
              />
            </Field>

            <p className="text-sm text-gray-600 dark:text-gray-400">
              The system will generate a role-specific signup link with a token that expires in 1 hour.
            </p>

            <ModalActions onCancel={closeInviteModal} submitLabel="Generate Invite Link" loading={inviteLoading} />
          </form>
        </Modal>
      )}

      {showEditModal && selectedAccount && (
        <Modal title={`Edit ${selectedRole === 'ssc' ? 'SSC' : 'Department'} Account`} onClose={closeEditModal}>
          <form onSubmit={handleUpdateAccount} className="space-y-5">
            {editError && <FormError message={editError} />}

            <Field label="Full Name">
              <input type="text" name="fullName" value={editForm.fullName} onChange={handleEditInputChange} disabled={editLoading} className={inputCls} />
            </Field>

            <Field label="Email">
              <input type="email" name="email" value={editForm.email} onChange={handleEditInputChange} disabled={editLoading} className={inputCls} />
            </Field>

            {selectedRole === 'ssc' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <Field label="SSC Position">
                  <input type="text" name="sscPosition" value={editForm.sscPosition} onChange={handleEditInputChange} disabled={editLoading} className={inputCls} />
                </Field>
                <Field label="SSC Year">
                  <input type="number" name="sscYear" value={editForm.sscYear} onChange={handleEditInputChange} disabled={editLoading} className={inputCls} />
                </Field>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <Field label="Department Name">
                  <input type="text" name="departmentName" value={editForm.departmentName} onChange={handleEditInputChange} disabled={editLoading} className={inputCls} />
                </Field>
                <Field label="Department Code">
                  <input type="text" name="departmentCode" value={editForm.departmentCode} onChange={handleEditInputChange} disabled={editLoading} className={inputCls} />
                </Field>
              </div>
            )}

            <ModalActions onCancel={closeEditModal} submitLabel="Save Changes" loading={editLoading} />
          </form>
        </Modal>
      )}

      {showInviteResultModal && generatedInvite && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl w-full max-w-xl shadow-2xl p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center flex-shrink-0">
                <svg className="w-5 h-5 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Invite Link Ready</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Send this {generatedInvite.role.toUpperCase()} signup link to {generatedInvite.email}.
                </p>
              </div>
            </div>

            <div className="mb-4 text-sm text-gray-600 dark:text-gray-400">
              Expires: {new Date(generatedInvite.expiresAt).toLocaleString()}
            </div>

            <div className="bg-gray-100 dark:bg-gray-900 rounded-lg px-4 py-3 text-sm text-gray-900 dark:text-white break-all mb-5">
              {generatedInvite.inviteUrl}
            </div>

            <div className="flex gap-3">
              <button
                onClick={handleCopyInvite}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 rounded-lg text-sm transition"
              >
                Copy Invite Link
              </button>
              <button
                onClick={() => {
                  setShowInviteResultModal(false);
                  setGeneratedInvite(null);
                }}
                className="flex-1 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-medium py-2.5 rounded-lg text-sm transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const inputCls = 'w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-70 transition';

function Field({ label, children }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">{label}</label>
      {children}
    </div>
  );
}

function FormError({ message }) {
  return (
    <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-sm text-red-700 dark:text-red-400">
      {message}
    </div>
  );
}

function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="p-6">
          <div className="flex justify-between items-center mb-5">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">{title}</h2>
            <button onClick={onClose} className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 text-2xl leading-none">x</button>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}

function ModalActions({ onCancel, submitLabel, loading }) {
  return (
    <div className="flex justify-end gap-3 pt-5 border-t border-gray-200 dark:border-gray-700">
      <button type="button" onClick={onCancel} disabled={loading} className="px-5 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition disabled:opacity-60">
        Cancel
      </button>
      <button type="submit" disabled={loading} className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white px-6 py-2.5 rounded-lg font-medium transition disabled:cursor-not-allowed">
        {loading ? 'Saving...' : submitLabel}
      </button>
    </div>
  );
}

export default AdminAccountsPage;
