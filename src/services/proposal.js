// src/services/proposal.js
import { request } from './auth';

const STATUS_TO_FRONTEND = {
  Pending: 'Pending',
  Approved: 'Approved',
  Rejected: 'Declined',
};

const STATUS_TO_BACKEND = {
  Pending: 'Pending',
  Approved: 'Approved',
  Declined: 'Rejected',
  Rejected: 'Rejected',
};

function normalizeProposal(proposal) {
  return {
    id: proposal.id,
    title: proposal.title || '',
    organization: proposal.organizer || '',
    organizer: proposal.organizer || '',
    submittedBy: proposal.submittedBy || proposal.submitted_by || '',
    submittedEmail: proposal.submittedBy || proposal.submitted_by || '',
    submittedDate: proposal.submittedAt || proposal.submitted_at || '',
    submittedTo: proposal.submittedTo || proposal.submitted_to || '',
    eventDate: proposal.date || '',
    eventTime: proposal.time || '',
    location: proposal.location || '',
    description: proposal.description || '',
    status: STATUS_TO_FRONTEND[proposal.status] || proposal.status || 'Pending',
    attachments: proposal.attachments || [],
    comments: proposal.comments || '',
    declineReason: proposal.comments || '',
  };
}

function serializeProposal(payload) {
  return {
    title: payload.title,
    date: payload.eventDate,
    time: payload.eventTime || '',
    location: payload.location || '',
    organizer: payload.organization || '',
    description: payload.description || '',
    submittedBy: payload.submittedBy,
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

export async function getProposals(status) {
  const query = status && status !== 'All' ? `?status=${encodeURIComponent(STATUS_TO_BACKEND[status] || status)}` : '';
  const data = await request(`/proposal${query}`);
  return { proposals: (data.data || []).map(normalizeProposal) };
}

export async function getProposal(id) {
  const data = await request(`/proposal/${id}`);
  return { proposal: normalizeProposal(data.data) };
}

export async function createProposal(payload) {
  const data = await request('/proposal', {
    method: 'POST',
    body: serializeProposal(payload),
  });
  return { proposal: normalizeProposal(data.data) };
}

export async function uploadProposalAttachment(file) {
  const contentBase64 = await fileToBase64(file);
  const data = await request('/proposal/upload', {
    method: 'POST',
    body: {
      fileName: file.name,
      mimeType: file.type || 'application/octet-stream',
      contentBase64,
    },
  });

  return { attachment: data.attachment };
}

export async function updateProposal(id, payload) {
  const data = await request(`/proposal/${id}`, {
    method: 'PUT',
    body: serializeProposal(payload),
  });
  return { proposal: normalizeProposal(data.data) };
}

export async function updateProposalStatus(id, status, comments = '') {
  const data = await request(`/proposal/${id}/status`, {
    method: 'PATCH',
    body: { status: STATUS_TO_BACKEND[status] || status, comments },
  });
  return { proposal: normalizeProposal(data.data) };
}

export async function deleteProposal(id) {
  const data = await request(`/proposal/${id}`, {
    method: 'DELETE',
  });
  return { proposal: normalizeProposal(data.data) };
}
