import api from './api';

export const propertyService = {
  getAll:           ()          => api.get('/properties').then(r => r.data),
  getById:          (id)        => api.get(`/properties/${id}`).then(r => r.data),
  getMyProperties:  ()          => api.get('/owner/properties').then(r => r.data),
  create:           (data)      => api.post('/owner/properties', data).then(r => r.data),
  update:           (id, data)  => api.put(`/owner/properties/${id}`, data).then(r => r.data),
  delete:           (id)        => api.delete(`/owner/properties/${id}`),
  uploadImages:     (id, fd)    => api.post(`/owner/properties/${id}/images`, fd, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }).then(r => r.data),

  adminGetAll:      ()          => api.get('/admin/properties').then(r => r.data),
  adminDelete:      (id)        => api.delete(`/admin/properties/${id}`),
  adminGetStats:    ()          => api.get('/admin/stats').then(r => r.data),
  adminGetUsers:    ()          => api.get('/admin/users').then(r => r.data),
  adminDeleteUser:  (id)        => api.delete(`/admin/users/${id}`),
  adminUpdateRole:  (id, role)  => api.put(`/admin/users/${id}/role?role=${role}`).then(r => r.data),

  // Purchase
  submitPurchase:   (data)      => api.post('/purchase/request', data).then(r => r.data),
  getOwnerRequests: (ownerId)   => api.get(`/purchase/owner/${ownerId}`).then(r => r.data),
  updateRequestStatus: (id, status) => api.put(`/purchase/${id}/status?status=${status}`).then(r => r.data),

  // Chat history
  getChatHistory:   (roomId)    => api.get(`/chat/${roomId}/history`).then(r => r.data),
};
