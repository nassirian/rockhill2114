const express = require('express');
const { notesStore } = require('../../../models/Note');

const router = express.Router();

// POST /notes - Create a new note
router.post('/', (req, res) => {
  try {
    const { title, content } = req.body;
    
    if (!title || !content) {
      return res.status(400).json({
        success: false,
        message: 'Title and content are required'
      });
    }

    const note = notesStore.create(title, content);
    
    console.log(`Note created: ID ${note.id} - "${note.title}"`);
    
    res.status(201).json({
      success: true,
      message: 'Note created successfully',
      data: note
    });
  } catch (error) {
    console.error('Error creating note:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// GET /notes - Get all notes
router.get('/', (req, res) => {
  try {
    const notes = notesStore.getAll();
    
    console.log(`Retrieved ${notes.length} notes`);
    
    res.json({
      success: true,
      message: `Found ${notes.length} notes`,
      data: notes
    });
  } catch (error) {
    console.error('Error retrieving notes:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// GET /notes/:id - Get a specific note by ID
router.get('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const note = notesStore.getById(id);
    
    if (!note) {
      console.log(`Note not found: ID ${id}`);
      return res.status(404).json({
        success: false,
        message: 'Note not found'
      });
    }
    
    console.log(`Retrieved note: ID ${note.id} - "${note.title}"`);
    
    res.json({
      success: true,
      message: 'Note found',
      data: note
    });
  } catch (error) {
    console.error('Error retrieving note:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// PUT /notes/:id - Update a note
router.put('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { title, content } = req.body;
    
    if (!title || !content) {
      return res.status(400).json({
        success: false,
        message: 'Title and content are required'
      });
    }
    
    const updatedNote = notesStore.update(id, title, content);
    
    if (!updatedNote) {
      console.log(`Note not found for update: ID ${id}`);
      return res.status(404).json({
        success: false,
        message: 'Note not found'
      });
    }
    
    console.log(`Note updated: ID ${updatedNote.id} - "${updatedNote.title}"`);
    
    res.json({
      success: true,
      message: 'Note updated successfully',
      data: updatedNote
    });
  } catch (error) {
    console.error('Error updating note:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// DELETE /notes/:id - Delete a note
router.delete('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const deleted = notesStore.delete(id);
    
    if (!deleted) {
      console.log(`Note not found for deletion: ID ${id}`);
      return res.status(404).json({
        success: false,
        message: 'Note not found'
      });
    }
    
    console.log(`Note deleted: ID ${id}`);
    
    res.json({
      success: true,
      message: 'Note deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting note:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

module.exports = router;