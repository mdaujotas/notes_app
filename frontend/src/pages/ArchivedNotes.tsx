import { useState, useEffect } from 'react';
import { notesApi } from '../services/api';
import NoteList from '../components/NoteList';
import type { Note } from '../types/note';
import './ArchivedNotes.css';

function ArchivedNotes() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadNotes();
  }, []);

  const loadNotes = async () => {
    try {
      setLoading(true);
      const data = await notesApi.getArchivedNotes();
      setNotes(data);
      setError(null);
    } catch (err) {
      setError('Failed to load archived notes. Please try again.');
      console.error('Error loading archived notes:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleUnarchiveNote = async (id: number) => {
    try {
      await notesApi.unarchiveNote(id);
      await loadNotes();
    } catch (err) {
      console.error('Error unarchiving note:', err);
      alert('Failed to unarchive note. Please try again.');
    }
  };

  const handleDeleteNote = async (id: number) => {
    if (!confirm('Are you sure you want to permanently delete this note?')) {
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

  if (loading) {
    return <div className="loading">Loading archived notes...</div>;
  }

  if (error) {
    return <div className="error">{error}</div>;
  }

  return (
    <div className="notes-page">
      <div className="page-header">
        <h2>Archived Notes</h2>
      </div>

      {notes.length === 0 ? (
        <div className="empty-state">
          <p>No archived notes</p>
        </div>
      ) : (
        <NoteList
          notes={notes}
          onUnarchive={handleUnarchiveNote}
          onDelete={handleDeleteNote}
          isArchived={true}
        />
      )}
    </div>
  );
}

export default ArchivedNotes;
