import React, { useEffect, useMemo, useState } from 'react';
import {
  createEvent,
  generateAnnouncement,
  getEvents,
  publishAnnouncement,
  removeAnnouncementMedia,
  updateAnnouncement,
  updateEvent,
  uploadAnnouncementMedia,
} from '../services/events';
import { uploadProposalAttachment } from '../services/proposal';
import { getStoredUser } from '../services/auth';

const DEPARTMENT_OPTIONS = [
  'Student Affairs Office',
  'College of Computer Studies',
  'College of Business Administration',
  'College of Education',
  'College of Criminology',
  'Office of the Registrar',
];

const EMPTY_FORM = {
  title: '',
  date: '',
  time: '',
  location: '',
  organizer: '',
  description: '',
  submittedTo: 'Student Affairs Office',
};

function StatusBadge({ status }) {
  const cls =
    status === 'Approved'
      ? 'bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300'
      : status === 'Declined'
      ? 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300'
      : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-300';

  return <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${cls}`}>{status}</span>;
}

function Message({ type = 'error', text }) {
  if (!text) return null;
  const cls =
    type === 'error'
      ? 'border-red-200 bg-red-50 text-red-700 dark:border-red-800 dark:bg-red-900/20 dark:text-red-300'
      : 'border-green-200 bg-green-50 text-green-700 dark:border-green-800 dark:bg-green-900/20 dark:text-green-300';

  return <div className={`mb-4 rounded-lg border p-3 text-sm ${cls}`}>{text}</div>;
}

function getPublishStatus(event) {
  if (event.announcementPublishedAt) {
    return {
      label: `Published on ${new Date(event.announcementPublishedAt).toLocaleString('en-PH')}`,
      tone: 'text-green-700 dark:text-green-300',
    };
  }

  if (event.announcementPublishAt) {
    return {
      label: `Scheduled for ${new Date(event.announcementPublishAt).toLocaleString('en-PH')}`,
      tone: 'text-amber-700 dark:text-amber-300',
    };
  }

  return {
    label: 'Draft only. It is not yet visible on the Announcements page.',
    tone: 'text-gray-500 dark:text-gray-400',
  };
}

function Events() {
  const currentUser = getStoredUser();
  const [events, setEvents] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [editEventId, setEditEventId] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [isSaving, setIsSaving] = useState(false);
  const [announcementDraft, setAnnouncementDraft] = useState({ announcementTitle: '', announcementContent: '' });
  const [isEditingAnnouncement, setIsEditingAnnouncement] = useState(false);
  const [publishAtDraft, setPublishAtDraft] = useState('');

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
    return [...events]
      .sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0))
      .filter((event) => {
        if (!searchTerm.trim()) return true;
        const term = searchTerm.trim().toLowerCase();
        return [
          event.title,
          event.organizer,
          event.location,
          event.description,
          event.status,
          event.submittedTo,
        ]
          .join(' ')
          .toLowerCase()
          .includes(term);
      });
  }, [events, searchTerm]);

  const canManageAnnouncement =
    !!selectedEvent &&
    selectedEvent.status === 'Approved' &&
    (selectedEvent.submittedBy === currentUser?.email || currentUser?.role === 'administrator');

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
    setEditEventId(null);
    setFormData(EMPTY_FORM);
    setSelectedFiles([]);
    setShowForm(true);
    setError('');
    setSuccess('');
  };

  const openEditModal = (event) => {
    setEditEventId(event.id);
    setFormData({
      title: event.title,
      date: event.date,
      time: event.time || '',
      location: event.location || '',
      organizer: event.organizer || '',
      description: event.description || '',
      submittedTo: event.submittedTo || 'Student Affairs Office',
    });
    setSelectedFiles([]);
    setShowForm(true);
    setSelectedEvent(null);
    setError('');
    setSuccess('');
  };

  const closeModal = () => {
    setShowForm(false);
    setEditEventId(null);
    setFormData(EMPTY_FORM);
    setSelectedFiles([]);
  };

  const syncEvent = (updatedEvent) => {
    setEvents((prev) => prev.map((item) => (item.id === updatedEvent.id ? updatedEvent : item)));
    setSelectedEvent((prev) => (prev?.id === updatedEvent.id ? updatedEvent : prev));
  };

  const openEventDetails = (event) => {
    setSelectedEvent(event);
    setIsEditingAnnouncement(false);
    setAnnouncementDraft({
      announcementTitle: event.announcementTitle || event.title || '',
      announcementContent: event.announcementContent || event.description || '',
    });
    setPublishAtDraft(event.announcementPublishAt ? event.announcementPublishAt.slice(0, 16) : '');
    setError('');
    setSuccess('');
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
    setIsSaving(true);
    setError('');
    setSuccess('');

    if (!formData.title || !formData.date || !formData.submittedTo) {
      setError('Title, date, and submit-to department are required.');
      setIsSaving(false);
      return;
    }

    try {
      const uploadedAttachments = await uploadSelectedFiles();

      if (editEventId) {
        const existingEvent = events.find((event) => event.id === editEventId);
        const { event } = await updateEvent(editEventId, {
          ...formData,
          attachments: [...(existingEvent?.attachments || []), ...uploadedAttachments],
        });
        syncEvent(event);
        setSuccess('Event updated and sent back for approval.');
      } else {
        const { event } = await createEvent({
          ...formData,
          attachments: uploadedAttachments,
        });
        setEvents((prev) => [event, ...prev]);
        setSuccess('Event submitted and is now waiting for approval.');
      }

      closeModal();
    } catch (err) {
      setError(err.message || 'Failed to save event.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleAnnouncementInputChange = (e) => {
    const { name, value } = e.target;
    setAnnouncementDraft((prev) => ({ ...prev, [name]: value }));
  };

  const handleAnnouncementSave = async () => {
    if (!selectedEvent) return;

    setIsSaving(true);
    setError('');
    setSuccess('');

    try {
      const { event } = await updateAnnouncement(selectedEvent.id, announcementDraft);
      syncEvent(event);
      setIsEditingAnnouncement(false);
      setSuccess('Announcement draft saved.');
    } catch (err) {
      setError(err.message || 'Failed to update announcement.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleAnnouncementGenerate = async (mode) => {
    if (!selectedEvent) return;

    setIsSaving(true);
    setError('');
    setSuccess('');

    try {
      const { event } = await generateAnnouncement(selectedEvent.id, mode);
      syncEvent(event);
      setAnnouncementDraft({
        announcementTitle: event.announcementTitle || event.title || '',
        announcementContent: event.announcementContent || event.description || '',
      });
      setSuccess(
        mode === 'image'
          ? 'Announcement image generated from the event.'
          : mode === 'text'
          ? 'Announcement caption generated from the event.'
          : 'Announcement caption and image generated from the event.'
      );
    } catch (err) {
      setError(err.message || 'Failed to generate announcement.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleAnnouncementImageUpload = async (e) => {
    if (!selectedEvent) return;
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    setIsSaving(true);
    setError('');
    setSuccess('');

    try {
      const { event } = await uploadAnnouncementMedia(selectedEvent.id, files);
      syncEvent(event);
      setSuccess('Announcement media uploaded.');
    } catch (err) {
      setError(err.message || 'Failed to upload announcement media.');
    } finally {
      e.target.value = '';
      setIsSaving(false);
    }
  };

  const handleAnnouncementImageRemove = async (mediaId) => {
    if (!selectedEvent) return;

    setIsSaving(true);
    setError('');
    setSuccess('');

    try {
      const { event } = await removeAnnouncementMedia(selectedEvent.id, mediaId);
      syncEvent(event);
      setSuccess('Announcement media removed.');
    } catch (err) {
      setError(err.message || 'Failed to remove announcement media.');
    } finally {
      setIsSaving(false);
    }
  };

  const handlePublishAnnouncement = async (mode = 'now') => {
    if (!selectedEvent) return;

    setIsSaving(true);
    setError('');
    setSuccess('');

    try {
      const publishAt = mode === 'schedule' ? publishAtDraft : '';
      if (mode === 'schedule' && !publishAt) {
        throw new Error('Select a schedule before saving it.');
      }

      const { event } = await publishAnnouncement(selectedEvent.id, publishAt);
      syncEvent(event);
      setPublishAtDraft(event.announcementPublishAt ? event.announcementPublishAt.slice(0, 16) : '');
      setSuccess(
        mode === 'schedule'
          ? 'Announcement scheduled. Cron will post it to the matching Facebook page when the time arrives.'
          : 'Announcement is now live in the app and queued for cron-based Facebook posting.'
      );
    } catch (err) {
      setError(err.message || 'Failed to publish announcement.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 transition-colors duration-300 dark:bg-gray-900 sm:p-6">
      <div className="mb-6 sm:mb-8">
        <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white sm:text-3xl">Events</h1>
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-400 sm:text-base">
              Approved proposals appear here automatically, and the submit-to department now controls which Facebook page receives the auto-post.
            </p>
          </div>

          <button
            onClick={openCreateModal}
            className="w-full rounded-lg bg-blue-600 px-5 py-2.5 font-medium text-white transition hover:bg-blue-700 sm:w-auto"
          >
            Create Event
          </button>
        </div>

        <Message text={error && !showForm ? error : ''} />
        <Message type="success" text={success && !showForm ? success : ''} />

        <div className="relative max-w-xl">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search events by title, organizer, location, or department..."
            className="w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-10 pr-4 text-gray-900 shadow-sm transition placeholder:text-gray-500 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200 dark:placeholder:text-gray-400"
          />
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
            <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
        {isLoading ? (
          <div className="col-span-full py-12 text-center text-gray-500 dark:text-gray-400">Loading events...</div>
        ) : filteredEvents.length === 0 ? (
          <div className="col-span-full py-12 text-center text-gray-500 dark:text-gray-400">No events found.</div>
        ) : (
          filteredEvents.map((event) => {
            const publishStatus = getPublishStatus(event);

            return (
              <div
                key={event.id}
                onClick={() => openEventDetails(event)}
                className="cursor-pointer overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md dark:border-gray-700 dark:bg-gray-800"
              >
                {event.announcementImageUrl ? (
                  <img src={event.announcementImageUrl} alt={event.title} className="h-48 w-full object-cover" />
                ) : event.announcementVideoUrl ? (
                  <video src={event.announcementVideoUrl} className="h-48 w-full object-cover" controls />
                ) : null}

                <div className="p-5">
                  <div className="mb-3 flex items-start justify-between gap-3">
                    <h3 className="line-clamp-2 text-lg font-semibold text-gray-900 dark:text-white">{event.title}</h3>
                    <StatusBadge status={event.status} />
                  </div>

                  <div className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                    <p>{event.date || '-'}</p>
                    <p>{event.time || 'Time to be announced'}</p>
                    <p>{event.location || 'Location to be announced'}</p>
                    <p>{event.organizer || '-'}</p>
                    <p className="font-medium text-blue-700 dark:text-blue-300">Facebook page target: {event.submittedTo || 'DEFAULT'}</p>
                  </div>

                  <p className="mt-4 line-clamp-3 text-sm text-gray-600 dark:text-gray-400">{event.description}</p>
                  <p className={`mt-4 text-xs font-medium ${publishStatus.tone}`}>{publishStatus.label}</p>
                </div>
              </div>
            );
          })
        )}
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
            <h2 className="mb-4 text-xl font-bold text-gray-900 dark:text-white">{editEventId ? 'Edit Event' : 'Create Event'}</h2>

            <Message text={error && showForm ? error : ''} />

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Title *</label>
                  <input name="title" value={formData.title} onChange={handleInputChange} required className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-900 dark:text-white" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Date *</label>
                  <input type="date" name="date" value={formData.date} onChange={handleInputChange} required className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-900 dark:text-white" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Time</label>
                  <input name="time" value={formData.time} onChange={handleInputChange} className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-900 dark:text-white" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Location</label>
                  <input name="location" value={formData.location} onChange={handleInputChange} className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-900 dark:text-white" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Organizer</label>
                  <input name="organizer" value={formData.organizer} onChange={handleInputChange} className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-900 dark:text-white" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Submit To Department *</label>
                  <select
                    name="submittedTo"
                    value={formData.submittedTo}
                    onChange={handleInputChange}
                    required
                    className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-900 dark:text-white"
                  >
                    {DEPARTMENT_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Description</label>
                  <textarea name="description" value={formData.description} onChange={handleInputChange} rows={5} className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-900 dark:text-white" />
                </div>
                <div className="md:col-span-2 rounded-xl border border-blue-200 bg-blue-50/70 p-3 text-sm text-blue-800 dark:border-blue-800 dark:bg-blue-950/20 dark:text-blue-200">
                  Selecting the department here controls which Facebook page the announcement cron will use.
                </div>
                <div className="md:col-span-2">
                  <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Attachments</label>
                  <input type="file" multiple onChange={handleFileChange} className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-gray-900 dark:border-gray-600 dark:bg-gray-900 dark:text-white" />
                  {selectedFiles.length > 0 && (
                    <div className="mt-2 space-y-2">
                      {selectedFiles.map((file, index) => (
                        <div key={`${file.name}-${index}`} className="flex items-center justify-between rounded-lg bg-gray-100 px-3 py-2 text-sm dark:bg-gray-700">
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

              <div className="flex justify-end gap-3 border-t border-gray-200 pt-4 dark:border-gray-700">
                <button type="button" onClick={closeModal} className="rounded-md bg-gray-200 px-4 py-2 text-gray-800 dark:bg-gray-700 dark:text-gray-200">
                  Cancel
                </button>
                <button type="submit" disabled={isSaving} className="rounded-md bg-blue-600 px-5 py-2 font-medium text-white hover:bg-blue-700 disabled:bg-blue-400">
                  {isSaving ? 'Saving...' : editEventId ? 'Save Changes' : 'Submit Event'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={() => setSelectedEvent(null)}>
          <div className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-800 sm:p-8" onClick={(e) => e.stopPropagation()}>
            <Message text={error && selectedEvent ? error : ''} />
            <Message type="success" text={success && selectedEvent ? success : ''} />

            <div className="mb-5 flex items-start justify-between gap-3">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{selectedEvent.title}</h2>
                <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                  Target Facebook page: <span className="font-semibold text-blue-700 dark:text-blue-300">{selectedEvent.submittedTo || 'DEFAULT'}</span>
                </p>
              </div>
              <StatusBadge status={selectedEvent.status} />
            </div>

            <div className="mb-6 grid grid-cols-1 gap-4 rounded-xl border border-gray-200 bg-gray-50 p-4 text-sm text-gray-600 dark:border-gray-700 dark:bg-gray-900/40 dark:text-gray-300 md:grid-cols-2">
              <p><strong>Date:</strong> {selectedEvent.date || '-'}</p>
              <p><strong>Time:</strong> {selectedEvent.time || '-'}</p>
              <p><strong>Location:</strong> {selectedEvent.location || '-'}</p>
              <p><strong>Organizer:</strong> {selectedEvent.organizer || '-'}</p>
              <p className="md:col-span-2"><strong>Description:</strong> {selectedEvent.description || '-'}</p>
            </div>

            <div className="mb-6 rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-900/40">
              <div className="border-b border-gray-200 p-4 dark:border-gray-700">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-600 text-sm font-bold text-white">
                    {(selectedEvent.submittedTo || 'FB').slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">{selectedEvent.submittedTo || 'Department Page'}</h3>
                    <p className={`text-xs font-medium ${getPublishStatus(selectedEvent).tone}`}>{getPublishStatus(selectedEvent).label}</p>
                  </div>
                </div>
              </div>

              <div className="p-4">
                {canManageAnnouncement && isEditingAnnouncement ? (
                  <div className="space-y-4">
                    <input
                      name="announcementTitle"
                      value={announcementDraft.announcementTitle}
                      onChange={handleAnnouncementInputChange}
                      placeholder="Write a headline..."
                      className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-3 text-lg font-semibold text-gray-900 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
                    />
                    <textarea
                      name="announcementContent"
                      value={announcementDraft.announcementContent}
                      onChange={handleAnnouncementInputChange}
                      rows={8}
                      placeholder="What's happening for this event?"
                      className="w-full rounded-2xl border border-gray-300 bg-gray-50 px-4 py-3 text-sm leading-relaxed text-gray-900 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
                    />
                  </div>
                ) : (
                  <div className="space-y-4">
                    <h4 className="text-xl font-semibold text-gray-900 dark:text-white">
                      {selectedEvent.announcementTitle || selectedEvent.title}
                    </h4>
                    <p className="whitespace-pre-line text-sm leading-relaxed text-gray-700 dark:text-gray-300">
                      {selectedEvent.announcementContent || selectedEvent.description || '-'}
                    </p>
                  </div>
                )}

                {Array.isArray(selectedEvent.announcementMediaAttachments) && selectedEvent.announcementMediaAttachments.length > 0 ? (
                  <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {selectedEvent.announcementMediaAttachments.map((media) => (
                      <div key={media.id || media.url} className="overflow-hidden rounded-2xl border border-gray-200 dark:border-gray-700">
                        {media.type === 'video' ? (
                          <video src={media.url} controls className="max-h-[26rem] w-full bg-black" />
                        ) : (
                          <img
                            src={media.url}
                            alt={media.name || selectedEvent.announcementTitle || selectedEvent.title}
                            className="max-h-[26rem] w-full object-cover"
                          />
                        )}
                      </div>
                    ))}
                  </div>
                ) : selectedEvent.announcementImageUrl ? (
                  <div className="mt-4 overflow-hidden rounded-2xl border border-gray-200 dark:border-gray-700">
                    <img
                      src={selectedEvent.announcementImageUrl}
                      alt={selectedEvent.announcementTitle || selectedEvent.title}
                      className="max-h-[30rem] w-full object-cover"
                    />
                  </div>
                ) : null}
              </div>
            </div>

            {selectedEvent.attachments?.length > 0 && (
              <div className="mb-6">
                <h3 className="mb-2 text-lg font-semibold text-gray-900 dark:text-white">Attachments</h3>
                <div className="space-y-2">
                  {selectedEvent.attachments.map((attachment) => (
                    <a
                      key={attachment.id || attachment.webViewLink}
                      href={attachment.webViewLink || attachment.webContentLink}
                      target="_blank"
                      rel="noreferrer"
                      className="block rounded-lg bg-gray-100 px-3 py-2 text-blue-600 hover:underline dark:bg-gray-700 dark:text-blue-300"
                    >
                      {attachment.name || 'Attachment'}
                    </a>
                  ))}
                </div>
              </div>
            )}

            {selectedEvent.status === 'Declined' && selectedEvent.comments && (
              <div className="mb-6 rounded-lg bg-red-50 p-4 text-red-700 dark:bg-red-900/30 dark:text-red-300">
                <strong>Decline reason:</strong> {selectedEvent.comments}
              </div>
            )}

            {canManageAnnouncement && (
              <div className="mb-6 rounded-2xl border border-blue-200 bg-blue-50/60 p-5 dark:border-blue-800 dark:bg-blue-950/20">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Facebook-style announcement composer</h3>
                <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                  Save a draft, generate copy or artwork, and publish or schedule it. Cron will automatically post to the page for {selectedEvent.submittedTo || 'the selected department'}.
                </p>

                <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                  {isEditingAnnouncement ? (
                    <>
                      <button
                        disabled={isSaving}
                        onClick={handleAnnouncementSave}
                        className="rounded-lg bg-blue-600 px-5 py-2.5 font-medium text-white transition hover:bg-blue-700 disabled:bg-blue-400"
                      >
                        {isSaving ? 'Saving...' : 'Save Draft'}
                      </button>
                      <button
                        disabled={isSaving}
                        onClick={() => {
                          setIsEditingAnnouncement(false);
                          setAnnouncementDraft({
                            announcementTitle: selectedEvent.announcementTitle || selectedEvent.title || '',
                            announcementContent: selectedEvent.announcementContent || selectedEvent.description || '',
                          });
                        }}
                        className="rounded-lg bg-gray-200 px-5 py-2.5 font-medium text-gray-800 transition hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600"
                      >
                        Cancel Edit
                      </button>
                    </>
                  ) : (
                    <button
                      disabled={isSaving}
                      onClick={() => setIsEditingAnnouncement(true)}
                      className="rounded-lg bg-blue-600 px-5 py-2.5 font-medium text-white transition hover:bg-blue-700 disabled:bg-blue-400"
                    >
                      Edit Post
                    </button>
                  )}

                  <button
                    disabled={isSaving}
                    onClick={() => handleAnnouncementGenerate('text')}
                    className="rounded-lg bg-indigo-600 px-5 py-2.5 font-medium text-white transition hover:bg-indigo-700 disabled:bg-indigo-400"
                  >
                    Generate Caption
                  </button>
                  <button
                    disabled={isSaving}
                    onClick={() => handleAnnouncementGenerate('image')}
                    className="rounded-lg bg-emerald-600 px-5 py-2.5 font-medium text-white transition hover:bg-emerald-700 disabled:bg-emerald-400"
                  >
                    Generate Poster
                  </button>
                  <button
                    disabled={isSaving}
                    onClick={() => handleAnnouncementGenerate('all')}
                    className="rounded-lg bg-amber-600 px-5 py-2.5 font-medium text-white transition hover:bg-amber-700 disabled:bg-amber-400"
                  >
                    Generate Both
                  </button>
                  <label className="cursor-pointer rounded-lg bg-gray-900 px-5 py-2.5 font-medium text-white transition hover:bg-black dark:bg-gray-100 dark:text-gray-900 dark:hover:bg-white">
                    Upload Media
                    <input type="file" accept="image/*,video/*" multiple onChange={handleAnnouncementImageUpload} className="hidden" />
                  </label>
                </div>

                {Array.isArray(selectedEvent.announcementMediaAttachments) && selectedEvent.announcementMediaAttachments.length > 0 && (
                  <div className="mt-4 space-y-2">
                    {selectedEvent.announcementMediaAttachments.map((media) => (
                      <div key={`media-${media.id || media.url}`} className="flex items-center justify-between rounded-lg bg-white/70 px-3 py-2 text-sm text-gray-700 dark:bg-gray-900/50 dark:text-gray-300">
                        <span className="truncate">
                          {media.type === 'video' ? 'Video' : 'Image'}: {media.name || media.id || 'Media file'}
                        </span>
                        <button
                          disabled={isSaving}
                          onClick={() => handleAnnouncementImageRemove(media.id || media.url)}
                          className="ml-3 rounded-md bg-red-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-red-700 disabled:bg-red-400"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-[minmax(0,1fr)_auto_auto]">
                  <input
                    type="datetime-local"
                    value={publishAtDraft}
                    onChange={(e) => setPublishAtDraft(e.target.value)}
                    className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-gray-900 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-900 dark:text-white"
                  />
                  <button
                    disabled={isSaving}
                    onClick={() => handlePublishAnnouncement('schedule')}
                    className="rounded-lg bg-slate-700 px-5 py-2.5 font-medium text-white transition hover:bg-slate-800 disabled:bg-slate-400"
                  >
                    Schedule Post
                  </button>
                  <button
                    disabled={isSaving}
                    onClick={() => handlePublishAnnouncement('now')}
                    className="rounded-lg bg-green-600 px-5 py-2.5 font-medium text-white transition hover:bg-green-700 disabled:bg-green-400"
                  >
                    Publish Now
                  </button>
                </div>
              </div>
            )}

            <div className="flex justify-end gap-3">
              {selectedEvent.status !== 'Approved' && (
                <button onClick={() => openEditModal(selectedEvent)} className="rounded-lg bg-blue-600 px-5 py-2.5 font-medium text-white transition hover:bg-blue-700">
                  Edit Event
                </button>
              )}
              <button onClick={() => setSelectedEvent(null)} className="rounded-lg bg-gray-200 px-6 py-2.5 font-medium text-gray-800 transition dark:bg-gray-700 dark:text-gray-200">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Events;
