import React, { useEffect, useMemo, useState } from 'react';
import { getEvents, updateEventStatus } from '../../services/events';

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

function AdminEventsPage() {
  const [events, setEvents] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('All');
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [declineReason, setDeclineReason] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    async function load() {
      setIsLoading(true);
      setError('');
      try {
        const { events: data } = await getEvents();
        setEvents(data);
      } catch (err) {
        setError(err.message || 'Failed to load events.');
      } finally {
        setIsLoading(false);
      }
    }

    load();
  }, []);

  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      const matchesTab = activeTab === 'All' || event.status === activeTab;
      if (!matchesTab) return false;

      if (!searchTerm.trim()) return true;
      const term = searchTerm.trim().toLowerCase();
      return [event.title, event.organizer, event.location, event.submittedBy, event.description]
        .join(' ')
        .toLowerCase()
        .includes(term);
    });
  }, [activeTab, events, searchTerm]);

  const updateLocalEvent = (updatedEvent) => {
    setEvents((prev) => prev.map((event) => (event.id === updatedEvent.id ? updatedEvent : event)));
    setSelectedEvent((prev) => (prev?.id === updatedEvent.id ? updatedEvent : prev));
  };

  const handleStatusChange = async (status) => {
    if (!selectedEvent) return;

    setIsSaving(true);
    setError('');
    setSuccess('');

    try {
      const { event } = await updateEventStatus(selectedEvent.id, status, declineReason);
      updateLocalEvent(event);
      setSuccess(`Event ${status === 'Approved' ? 'approved' : 'declined'} successfully.`);
      setSelectedEvent(null);
      setDeclineReason('');
    } catch (err) {
      setError(err.message || 'Failed to update event status.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">Event Approvals</h1>
        <p className="mt-1 text-gray-600 dark:text-gray-400">Review pending events created directly or generated from approved proposals.</p>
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
                  {events.filter((event) => event.status === tab).length}
                </span>
              )}
            </button>
          ))}
        </div>

        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search by title, organizer, location, or submitter..."
          className="w-full sm:w-80 px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
        />
      </div>

      {isLoading ? (
        <div className="text-center py-12 text-gray-500 dark:text-gray-400">Loading events...</div>
      ) : filteredEvents.length === 0 ? (
        <div className="text-center py-12 text-gray-500 dark:text-gray-400">No events found.</div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-5 sm:gap-6">
          {filteredEvents.map((event) => (
            <div
              key={event.id}
              onClick={() => setSelectedEvent(event)}
              className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-md transition-all cursor-pointer"
            >
              {event.announcementImageUrl ? (
                <img src={event.announcementImageUrl} alt={event.title} className="w-full h-48 object-cover" />
              ) : event.announcementVideoUrl ? (
                <video src={event.announcementVideoUrl} className="w-full h-48 object-cover" controls />
              ) : null}

              <div className="p-5">
                <div className="flex justify-between items-start mb-3 gap-3">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white line-clamp-2 flex-1">{event.title}</h3>
                  <StatusBadge status={event.status} />
                </div>

                <div className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                  <p>{event.organizer || '-'}</p>
                  <p>{event.submittedBy || '-'}</p>
                  <p>{event.submittedTo || '-'}</p>
                  <p>{event.date ? new Date(event.date).toLocaleDateString('en-PH') : '-'}</p>
                </div>

                <p className="mt-4 text-sm text-gray-600 dark:text-gray-400 line-clamp-2">{event.description}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedEvent && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 overflow-y-auto" onClick={() => setSelectedEvent(null)}>
          <div className="bg-white dark:bg-gray-800 rounded-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto shadow-2xl border border-gray-200 dark:border-gray-700" onClick={(e) => e.stopPropagation()}>
            <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center sticky top-0 bg-white dark:bg-gray-800 z-10">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">Event Details</h2>
              <button onClick={() => setSelectedEvent(null)} className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 text-2xl">
                x
              </button>
            </div>

            <div className="p-6 space-y-6">
              {selectedEvent.announcementImageUrl ? (
                <img src={selectedEvent.announcementImageUrl} alt={selectedEvent.title} className="w-full rounded-lg max-h-96 object-cover" />
              ) : selectedEvent.announcementVideoUrl ? (
                <video src={selectedEvent.announcementVideoUrl} className="w-full rounded-lg max-h-96 bg-black" controls />
              ) : null}

              <div className="flex justify-between items-start gap-4">
                <div>
                  <h3 className="text-2xl font-semibold text-gray-900 dark:text-white">{selectedEvent.title}</h3>
                  <p className="text-lg text-gray-600 dark:text-gray-400 mt-1">{selectedEvent.organizer || '-'}</p>
                </div>
                <StatusBadge status={selectedEvent.status} />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
                <div>
                  <p className="font-medium text-gray-700 dark:text-gray-300">Submitted by</p>
                  <p className="mt-1 text-gray-900 dark:text-white">{selectedEvent.submittedBy || '-'}</p>
                </div>
                <div>
                  <p className="font-medium text-gray-700 dark:text-gray-300">Date</p>
                  <p className="mt-1 text-gray-900 dark:text-white">
                    {selectedEvent.date ? new Date(selectedEvent.date).toLocaleDateString('en-PH') : '-'}
                  </p>
                </div>
                <div>
                  <p className="font-medium text-gray-700 dark:text-gray-300">Target page / department</p>
                  <p className="mt-1 text-gray-900 dark:text-white">{selectedEvent.submittedTo || '-'}</p>
                </div>
                <div>
                  <p className="font-medium text-gray-700 dark:text-gray-300">Time</p>
                  <p className="mt-1 text-gray-900 dark:text-white">{selectedEvent.time || '-'}</p>
                </div>
                <div>
                  <p className="font-medium text-gray-700 dark:text-gray-300">Location</p>
                  <p className="mt-1 text-gray-900 dark:text-white">{selectedEvent.location || '-'}</p>
                </div>
              </div>

              <div>
                <p className="font-medium text-gray-700 dark:text-gray-300 mb-2">Description</p>
                <p className="text-gray-900 dark:text-white whitespace-pre-line">{selectedEvent.description || '-'}</p>
              </div>

              {selectedEvent.attachments?.length > 0 && (
                <div>
                  <p className="font-medium text-gray-700 dark:text-gray-300 mb-2">Attachments</p>
                  <div className="space-y-2">
                    {selectedEvent.attachments.map((attachment) => (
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

              {selectedEvent.status === 'Declined' && selectedEvent.comments && (
                <div className="rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 p-4 text-sm text-red-700 dark:text-red-300">
                  <strong>Decline reason:</strong> {selectedEvent.comments}
                </div>
              )}

              {selectedEvent.status === 'Pending' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Decline reason</label>
                    <textarea
                      value={declineReason}
                      onChange={(e) => setDeclineReason(e.target.value)}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500 resize-none"
                      placeholder="Optional reason if you decline this event."
                    />
                  </div>

                  <div className="flex flex-col sm:flex-row gap-4 pt-6 border-t border-gray-200 dark:border-gray-700">
                    <button
                      disabled={isSaving}
                      onClick={() => handleStatusChange('Approved')}
                      className="flex-1 bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white px-6 py-3 rounded-lg font-medium transition"
                    >
                      {isSaving ? 'Saving...' : 'Approve Event'}
                    </button>
                    <button
                      disabled={isSaving}
                      onClick={() => handleStatusChange('Declined')}
                      className="flex-1 bg-red-600 hover:bg-red-700 disabled:bg-red-400 text-white px-6 py-3 rounded-lg font-medium transition"
                    >
                      {isSaving ? 'Saving...' : 'Decline Event'}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminEventsPage;
