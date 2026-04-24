import React, { useEffect, useMemo, useState } from 'react';
import { getProposals, updateProposalStatus } from '../../services/proposal';

function StatusBadge({ status }) {
  const cls =
    status === 'Approved'
      ? 'bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300'
      : status === 'Declined'
      ? 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300'
      : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-300';

  return <span className={`px-3 py-1 text-xs font-medium rounded-full ${cls}`}>{status}</span>;
}

function Alert({ kind = 'error', text }) {
  if (!text) return null;
  const cls =
    kind === 'success'
      ? 'bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-300 dark:border-green-800'
      : 'bg-red-50 text-red-700 border-red-200 dark:bg-red-900/20 dark:text-red-300 dark:border-red-800';
  return <div className={`mb-4 p-3 border rounded-lg text-sm ${cls}`}>{text}</div>;
}

function AdminProposals() {
  const [proposals, setProposals] = useState([]);
  const [activeTab, setActiveTab] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProposal, setSelectedProposal] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    async function load() {
      setIsLoading(true);
      setError('');
      try {
        const { proposals: data } = await getProposals();
        setProposals(data);
      } catch (err) {
        setError(err.message || 'Failed to load proposals.');
      } finally {
        setIsLoading(false);
      }
    }

    load();
  }, []);

  const filteredProposals = useMemo(() => {
    return proposals.filter((proposal) => {
      const matchesTab = activeTab === 'All' || proposal.status.toLowerCase() === activeTab.toLowerCase();
      if (!matchesTab) return false;
      if (!searchQuery.trim()) return true;
      return [proposal.title, proposal.organization, proposal.submittedBy, proposal.submittedEmail, proposal.description]
        .join(' ')
        .toLowerCase()
        .includes(searchQuery.trim().toLowerCase());
    });
  }, [activeTab, proposals, searchQuery]);

  const updateLocalProposal = (updatedProposal) => {
    setProposals((prev) => prev.map((proposal) => (proposal.id === updatedProposal.id ? updatedProposal : proposal)));
    setSelectedProposal((prev) => (prev?.id === updatedProposal.id ? updatedProposal : prev));
  };

  const handleStatusChange = async (proposal, status) => {
    setActionLoading(true);
    setError('');
    setSuccess('');
    try {
      const { proposal: updatedProposal } = await updateProposalStatus(proposal.id, status);
      updateLocalProposal(updatedProposal);
      setSuccess(`Proposal ${status === 'Approved' ? 'approved' : 'declined'} successfully.`);
    } catch (err) {
      setError(err.message || 'Failed to update proposal status.');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">Review Event Proposals</h1>
        <p className="mt-1 text-gray-600 dark:text-gray-400">Approve or decline proposals submitted through the backend API</p>
      </div>

      <Alert text={error} />
      <Alert kind="success" text={success} />

      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex border-b border-gray-200 dark:border-gray-700 overflow-x-auto">
          {['All', 'Pending', 'Approved', 'Declined'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-5 py-3 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
                activeTab === tab
                  ? 'border-blue-600 text-blue-700 dark:border-blue-500 dark:text-blue-400'
                  : 'border-transparent text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200'
              }`}
            >
              {tab}
              {tab !== 'All' && (
                <span className="ml-2 px-2 py-0.5 text-xs rounded-full bg-gray-200 dark:bg-gray-700">
                  {proposals.filter((proposal) => proposal.status === tab).length}
                </span>
              )}
            </button>
          ))}
        </div>

        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search by title, org, or submitter..."
          className="w-full sm:w-72 lg:w-80 px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
        />
      </div>

      {isLoading ? (
        <div className="text-center py-12 text-gray-500 dark:text-gray-400">Loading proposals...</div>
      ) : filteredProposals.length === 0 ? (
        <div className="text-center py-12 text-gray-500 dark:text-gray-400">
          <p className="text-lg">No proposals found</p>
          <p className="mt-2">Try changing the filter or search term</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-5 sm:gap-6">
          {filteredProposals.map((proposal) => (
            <div
              key={proposal.id}
              onClick={() => setSelectedProposal(proposal)}
              className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-md transition-all cursor-pointer"
            >
              <div className="p-5">
                <div className="flex justify-between items-start mb-3 gap-3">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white line-clamp-2 flex-1">{proposal.title}</h3>
                  <StatusBadge status={proposal.status} />
                </div>

                <div className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                  <p>{proposal.organization || '-'}</p>
                  <p>{proposal.submittedBy || '-'}</p>
                  <p>{proposal.eventDate ? new Date(proposal.eventDate).toLocaleDateString('en-PH') : '-'}</p>
                </div>

                <p className="mt-4 text-sm text-gray-600 dark:text-gray-400 line-clamp-2">{proposal.description}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedProposal && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4 overflow-y-auto" onClick={() => setSelectedProposal(null)}>
          <div className="bg-white dark:bg-gray-800 rounded-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto shadow-2xl border border-gray-200 dark:border-gray-700" onClick={(e) => e.stopPropagation()}>
            <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center sticky top-0 bg-white dark:bg-gray-800 z-10">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">Proposal Details</h2>
              <button onClick={() => setSelectedProposal(null)} className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 text-2xl">
                x
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div className="flex justify-between items-start gap-4">
                <div>
                  <h3 className="text-2xl font-semibold text-gray-900 dark:text-white">{selectedProposal.title}</h3>
                  <p className="text-lg text-gray-600 dark:text-gray-400 mt-1">{selectedProposal.organization || '-'}</p>
                </div>
                <StatusBadge status={selectedProposal.status} />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
                <div>
                  <p className="font-medium text-gray-700 dark:text-gray-300">Submitted by</p>
                  <p className="mt-1 text-gray-900 dark:text-white">{selectedProposal.submittedBy || '-'}</p>
                </div>
                <div>
                  <p className="font-medium text-gray-700 dark:text-gray-300">Submitted on</p>
                  <p className="mt-1 text-gray-900 dark:text-white">
                    {selectedProposal.submittedDate ? new Date(selectedProposal.submittedDate).toLocaleDateString('en-PH') : '-'}
                  </p>
                </div>
                <div>
                  <p className="font-medium text-gray-700 dark:text-gray-300">Event Date & Time</p>
                  <p className="mt-1 text-gray-900 dark:text-white">
                    {selectedProposal.eventDate ? new Date(selectedProposal.eventDate).toLocaleDateString('en-PH') : '-'}
                    {selectedProposal.eventTime ? ` • ${selectedProposal.eventTime}` : ''}
                  </p>
                </div>
                <div>
                  <p className="font-medium text-gray-700 dark:text-gray-300">Location</p>
                  <p className="mt-1 text-gray-900 dark:text-white">{selectedProposal.location || 'Not specified'}</p>
                </div>
              </div>

              <div>
                <p className="font-medium text-gray-700 dark:text-gray-300 mb-2">Description</p>
                <p className="text-gray-900 dark:text-white whitespace-pre-line">{selectedProposal.description}</p>
              </div>

              {selectedProposal.attachments?.length > 0 && (
                <div>
                  <p className="font-medium text-gray-700 dark:text-gray-300 mb-2">Attachments</p>
                  <div className="space-y-2">
                    {selectedProposal.attachments.map((attachment) => (
                      <a
                        key={attachment.id || attachment.webViewLink}
                        href={attachment.webViewLink || attachment.webContentLink}
                        target="_blank"
                        rel="noreferrer"
                        className="block px-3 py-2 rounded-lg bg-gray-100 dark:bg-gray-700 text-blue-600 dark:text-blue-300 hover:underline"
                      >
                        {attachment.name || 'Attachment'}
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {selectedProposal.status === 'Pending' && (
                <div className="flex flex-col sm:flex-row gap-4 pt-6 border-t border-gray-200 dark:border-gray-700">
                  <button
                    disabled={actionLoading}
                    onClick={() => handleStatusChange(selectedProposal, 'Approved')}
                    className="flex-1 bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white px-6 py-3 rounded-lg font-medium transition"
                  >
                    {actionLoading ? 'Saving...' : 'Approve Proposal'}
                  </button>
                  <button
                    disabled={actionLoading}
                    onClick={() => handleStatusChange(selectedProposal, 'Declined')}
                    className="flex-1 bg-red-600 hover:bg-red-700 disabled:bg-red-400 text-white px-6 py-3 rounded-lg font-medium transition"
                  >
                    {actionLoading ? 'Saving...' : 'Decline Proposal'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminProposals;
