import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Note } from './entities/note.entity';
import { Tag } from '../tags/entities/tag.entity';
import { CreateNoteDto } from './dto/create-note.dto';
import { UpdateNoteDto } from './dto/update-note.dto';

@Injectable()
export class NotesService {
  constructor(
    @InjectRepository(Note)
    private notesRepository: Repository<Note>,
    @InjectRepository(Tag)
    private tagsRepository: Repository<Tag>,
  ) {}

  // Find all active notes
  async findAllActive(userId: number): Promise<Note[]> {
    return this.notesRepository.find({
      where: { archived: false, user: { id: userId } },
      relations: ['tags'],
      order: { createdAt: 'DESC' },
    });
  }

  // Find all archived notes
  async findAllArchived(userId: number): Promise<Note[]> {
    return this.notesRepository.find({
      where: { archived: true, user: { id: userId } },
      relations: ['tags'],
      order: { createdAt: 'DESC' },
    });
  }

  // Find one note by ID
  async findOne(id: number, userId: number): Promise<Note> {
    const note = await this.notesRepository.findOne({
      where: { id, user: { id: userId } },
      relations: ['tags'],
    });
    
    if (!note) {
      throw new NotFoundException(`Note with ID ${id} not found`);
    }
    
    return note;
  }

  // Create new note
  async create(createNoteDto: CreateNoteDto, userId: number): Promise<Note> {
    const note = this.notesRepository.create({
      ...createNoteDto,
      user: { id: userId },
    });
    return this.notesRepository.save(note);
  }

  // Update note
  async update(id: number, updateNoteDto: UpdateNoteDto, userId: number): Promise<Note> {
    const note = await this.findOne(id, userId);
    Object.assign(note, updateNoteDto);
    return this.notesRepository.save(note);
  }

  // Delete note
  async remove(id: number, userId: number): Promise<void> {
    const note = await this.findOne(id, userId);
    const tagIds = note.tags?.map(tag => tag.id) || [];
    await this.notesRepository.remove(note);
    
    // Clean up any tags that are now unused
    for (const tagId of tagIds) {
      await this.deleteUnusedTag(tagId);
    }
  }

  // Archive note
  async archive(id: number, userId: number): Promise<Note> {
    const note = await this.findOne(id, userId);
    note.archived = true;
    return this.notesRepository.save(note);
  }

  // Unarchive note
  async unarchive(id: number, userId: number): Promise<Note> {
    const note = await this.findOne(id, userId);
    note.archived = false;
    return this.notesRepository.save(note);
  }

  // Find notes by tag
  async findByTag(tagId: number, userId: number): Promise<Note[]> {
    return this.notesRepository
      .createQueryBuilder('note')
      .leftJoinAndSelect('note.tags', 'tag')
      .leftJoin('note.user', 'user')
      .where('tag.id = :tagId', { tagId })
      .andWhere('user.id = :userId', { userId })
      .andWhere('note.archived = :archived', { archived: false })
      .orderBy('note.createdAt', 'DESC')
      .getMany();
  }

  // Add tag to note
  async addTag(noteId: number, tagId: number, userId: number): Promise<Note> {
    const note = await this.findOne(noteId, userId);
    
    // Verify tag exists
    const tag = await this.tagsRepository.findOne({
      where: { id: tagId },
    });
    
    if (!tag) {
      throw new NotFoundException(`Tag with ID ${tagId} not found`);
    }
    
    // Check if tag already exists in note
    if (!note.tags) {
      note.tags = [];
    }
    
    const tagExists = note.tags.some(t => t.id === tagId);
    if (!tagExists) {
      note.tags.push(tag);
      return this.notesRepository.save(note);
    }
    
    return note;
  }

  // Remove tag from note
  async removeTag(noteId: number, tagId: number, userId: number): Promise<Note> {
    const note = await this.findOne(noteId, userId);
    note.tags = note.tags.filter(t => t.id !== tagId);
    const updatedNote = await this.notesRepository.save(note);
    
    await this.deleteUnusedTag(tagId);
    
    return updatedNote;
  }

  private async deleteUnusedTag(tagId: number): Promise<void> {
    const tag = await this.tagsRepository.findOne({
      where: { id: tagId },
      relations: ['notes'],
    });
    
    if (tag && (!tag.notes || tag.notes.length === 0)) {
      await this.tagsRepository.remove(tag);
    }
  }
}
