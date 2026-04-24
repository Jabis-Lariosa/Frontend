import React, { useEffect, useMemo, useState } from 'react';
import { getAnnouncements } from '../services/announcements';

function Alert({ kind = 'error', text }) {
  if (!text) return null;
  const cls =
    kind === 'success'
      ? 'bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-300 dark:border-green-800'
      : 'bg-red-50 text-red-700 border-red-200 dark:bg-red-900/20 dark:text-red-300 dark:border-red-800';

  return <div className={`mb-4 rounded-lg border p-3 text-sm ${cls}`}>{text}</div>;
}

function AnnouncementsPage({ isSuperAdmin = false }) {
  const [announcements, setAnnouncements] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedAnnouncement, setSelectedAnnouncement] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadAnnouncements() {
      setIsLoading(true);
      setError('');
      try {
        const { announcements } = await getAnnouncements();
        setAnnouncements(announcements);
      } catch (err) {
        setError(err.message || 'Failed to load announcements.');
      } finally {
        setIsLoading(false);
      }
    }

    loadAnnouncements();
  }, []);

  const filteredAnnouncements = useMemo(() => {
    return [...announcements]
      .sort((a, b) => new Date(b.visibleAt || b.updatedAt || b.createdAt || 0) - new Date(a.visibleAt || a.updatedAt || a.createdAt || 0))
      .filter((announcement) => {
        if (!searchTerm.trim()) return true;
        const term = searchTerm.trim().toLowerCase();
        return [
          announcement.title,
          announcement.content,
          announcement.title,
          announcement.event?.organizer,
          announcement.event?.submittedBy,
        ]
          .join(' ')
          .toLowerCase()
          .includes(term);
      });
  }, [announcements, searchTerm]);

  const openDetails = (announcement) => {
    setSelectedAnnouncement(announcement);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 transition-colors duration-300 dark:bg-gray-900 sm:p-6">
      <div className="mb-6 sm:mb-8">
        <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white sm:text-3xl">
              {isSuperAdmin ? 'Approved Announcements' : 'Announcements'}
            </h1>
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-400 sm:text-base">
              {isSuperAdmin
                ? 'Review approved event announcements generated from proposals and events.'
                : 'Published announcements from approved events appear here after the sender creates or generates them from the event page.'}
            </p>
          </div>
        </div>

        <Alert text={error && !selectedAnnouncement ? error : ''} />

        <div className="relative max-w-xl">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search announcements by title, content, organizer, or sender..."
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
          <div className="col-span-full py-12 text-center text-gray-500 dark:text-gray-400">Loading announcements...</div>
        ) : filteredAnnouncements.length === 0 ? (
          <div className="col-span-full py-12 text-center text-gray-500 dark:text-gray-400">No announcements found.</div>
        ) : (
          filteredAnnouncements.map((announcement) => (
            <div
              key={announcement.id}
              onClick={() => openDetails(announcement)}
              className="cursor-pointer overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition-all duration-200 hover:shadow-md dark:border-gray-700 dark:bg-gray-800"
            >
              {announcement.imageUrl ? (
                <img src={announcement.imageUrl} alt={announcement.title} className="h-52 w-full object-cover" />
              ) : announcement.videoUrl ? (
                <video src={announcement.videoUrl} className="h-52 w-full object-cover" controls />
              ) : null}

              <div className="p-5">
                <div className="mb-3 flex items-start justify-between gap-3">
                  <h3 className="line-clamp-2 text-lg font-semibold text-gray-900 dark:text-white">
                    {announcement.title}
                  </h3>
                  <span className="rounded-full bg-green-100 px-2.5 py-1 text-xs font-medium text-green-800 dark:bg-green-900/40 dark:text-green-300">
                    Approved
                  </span>
                </div>

                <p className="line-clamp-4 text-sm text-gray-600 dark:text-gray-400">
                  {announcement.content}
                </p>

                <div className="mt-4 space-y-1 text-xs text-gray-500 dark:text-gray-400">
                  <p>Organizer: {announcement.event?.organizer || '-'}</p>
                  <p>Submitted by: {announcement.event?.submittedBy || '-'}</p>
                  <p>Page target: {announcement.event?.submittedTo || '-'}</p>
                  <p>Date: {announcement.event?.date ? new Date(announcement.event.date).toLocaleDateString('en-PH') : '-'}</p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {selectedAnnouncement && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={() => setSelectedAnnouncement(null)}>
          <div
            className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl border border-gray-200 bg-white shadow-2xl dark:border-gray-700 dark:bg-gray-800"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">Announcement Details</h2>
              <button onClick={() => setSelectedAnnouncement(null)} className="text-2xl text-gray-500 transition hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200">
                x
              </button>
            </div>

            <div className="space-y-6 p-6">
              <div>
                <h3 className="mb-3 text-2xl font-bold text-gray-900 dark:text-white">
                  {selectedAnnouncement.title}
                </h3>
                <p className="whitespace-pre-line text-sm leading-relaxed text-gray-700 dark:text-gray-300">
                  {selectedAnnouncement.content || '-'}
                </p>
              </div>

              {Array.isArray(selectedAnnouncement.mediaAttachments) && selectedAnnouncement.mediaAttachments.length > 0 ? (
                <div>
                  <p className="mb-3 text-sm font-medium text-gray-700 dark:text-gray-300">Announcement media</p>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {selectedAnnouncement.mediaAttachments.map((media) => (
                      <div key={media.id || media.url} className="overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700">
                        {media.type === 'video' ? (
                          <video src={media.url} controls className="max-h-96 w-full bg-black" />
                        ) : (
                          <img src={media.url} alt={selectedAnnouncement.title} className="max-h-96 w-full object-cover" />
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ) : selectedAnnouncement.imageUrl ? (
                <div>
                  <p className="mb-3 text-sm font-medium text-gray-700 dark:text-gray-300">Announcement image</p>
                  <img
                    src={selectedAnnouncement.imageUrl}
                    alt={selectedAnnouncement.title}
                    className="max-h-96 w-full rounded-lg object-cover"
                  />
                </div>
              ) : null}

              <div className="grid grid-cols-1 gap-4 text-sm md:grid-cols-2">
                <div>
                  <p className="font-medium text-gray-700 dark:text-gray-300">Organizer</p>
                  <p className="mt-1 text-gray-900 dark:text-white">{selectedAnnouncement.event?.organizer || '-'}</p>
                </div>
                <div>
                  <p className="font-medium text-gray-700 dark:text-gray-300">Submitted by</p>
                  <p className="mt-1 text-gray-900 dark:text-white">{selectedAnnouncement.event?.submittedBy || '-'}</p>
                </div>
                <div>
                  <p className="font-medium text-gray-700 dark:text-gray-300">Facebook page target</p>
                  <p className="mt-1 text-gray-900 dark:text-white">{selectedAnnouncement.event?.submittedTo || '-'}</p>
                </div>
                <div>
                  <p className="font-medium text-gray-700 dark:text-gray-300">Event date</p>
                  <p className="mt-1 text-gray-900 dark:text-white">
                    {selectedAnnouncement.event?.date ? new Date(selectedAnnouncement.event.date).toLocaleDateString('en-PH') : '-'}
                  </p>
                </div>
                <div>
                  <p className="font-medium text-gray-700 dark:text-gray-300">Location</p>
                  <p className="mt-1 text-gray-900 dark:text-white">{selectedAnnouncement.event?.location || '-'}</p>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  onClick={() => setSelectedAnnouncement(null)}
                  className="rounded-lg bg-gray-200 px-6 py-2.5 font-medium text-gray-800 transition hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AnnouncementsPage;
