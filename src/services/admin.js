// src/services/adminService.js
// Administrator account-management calls go through this module.

import { request } from './auth';

export async function getAccounts(role) {
  const query = role ? `?role=${encodeURIComponent(role)}` : '';
  const data = await request(`/admin/accounts${query}`);
  return { accounts: data.accounts };
}

export async function createRoleInvite(role, payload) {
  const data = await request(`/admin/accounts/${role}/invite`, {
    method: 'POST',
    body: payload,
  });
  return { invite: data.invite };
}

export async function updateRoleAccount(role, id, payload) {
  const data = await request(`/admin/accounts/${role}/${id}`, {
    method: 'PATCH',
    body: payload,
  });
  return { account: data.account };
}

export async function createStudentAccount(payload) {
  const data = await request('/admin/accounts/student', {
    method: 'POST',
    body: payload,
  });
  return { account: data.account, generatedPassword: data.generatedPassword };
}

export async function toggleAccountStatus(id) {
  const data = await request(`/admin/accounts/${id}/toggle-status`, {
    method: 'PATCH',
  });
  return { account: data.account };
}

export async function getMyProfile() {
  const data = await request('/admin/settings/profile');
  return { profile: data.profile };
}

export async function updateMyProfile(payload) {
  const data = await request('/admin/settings/profile', {
    method: 'PATCH',
    body: payload,
  });
  return { profile: data.profile };
}

export async function changePassword(payload) {
  await request('/admin/settings/change-password', {
    method: 'POST',
    body: payload,
  });
}
