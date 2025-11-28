import { useState, useEffect, useCallback } from 'react';
import { notesApi, tagsApi } from '../services/api';
import NoteList from '../components/NoteList';
import NoteForm from '../components/NoteForm';
import type { Note, Tag, CreateNoteDto } from '../types/note';
import './ActiveNotes.css';

function ActiveNotes() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [allNotes, setAllNotes] = useState<Note[]>([]); // Keep track of all notes
  const [tags, setTags] = useState<Tag[]>([]);
  const [selectedTagId, setSelectedTagId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);

  const loadNotes = useCallback(async () => {
    try {
      setLoading(true);
      const data = selectedTagId 
        ? await notesApi.getNotesByTag(selectedTagId)
        : await notesApi.getActiveNotes();
      setNotes(data);
      
      // Also load all notes for tag filtering
      if (selectedTagId) {
        const allData = await notesApi.getActiveNotes();
        setAllNotes(allData);
      } else {
        setAllNotes(data);
      }
      
      setError(null);
    } catch (err) {
      setError('Failed to load notes. Please try again.');
      console.error('Error loading notes:', err);
    } finally {
      setLoading(false);
    }
  }, [selectedTagId]);

  const loadTags = useCallback(async () => {
    try {
      const data = await tagsApi.getTags();
      // Only show tags that have at least one note (check against all notes, not filtered)
      const tagsWithNotes = data.filter(tag => 
        allNotes.some(note => note.tags?.some(t => t.id === tag.id))
      );
      setTags(tagsWithNotes);
    } catch (err) {
      console.error('Error loading tags:', err);
    }
  }, [allNotes]);

  // Load notes and tags on component mount
  useEffect(() => {
    loadNotes();
  }, [loadNotes]);

  // Reload tags when all notes change
  useEffect(() => {
    loadTags();
  }, [allNotes, loadTags]);

  // Reload notes when tag filter changes
  useEffect(() => {
    loadNotes();
  }, [selectedTagId, loadNotes]);

  const handleCreateNote = async (data: CreateNoteDto, tagIds?: number[]) => {
    try {
      const newNote = await notesApi.createNote(data);
      
      // Add tags to the newly created note
      if (tagIds && tagIds.length > 0) {
        for (const tagId of tagIds) {
          await notesApi.addTagToNote(newNote.id, tagId);
        }
      }
      
      await loadNotes();
      setShowForm(false);
    } catch (err) {
      console.error('Error creating note:', err);
      alert('Failed to create note. Please try again.');
    }
  };

  const handleUpdateNote = async (id: number, data: CreateNoteDto) => {
    try {
      await notesApi.updateNote(id, data);
      await loadNotes();
      setEditingNote(null);
    } catch (err) {
      console.error('Error updating note:', err);
      alert('Failed to update note. Please try again.');
    }
  };

  const handleDeleteNote = async (id: number) => {
    if (!confirm('Are you sure you want to delete this note?')) {
      return;
    }
    
    try {
      await notesApi.deleteNote(id);
      await loadNotes();
    } catch (err) {
      console.error('Error deleting note:', err);
      alert('Failed to delete note. Please try again.');
    }
  };

  const handleArchiveNote = async (id: number) => {
    try {
      await notesApi.archiveNote(id);
      await loadNotes();
    } catch (err) {
      console.error('Error archiving note:', err);
      alert('Failed to archive note. Please try again.');
    }
  };

  const handleEditNote = (note: Note) => {
    setEditingNote(note);
    setShowForm(false);
  };

  const handleCancelEdit = () => {
    setEditingNote(null);
  };

  const handleNewNote = () => {
    setEditingNote(null);
    setShowForm(true);
  };

  const handleTagClick = (tagId: number) => {
    setSelectedTagId(tagId);
    setShowForm(false);
    setEditingNote(null);
  };

  if (loading) {
    return <div className="loading">Loading notes...</div>;
  }

  if (error) {
    return <div className="error">{error}</div>;
  }

  return (
    <div className="notes-page">
      <div className="page-header">
        <h2>Active Notes</h2>
        <button onClick={handleNewNote} className="btn-primary">
          + New Note
        </button>
      </div>

      <div className="notes-content">
        <div className="notes-main">
          {showForm && (
            <NoteForm
              onSubmit={handleCreateNote}
              onCancel={() => setShowForm(false)}
            />
          )}

          {editingNote && (
            <NoteForm
              note={notes.find(n => n.id === editingNote.id) || editingNote}
              onSubmit={(data) => handleUpdateNote(editingNote.id, data)}
              onCancel={handleCancelEdit}
              onUpdate={loadNotes}
            />
          )}

          <NoteList
            notes={notes}
            onEdit={handleEditNote}
            onDelete={handleDeleteNote}
            onArchive={handleArchiveNote}
            onTagClick={handleTagClick}
          />
        </div>

        <aside className="tag-filter-sidebar">
          <h3 className="filter-title">Filter by Tag</h3>
          <div className="tag-pills-vertical">
            <button
              className={`tag-pill ${!selectedTagId ? 'active' : ''}`}
              onClick={() => setSelectedTagId(null)}
            >
              All Notes
            </button>
            {tags.map(tag => (
              <button
                key={tag.id}
                className={`tag-pill ${selectedTagId === tag.id ? 'active' : ''}`}
                onClick={() => handleTagClick(tag.id)}
              >
                {tag.name}
              </button>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}

export default ActiveNotes;
