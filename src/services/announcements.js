import { request } from './auth';

function normalizeAnnouncement(announcement) {
  const mediaAttachments = Array.isArray(announcement.mediaAttachments || announcement.media_attachments)
    ? announcement.mediaAttachments || announcement.media_attachments
    : [];

  return {
    id: announcement.id,
    eventId: announcement.eventId || announcement.event_id || null,
    proposalId: announcement.proposalId || announcement.proposal_id || null,
    title: announcement.title || '',
    content: announcement.content || '',
    imageUrl: announcement.imageUrl || announcement.image_url || '',
    imageId: announcement.imageId || announcement.image_id || '',
    videoUrl: announcement.videoUrl || announcement.video_url || '',
    mediaAttachments,
    publishAt: announcement.publishAt || announcement.publish_at || '',
    publishedAt: announcement.publishedAt || announcement.published_at || '',
    visibleAt: announcement.visibleAt || announcement.visible_at || '',
    updatedAt: announcement.updatedAt || announcement.updated_at || '',
    createdAt: announcement.createdAt || announcement.created_at || '',
    createdBy: announcement.createdBy || announcement.created_by || '',
    event: {
      id: announcement.event?.id || null,
      title: announcement.event?.title || '',
      date: announcement.event?.date || '',
      time: announcement.event?.time || '',
      location: announcement.event?.location || '',
      organizer: announcement.event?.organizer || '',
      description: announcement.event?.description || '',
      status: announcement.event?.status || 'Pending',
      submittedBy: announcement.event?.submittedBy || announcement.event?.submitted_by || '',
      submittedTo: announcement.event?.submittedTo || announcement.event?.submitted_to || '',
    },
  };
}

export async function getAnnouncements() {
  const data = await request('/announcements');
  return { announcements: (data.data || []).map(normalizeAnnouncement) };
}
