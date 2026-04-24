import { request } from './auth';

function normalizeEvent(event) {
  const announcementMediaAttachments = Array.isArray(event.announcementMediaAttachments || event.announcement_media_attachments)
    ? event.announcementMediaAttachments || event.announcement_media_attachments
    : [];

  return {
    id: event.id,
    proposalId: event.proposal_id || event.proposalId || null,
    title: event.title || '',
    date: event.date || '',
    time: event.time || '',
    location: event.location || '',
    organizer: event.organizer || '',
    description: event.description || '',
    announcementTitle: event.announcementTitle || event.announcement_title || event.title || '',
    announcementContent: event.announcementContent || event.announcement_content || event.description || '',
    status: event.status || 'Pending',
    submittedBy: event.submittedBy || event.submitted_by || '',
    submittedTo: event.submittedTo || event.submitted_to || '',
    attachments: event.attachments || [],
    comments: event.comments || '',
    declineReason: event.declineReason || event.comments || '',
    announcementImageUrl: event.announcementImageUrl || event.announcement_image_url || '',
    announcementVideoUrl: event.announcementVideoUrl || event.announcement_video_url || '',
    announcementMediaAttachments,
    announcementUpdatedAt: event.announcementUpdatedAt || event.announcement_updated_at || '',
    announcementPublishAt: event.announcementPublishAt || event.announcement_publish_at || '',
    announcementPublishedAt: event.announcementPublishedAt || event.announcement_published_at || '',
    createdAt: event.created_at || event.createdAt || '',
    updatedAt: event.updated_at || event.updatedAt || '',
  };
}

function serializeEvent(payload) {
  return {
    title: payload.title,
    date: payload.date,
    time: payload.time || '',
    location: payload.location || '',
    organizer: payload.organizer || '',
    description: payload.description || '',
    announcementTitle: payload.announcementTitle || '',
    announcementContent: payload.announcementContent || '',
    submittedTo: payload.submittedTo || '',
    attachments: payload.attachments || [],
  };
}

async function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      resolve(result.includes(',') ? result.split(',')[1] : result);
    };
    reader.onerror = () => reject(new Error(`Could not read file "${file.name}".`));
    reader.readAsDataURL(file);
  });
}

export async function getEvents(status) {
  const query = status && status !== 'All' ? `?status=${encodeURIComponent(status)}` : '';
  const data = await request(`/events${query}`);
  return { events: (data.data || []).map(normalizeEvent) };
}

export async function createEvent(payload) {
  const data = await request('/events', {
    method: 'POST',
    body: serializeEvent(payload),
  });

  return { event: normalizeEvent(data.data) };
}

export async function updateEvent(id, payload) {
  const data = await request(`/events/${id}`, {
    method: 'PUT',
    body: serializeEvent(payload),
  });

  return { event: normalizeEvent(data.data) };
}

export async function updateEventStatus(id, status, comments = '') {
  const data = await request(`/events/${id}/status`, {
    method: 'PATCH',
    body: { status, comments },
  });

  return { event: normalizeEvent(data.data) };
}

export async function updateAnnouncement(id, payload) {
  const data = await request(`/events/${id}/announcement`, {
    method: 'PATCH',
    body: {
      announcementTitle: payload.announcementTitle,
      announcementContent: payload.announcementContent,
    },
  });

  return { event: normalizeEvent(data.data) };
}

export async function generateAnnouncement(id, mode = 'all') {
  const data = await request(`/events/${id}/announcement/generate`, {
    method: 'POST',
    body: { mode },
  });

  return { event: normalizeEvent(data.data) };
}

export async function uploadAnnouncementImage(id, file) {
  const contentBase64 = await fileToBase64(file);
  const data = await request(`/events/${id}/announcement-image`, {
    method: 'POST',
    body: {
      fileName: file.name,
      mimeType: file.type || 'image/png',
      contentBase64,
    },
  });

  return { event: normalizeEvent(data.data), attachment: data.attachment };
}

export async function uploadAnnouncementMedia(id, files) {
  const payloadFiles = [];

  for (const file of files) {
    const contentBase64 = await fileToBase64(file);
    payloadFiles.push({
      fileName: file.name,
      mimeType: file.type || 'application/octet-stream',
      contentBase64,
    });
  }

  const data = await request(`/events/${id}/announcement-media`, {
    method: 'POST',
    body: { files: payloadFiles },
  });

  return { event: normalizeEvent(data.data), attachments: data.attachments || [] };
}

export async function removeAnnouncementMedia(id, mediaId) {
  const data = await request(`/events/${id}/announcement-media/${encodeURIComponent(mediaId)}`, {
    method: 'DELETE',
  });

  return { event: normalizeEvent(data.data) };
}

export async function removeAnnouncementImage(id) {
  const data = await request(`/events/${id}/announcement-image`, {
    method: 'DELETE',
  });

  return { event: normalizeEvent(data.data) };
}

export async function publishAnnouncement(id, publishAt = '') {
  const data = await request(`/events/${id}/announcement/publish`, {
    method: 'PATCH',
    body: { publishAt: publishAt || null },
  });

  return { event: normalizeEvent(data.data) };
}
