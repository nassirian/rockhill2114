// In-memory data structure for notes
class Note {
  constructor(id, title, content, createdAt = new Date(), updatedAt = new Date()) {
    this.id = id;
    this.title = title;
    this.content = content;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }
}

// In-memory storage
let notes = [];
let nextId = 1;

// Helper functions for CRUD operations
const notesStore = {
  // Create a new note
  create(title, content) {
    const note = new Note(nextId++, title, content);
    notes.push(note);
    return note;
  },

  // Get all notes
  getAll() {
    return notes;
  },

  // Get note by ID
  getById(id) {
    return notes.find(note => note.id === parseInt(id));
  },

  // Update note by ID
  update(id, title, content) {
    const noteIndex = notes.findIndex(note => note.id === parseInt(id));
    if (noteIndex === -1) return null;
    
    notes[noteIndex].title = title;
    notes[noteIndex].content = content;
    notes[noteIndex].updatedAt = new Date();
    return notes[noteIndex];
  },

  // Delete note by ID
  delete(id) {
    const noteIndex = notes.findIndex(note => note.id === parseInt(id));
    if (noteIndex === -1) return false;
    
    notes.splice(noteIndex, 1);
    return true;
  }
};

module.exports = { Note, notesStore };