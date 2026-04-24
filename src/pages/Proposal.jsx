import React, { useEffect, useMemo, useState } from 'react';
import { createProposal, getProposals, updateProposal, uploadProposalAttachment } from '../services/proposal';

const EMPTY_FORM = {
  title: '',
  organization: '',
  description: '',
  eventDate: '',
  eventTime: '',
  location: '',
  submittedBy: '',
  submittedTo: 'Student Affairs Office',
};

const DEPARTMENT_OPTIONS = [
  'Student Affairs Office',
  'College of Computer Studies',
  'College of Business Administration',
  'College of Education',
  'College of Criminology',
  'Office of the Registrar',
];

function StatusBadge({ status }) {
  const cls =
    status === 'Approved'
      ? 'bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300'
      : status === 'Declined'
      ? 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300'
      : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-300';

  return <span className={`inline-flex px-2.5 py-1 text-xs font-medium rounded-full ${cls}`}>{status}</span>;
}

function Message({ type = 'error', text }) {
  if (!text) return null;
  const cls =
    type === 'error'
      ? 'bg-red-50 text-red-700 border-red-200 dark:bg-red-900/20 dark:text-red-300 dark:border-red-800'
      : 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/20 dark:text-blue-300 dark:border-blue-800';

  return <div className={`mb-4 p-3 border rounded-lg text-sm ${cls}`}>{text}</div>;
}

