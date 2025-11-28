import type { Note } from '../types/note';
import './NoteCard.css';

interface NoteCardProps {
    note: Note;
    onEdit?: (note: Note) => void;
    onDelete?: (id: number) => void;
    onArchive?: (id: number) => void;
    onUnarchive?: (id: number) => void;
    onTagClick?: (tagId: number) => void;
    isArchived?: boolean;
}

function NoteCard({ note, onEdit, onDelete, onArchive, onUnarchive, onTagClick, isArchived = false }: NoteCardProps) {
const formatDate = (dateString: string) => {
	const date = new Date(dateString);
	return date.toLocaleString('en-US', {
	month: 'short',
	day: 'numeric',
	hour: '2-digit',
	minute: '2-digit',
	});
};

return (
	<div className="note-card">
	<div className="note-card-header">
		<h3 className="note-title">{note.title}</h3>
		<span className="note-date">{formatDate(note.createdAt)}</span>
	</div>
	
	<p className="note-content">
		{note.content.length > 150 
		? `${note.content.substring(0, 150)}...` 
		: note.content}
	</p>

	
	{note.tags && note.tags.length > 0 && (
		<div className="note-tags">
		<span className="tags-label">Tags:</span>
		{note.tags.map((tag) => (
			<span 
			key={tag.id} 
			className={`tag-badge ${onTagClick ? 'tag-clickable' : ''}`}
			onClick={() => onTagClick?.(tag.id)}
			title={onTagClick ? `Filter by ${tag.name}` : ''}
			>
			{tag.name}
			</span>
		))}
		</div>
	)}

	<div className="note-actions">
		{!isArchived && onEdit && (
		<button onClick={() => onEdit(note)} className="btn-edit">
			✏️ Edit
		</button>
		)}
		
		{!isArchived && onArchive && (
		<button onClick={() => onArchive(note.id)} className="btn-archive">
			📦 Archive
		</button>
		)}
		
		{isArchived && onUnarchive && (
		<button onClick={() => onUnarchive(note.id)} className="btn-unarchive">
			↩️ Unarchive
		</button>
		)}
		
		{onDelete && (
		<button onClick={() => onDelete(note.id)} className="btn-delete">
			🗑️ Delete
		</button>
		)}
	</div>
	</div>
);
}

export default NoteCard;
