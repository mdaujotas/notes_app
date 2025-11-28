import type { Note } from '../types/note';
import NoteCard from './NoteCard';
import './NoteList.css';

interface NoteListProps {
  notes: Note[];
  onEdit?: (note: Note) => void;
  onDelete?: (id: number) => void;
  onArchive?: (id: number) => void;
  onUnarchive?: (id: number) => void;
  onTagClick?: (tagId: number) => void;
  isArchived?: boolean;
}

function NoteList({ notes, onEdit, onDelete, onArchive, onUnarchive, onTagClick, isArchived = false }: NoteListProps) {
  if (notes.length === 0) {
    return (
      <div className="empty-state">
        <p>No notes yet. Create your first note!</p>
      </div>
    );
  }

  return (
    <div className="note-list">
      {notes.map((note) => (
        <NoteCard
          key={note.id}
          note={note}
          onEdit={onEdit}
          onDelete={onDelete}
          onArchive={onArchive}
          onUnarchive={onUnarchive}
          onTagClick={onTagClick}
          isArchived={isArchived}
        />
      ))}
    </div>
  );
}

export default NoteList;
