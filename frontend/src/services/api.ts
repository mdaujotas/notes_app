import axios from 'axios';
import type { Note, Tag, CreateNoteDto, UpdateNoteDto, CreateTagDto } from '../types/note';
import type { LoginDto, RegisterDto, AuthResponse } from '../types/auth';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests if available
api.interceptors.request.use((config) => {
  const token = window.localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Notes API
export const notesApi = {
  // Get all active notes
  getActiveNotes: async (): Promise<Note[]> => {
    const response = await api.get<Note[]>('/notes');
    return response.data;
  },

  // Get all archived notes
  getArchivedNotes: async (): Promise<Note[]> => {
    const response = await api.get<Note[]>('/notes/archived');
    return response.data;
  },

  // Get single note
  getNote: async (id: number): Promise<Note> => {
    const response = await api.get<Note>(`/notes/${id}`);
    return response.data;
  },

  // Create note
  createNote: async (data: CreateNoteDto): Promise<Note> => {
    const response = await api.post<Note>('/notes', data);
    return response.data;
  },

  // Update note
  updateNote: async (id: number, data: UpdateNoteDto): Promise<Note> => {
    const response = await api.put<Note>(`/notes/${id}`, data);
    return response.data;
  },

  // Delete note
  deleteNote: async (id: number): Promise<void> => {
    await api.delete(`/notes/${id}`);
  },

  // Archive note
  archiveNote: async (id: number): Promise<Note> => {
    const response = await api.patch<Note>(`/notes/${id}/archive`);
    return response.data;
  },

  // Unarchive note
  unarchiveNote: async (id: number): Promise<Note> => {
    const response = await api.patch<Note>(`/notes/${id}/unarchive`);
    return response.data;
  },

  // Get notes by tag
  getNotesByTag: async (tagId: number): Promise<Note[]> => {
    const response = await api.get<Note[]>(`/notes?tag=${tagId}`);
    return response.data;
  },

  // Add tag to note
  addTagToNote: async (noteId: number, tagId: number): Promise<Note> => {
    const response = await api.post<Note>(`/notes/${noteId}/tags/${tagId}`);
    return response.data;
  },

  // Remove tag from note
  removeTagFromNote: async (noteId: number, tagId: number): Promise<Note> => {
    const response = await api.delete<Note>(`/notes/${noteId}/tags/${tagId}`);
    return response.data;
  },
};

// Tags API
export const tagsApi = {
  // Get all tags
  getTags: async (): Promise<Tag[]> => {
    const response = await api.get<Tag[]>('/tags');
    return response.data;
  },

  // Create tag
  createTag: async (data: CreateTagDto): Promise<Tag> => {
    const response = await api.post<Tag>('/tags', data);
    return response.data;
  },

  // Delete tag
  deleteTag: async (id: number): Promise<void> => {
    await api.delete(`/tags/${id}`);
  },
};

// Auth API
export const authApi = {
  // Login
  login: async (data: LoginDto): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>('/auth/login', data);
    return response.data;
  },

  // Register
  register: async (data: RegisterDto): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>('/auth/register', data);
    return response.data;
  },
};

export default api;
