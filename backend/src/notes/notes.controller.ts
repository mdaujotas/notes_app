import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Patch,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { NotesService } from './notes.service';
import { CreateNoteDto } from './dto/create-note.dto';
import { UpdateNoteDto } from './dto/update-note.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { GetUser } from '../auth/get-user.decorator';

@Controller('notes')
@UseGuards(JwtAuthGuard)
export class NotesController {
  constructor(private readonly notesService: NotesService) {}

  // Get all active notes
  @Get()
  findAll(@GetUser() user: any, @Query('tag') tagId?: string) {
    if (tagId) {
      return this.notesService.findByTag(+tagId, user.userId);
    }
    return this.notesService.findAllActive(user.userId);
  }

  // Get all archived notes
  @Get('archived')
  findArchived(@GetUser() user: any) {
    return this.notesService.findAllArchived(user.userId);
  }

  // Get single note by ID
  @Get(':id')
  findOne(@GetUser() user: any, @Param('id') id: string) {
    return this.notesService.findOne(+id, user.userId);
  }

  // Create new note
  @Post()
  create(@GetUser() user: any, @Body() createNoteDto: CreateNoteDto) {
    return this.notesService.create(createNoteDto, user.userId);
  }

  // Update note
  @Put(':id')
  update(@GetUser() user: any, @Param('id') id: string, @Body() updateNoteDto: UpdateNoteDto) {
    return this.notesService.update(+id, updateNoteDto, user.userId);
  }

  // Delete note
  @Delete(':id')
  remove(@GetUser() user: any, @Param('id') id: string) {
    return this.notesService.remove(+id, user.userId);
  }

  // Archive note
  @Patch(':id/archive')
  archive(@GetUser() user: any, @Param('id') id: string) {
    return this.notesService.archive(+id, user.userId);
  }

  // Unarchive note
  @Patch(':id/unarchive')
  unarchive(@GetUser() user: any, @Param('id') id: string) {
    return this.notesService.unarchive(+id, user.userId);
  }

  // Add tag to note
  @Post(':id/tags/:tagId')
  addTag(
    @GetUser() user: any,
    @Param('id') id: string,
    @Param('tagId') tagId: string,
  ) {
    return this.notesService.addTag(+id, +tagId, user.userId);
  }

  // Remove tag from note
  @Delete(':id/tags/:tagId')
  removeTag(
    @GetUser() user: any,
    @Param('id') id: string,
    @Param('tagId') tagId: string,
  ) {
    return this.notesService.removeTag(+id, +tagId, user.userId);
  }
}