function Proposal() {
  const [proposals, setProposals] = useState([]);
  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [selectedProposal, setSelectedProposal] = useState(null);
  const [editProposalId, setEditProposalId] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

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
    return [...proposals]
      .sort((a, b) => new Date(b.submittedDate || 0) - new Date(a.submittedDate || 0))
      .filter((proposal) => {
        if (activeTab === 'pending') return proposal.status === 'Pending';
        if (activeTab === 'approved') return proposal.status === 'Approved';
        if (activeTab === 'declined') return proposal.status === 'Declined';
        return true;
      })
      .filter((proposal) => {
        if (!searchQuery.trim()) return true;
        return [
          proposal.title,
          proposal.organization,
          proposal.submittedBy,
          proposal.description,
          proposal.location,
        ]
          .join(' ')
          .toLowerCase()
          .includes(searchQuery.trim().toLowerCase());
      });
  }, [activeTab, proposals, searchQuery]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    setSelectedFiles(Array.from(e.target.files || []));
  };

  const removeFile = (index) => {
    setSelectedFiles((prev) => prev.filter((_, fileIndex) => fileIndex !== index));
  };

  const openCreateModal = () => {
    setEditProposalId(null);
    setFormData(EMPTY_FORM);
    setSelectedFiles([]);
    setInfo('');
    setError('');
    setShowForm(true);
  };

  const openEditModal = (proposal) => {
    setEditProposalId(proposal.id);
    setFormData({
      title: proposal.title,
      organization: proposal.organization,
      description: proposal.description,
      eventDate: proposal.eventDate,
      eventTime: proposal.eventTime || '',
      location: proposal.location || '',
      submittedBy: proposal.submittedBy || '',
      submittedTo: proposal.submittedTo || 'Student Affairs Office',
    });
    setSelectedFiles([]);
    setInfo('');
    setError('');
    setShowForm(true);
    setSelectedProposal(null);
  };

  const closeModal = () => {
    setShowForm(false);
    setEditProposalId(null);
    setSelectedFiles([]);
    setFormData(EMPTY_FORM);
  };

  const uploadSelectedFiles = async () => {
    if (!selectedFiles.length) return [];

    const uploadedAttachments = [];
    for (const file of selectedFiles) {
      const { attachment } = await uploadProposalAttachment(file);
      uploadedAttachments.push(attachment);
    }
    return uploadedAttachments;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');

    if (!formData.title || !formData.organization || !formData.description || !formData.eventDate || !formData.submittedBy) {
      setError('Please fill in all required fields.');
      return;
    }

    setIsSaving(true);
    try {
      const uploadedAttachments = await uploadSelectedFiles();

      if (editProposalId) {
        const existingProposal = proposals.find((item) => item.id === editProposalId);
        const { proposal } = await updateProposal(editProposalId, {
          ...formData,
          attachments: [...(existingProposal?.attachments || []), ...uploadedAttachments],
        });
        setProposals((prev) => prev.map((item) => (item.id === proposal.id ? proposal : item)));
        setInfo('Proposal updated successfully.');
      } else {
        const { proposal } = await createProposal({
          ...formData,
          attachments: uploadedAttachments,
        });
        setProposals((prev) => [proposal, ...prev]);
        setInfo('Proposal submitted successfully.');
      }

      closeModal();
    } catch (err) {
      setError(err.message || 'Failed to save proposal.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 px-4 py-6 sm:px-6 lg:px-8 transition-colors duration-300">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">Event Proposals</h1>
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">Create proposals and upload files to Google Drive through the backend</p>
          </div>
          <button onClick={openCreateModal} className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg font-medium transition">
            New Proposal
          </button>
        </div>

        <Message type="error" text={error && !showForm ? error : ''} />
        <Message type="info" text={info && !showForm ? info : ''} />

        <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="border-b border-gray-200 dark:border-gray-700 flex space-x-6 overflow-x-auto">
            {['all', 'pending', 'approved', 'declined'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`pb-3 px-1 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                  activeTab === tab
                    ? 'border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400'
                    : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
                }`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>

          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search proposals..."
            className="w-full sm:w-80 px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
          />
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-800/50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Title</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider hidden sm:table-cell">Organization</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider hidden md:table-cell">Submitted By</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Event Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {isLoading ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-gray-500 dark:text-gray-400">Loading proposals...</td>
                  </tr>
                ) : filteredProposals.length ? (
                  filteredProposals.map((proposal) => (
                    <tr key={proposal.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">{proposal.title}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400 hidden sm:table-cell">{proposal.organization || '-'}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400 hidden md:table-cell">{proposal.submittedBy || '-'}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                        {proposal.eventDate ? new Date(proposal.eventDate).toLocaleDateString('en-PH', { year: 'numeric', month: 'short', day: 'numeric' }) : '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <StatusBadge status={proposal.status} />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <button
                          onClick={() => setSelectedProposal(proposal)}
                          className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 font-medium"
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-gray-500 dark:text-gray-400">
                      No proposals found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {showForm && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-gray-800 rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto border border-gray-200 dark:border-gray-700 shadow-2xl">
              <div className="p-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">{editProposalId ? 'Edit Proposal' : 'Create New Proposal'}</h2>
                  <button onClick={closeModal} className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 text-2xl leading-none">x</button>
                </div>

                <Message type="error" text={error && showForm ? error : ''} />

                <form onSubmit={handleSubmit}>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Event Title *</label>
                      <input type="text" name="title" value={formData.title} onChange={handleInputChange} required className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Organization *</label>
                      <input type="text" name="organization" value={formData.organization} onChange={handleInputChange} required className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description *</label>
                      <textarea name="description" value={formData.description} onChange={handleInputChange} rows={4} required className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Event Date *</label>
                      <input type="date" name="eventDate" value={formData.eventDate} onChange={handleInputChange} required className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Event Time</label>
                      <input type="text" name="eventTime" value={formData.eventTime} onChange={handleInputChange} placeholder="e.g. 2:00 PM - 5:00 PM" className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Location</label>
                      <input type="text" name="location" value={formData.location} onChange={handleInputChange} className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Submitted By *</label>
                      <input type="text" name="submittedBy" value={formData.submittedBy} onChange={handleInputChange} required className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Submit To *</label>
                      <select
                        name="submittedTo"
                        value={formData.submittedTo}
                        onChange={handleInputChange}
                        required
                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        {DEPARTMENT_OPTIONS.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Attachments</label>
                      <input type="file" multiple onChange={handleFileChange} className="block w-full text-sm text-gray-900 dark:text-gray-300 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 dark:file:bg-blue-900/30 dark:file:text-blue-300 dark:hover:file:bg-blue-900/50" />
                      {selectedFiles.length > 0 && (
                        <div className="mt-3 space-y-2">
                          {selectedFiles.map((file, index) => (
                            <div key={`${file.name}-${index}`} className="flex items-center justify-between bg-gray-100 dark:bg-gray-700 px-3 py-2 rounded-lg text-sm">
                              <span className="truncate">{file.name}</span>
                              <button type="button" onClick={() => removeFile(index)} className="ml-3 text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300">
                                Remove
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mt-8 flex justify-end gap-3">
                    <button type="button" onClick={closeModal} className="px-5 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition">Cancel</button>
                    <button type="submit" disabled={isSaving} className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white px-6 py-2.5 rounded-lg font-medium transition">
                      {isSaving ? 'Uploading...' : editProposalId ? 'Save Changes' : 'Submit Proposal'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {selectedProposal && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" onClick={() => setSelectedProposal(null)}>
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 sm:p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-gray-200 dark:border-gray-700 shadow-2xl" onClick={(e) => e.stopPropagation()}>
              <div className="flex justify-between items-start mb-6">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white pr-4">{selectedProposal.title}</h2>
                <div className="flex items-center gap-2 shrink-0">
                  <StatusBadge status={selectedProposal.status} />
                  <button onClick={() => setSelectedProposal(null)} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 text-2xl leading-none transition-colors" aria-label="Close">
                    x
                  </button>
                </div>
              </div>

              <div className="space-y-5 text-gray-700 dark:text-gray-300">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Organization</p>
                    <p className="font-medium">{selectedProposal.organization || '-'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Submitted By</p>
                    <p className="font-medium">{selectedProposal.submittedBy || '-'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Submitted To</p>
                    <p className="font-medium">{selectedProposal.submittedTo || '-'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Submitted Date</p>
                    <p className="font-medium">{selectedProposal.submittedDate ? new Date(selectedProposal.submittedDate).toLocaleDateString('en-PH', { year: 'numeric', month: 'long', day: 'numeric' }) : '-'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Event Date & Time</p>
                    <p className="font-medium">
                      {selectedProposal.eventDate ? new Date(selectedProposal.eventDate).toLocaleDateString('en-PH', { year: 'numeric', month: 'short', day: 'numeric' }) : '-'}
                      {selectedProposal.eventTime ? ` • ${selectedProposal.eventTime}` : ''}
                    </p>
                  </div>
                  <div className="sm:col-span-2">
                    <p className="text-xs text-gray-500 dark:text-gray-400">Location</p>
                    <p className="font-medium">{selectedProposal.location || 'Not specified'}</p>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Description</h3>
                  <p className="whitespace-pre-line leading-relaxed">{selectedProposal.description}</p>
                </div>

                {selectedProposal.attachments?.length > 0 && (
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Attachments</h3>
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
              </div>

              <div className="mt-8 flex justify-end gap-3">
                {selectedProposal.status !== 'Approved' && (
                  <button onClick={() => openEditModal(selectedProposal)} className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition font-medium">
                    Edit Proposal
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Proposal;
