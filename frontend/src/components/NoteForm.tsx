import { useState, useEffect } from 'react';
import { tagsApi, notesApi } from '../services/api';
import type { Note, CreateNoteDto, Tag } from '../types/note';
import './NoteForm.css';

interface NoteFormProps {
  note?: Note;
  onSubmit: (data: CreateNoteDto, tagIds?: number[]) => void;
  onCancel: () => void;
  onUpdate?: () => void;
}

function NoteForm({ note, onSubmit, onCancel, onUpdate }: NoteFormProps) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tags, setTags] = useState<Tag[]>([]);
  const [selectedTags, setSelectedTags] = useState<Tag[]>([]);
  const [newTagName, setNewTagName] = useState('');
  const [loading, setLoading] = useState(false);

  const loadTags = async () => {
    try {
      const data = await tagsApi.getTags();
      setTags(data);
    } catch (err) {
      console.error('Error loading tags:', err);
    }
  };

  useEffect(() => {
    if (note) {
      setTitle(note.title);
      setContent(note.content);
      setSelectedTags(note.tags || []);
    }
    loadTags();
  }, [note]);

  const handleAddTagToNote = async (tagName: string) => {
    if (!tagName.trim()) return;
    
    try {
      setLoading(true);
      
      // Check if tag already exists (case-insensitive)
      const existingTag = tags.find(
        t => t.name.toLowerCase() === tagName.trim().toLowerCase()
      );
      
      if (existingTag) {
        // Tag exists, add to note if editing
        if (note && !note.tags?.some(t => t.id === existingTag.id)) {
          await notesApi.addTagToNote(note.id, existingTag.id);
          if (onUpdate) await onUpdate();
        } else if (!note) {
          // Creating new note, just add to selected list
          if (!selectedTags.some(t => t.id === existingTag.id)) {
            setSelectedTags([...selectedTags, existingTag]);
          }
        }
      } else {
        // Create new tag
        const newTag = await tagsApi.createTag({ name: tagName.trim() });
        await loadTags();
        
        // Add to note if editing, otherwise add to selected list
        if (note) {
          await notesApi.addTagToNote(note.id, newTag.id);
          if (onUpdate) await onUpdate();
        } else {
          setSelectedTags([...selectedTags, newTag]);
        }
      }
      
      setNewTagName('');
    } catch (err) {
      const errorMessage = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed to add tag';
      alert(errorMessage);
      console.error('Error adding tag:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveTag = async (tagId: number) => {
    if (note) {
      // Editing existing note - remove from backend
      try {
        setLoading(true);
        await notesApi.removeTagFromNote(note.id, tagId);
        if (onUpdate) await onUpdate();
      } catch (err) {
        console.error('Error removing tag from note:', err);
        alert('Failed to remove tag. Please try again.');
      } finally {
        setLoading(false);
      }
    } else {
      // Creating new note - just remove from selected list
      setSelectedTags(selectedTags.filter(t => t.id !== tagId));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!title.trim() || !content.trim()) {
      alert('Please fill in all fields');
      return;
    }

    // Pass tag IDs when creating a new note
    const tagIds = note ? undefined : selectedTags.map(t => t.id);
    onSubmit({ title: title.trim(), content: content.trim() }, tagIds);
  };

  return (
    <div className="note-form-overlay">
      <div className="note-form-container">
        <h3>{note ? 'Edit Note' : 'Create New Note'}</h3>
        
        <form onSubmit={handleSubmit} className="note-form">
          <div className="form-group">
            <label htmlFor="title">Title</label>
            <input
              type="text"
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter note title..."
              maxLength={255}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="content">Content</label>
            <textarea
              id="content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Enter note content..."
              rows={8}
              required
            />
          </div>

          <div className="form-group">
            <label>Tags</label>
            
            {((note?.tags && note.tags.length > 0) || selectedTags.length > 0) && (
              <div className="current-tags">
                {(note ? note.tags || [] : selectedTags).map((tag) => (
                  <div key={tag.id} className="tag-item">
                    <span className="tag-badge">{tag.name}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveTag(tag.id)}
                      className="btn-remove-tag"
                      disabled={loading}
                      title="Remove tag"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="new-tag-section">
              <input
                type="text"
                value={newTagName}
                onChange={(e) => setNewTagName(e.target.value)}
                placeholder="Type tag name..."
                maxLength={100}
                disabled={loading}
                className="new-tag-input"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    if (newTagName.trim()) {
                      handleAddTagToNote(newTagName);
                    }
                  }
                }}
              />
              {newTagName.trim() && (
                <button
                  type="button"
                  onClick={() => handleAddTagToNote(newTagName)}
                  disabled={loading}
                  className="btn-add-tag"
                >
                  Add
                </button>
              )}
            </div>
          </div>

          <div className="form-actions">
            <button type="button" onClick={onCancel} className="btn-cancel">
              Cancel
            </button>
            <button type="submit" className="btn-submit">
              {note ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default NoteForm;
