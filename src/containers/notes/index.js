import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Box,
  Button,
  TextField,
  Card,
  CardContent,
  CardActions,
  Grid,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Alert,
  Chip
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Close as CloseIcon,
  Visibility as ViewIcon
} from '@mui/icons-material';

const API_BASE_URL = 'http://localhost:8084/presale';

const Notes = () => {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [openDialog, setOpenDialog] = useState(false);
  const [openViewDialog, setOpenViewDialog] = useState(false);
  const [currentNote, setCurrentNote] = useState(null);
  const [viewNote, setViewNote] = useState(null);
  const [formData, setFormData] = useState({ title: '', content: '' });
  const [alert, setAlert] = useState({ show: false, message: '', type: 'success' });

  // Fetch all notes
  const fetchNotes = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/notes`);
      const data = await response.json();
      if (data.success) {
        setNotes(data.data);
        showAlert(`Loaded ${data.data.length} notes`, 'success');
      }
    } catch (error) {
      console.error('Error fetching notes:', error);
      showAlert('Failed to fetch notes', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Create a new note
  const createNote = async () => {
    if (!formData.title.trim() || !formData.content.trim()) {
      showAlert('Title and content are required', 'error');
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/notes`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });
      const data = await response.json();
      
      if (data.success) {
        setNotes([...notes, data.data]);
        showAlert('Note created successfully!', 'success');
        resetForm();
      } else {
        showAlert(data.message, 'error');
      }
    } catch (error) {
      console.error('Error creating note:', error);
      showAlert('Failed to create note', 'error');
    }
  };

  // Update an existing note
  const updateNote = async () => {
    if (!formData.title.trim() || !formData.content.trim()) {
      showAlert('Title and content are required', 'error');
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/notes/${currentNote.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });
      const data = await response.json();
      
      if (data.success) {
        setNotes(notes.map(note => 
          note.id === currentNote.id ? data.data : note
        ));
        showAlert('Note updated successfully!', 'success');
        resetForm();
      } else {
        showAlert(data.message, 'error');
      }
    } catch (error) {
      console.error('Error updating note:', error);
      showAlert('Failed to update note', 'error');
    }
  };

  // View a specific note
  const viewNoteDetails = async (id) => {
    try {
      const response = await fetch(`${API_BASE_URL}/notes/${id}`);
      const data = await response.json();
      
      if (data.success) {
        setViewNote(data.data);
        setOpenViewDialog(true);
        showAlert('Note loaded successfully!', 'success');
      } else {
        showAlert(data.message, 'error');
      }
    } catch (error) {
      console.error('Error fetching note:', error);
      showAlert('Failed to fetch note', 'error');
    }
  };

  // Delete a note
  const deleteNote = async (id) => {
    if (!window.confirm('Are you sure you want to delete this note?')) {
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/notes/${id}`, {
        method: 'DELETE',
      });
      const data = await response.json();
      
      if (data.success) {
        setNotes(notes.filter(note => note.id !== id));
        showAlert('Note deleted successfully!', 'success');
      } else {
        showAlert(data.message, 'error');
      }
    } catch (error) {
      console.error('Error deleting note:', error);
      showAlert('Failed to delete note', 'error');
    }
  };

  // Helper functions
  const showAlert = (message, type) => {
    setAlert({ show: true, message, type });
    setTimeout(() => setAlert({ show: false, message: '', type: 'success' }), 3000);
  };

  const resetForm = () => {
    setFormData({ title: '', content: '' });
    setCurrentNote(null);
    setOpenDialog(false);
  };

  const closeViewDialog = () => {
    setViewNote(null);
    setOpenViewDialog(false);
  };

  const handleEdit = (note) => {
    setCurrentNote(note);
    setFormData({ title: note.title, content: note.content });
    setOpenDialog(true);
  };

  const handleSubmit = () => {
    if (currentNote) {
      updateNote();
    } else {
      createNote();
    }
  };

  // Load notes on component mount
  useEffect(() => {
    fetchNotes();
  }, []);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h3" component="h1" gutterBottom>
          Notes Manager
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => setOpenDialog(true)}
          size="large"
        >
          Add New Note
        </Button>
      </Box>

      {/* Alert */}
      {alert.show && (
        <Alert severity={alert.type} sx={{ mb: 2 }}>
          {alert.message}
        </Alert>
      )}

      {/* Stats */}
      <Box sx={{ mb: 3 }}>
        <Chip 
          label={`Total Notes: ${notes.length}`} 
          color="primary" 
          variant="outlined" 
        />
        <Button 
          onClick={fetchNotes} 
          sx={{ ml: 2 }} 
          disabled={loading}
          variant="outlined"
        >
          {loading ? 'Refreshing...' : 'Refresh'}
        </Button>
      </Box>

      {/* Notes Grid */}
      {notes.length === 0 ? (
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <Typography variant="h6" color="text.secondary">
            No notes yet. Create your first note!
          </Typography>
        </Box>
      ) : (
        <Grid container spacing={3}>
          {notes.map((note) => (
            <Grid item xs={12} md={6} lg={4} key={note.id}>
              <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <CardContent sx={{ flexGrow: 1 }}>
                  <Typography variant="h6" component="h2" gutterBottom>
                    {note.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    {note.content}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Created: {formatDate(note.createdAt)}
                  </Typography>
                  {note.updatedAt !== note.createdAt && (
                    <Typography variant="caption" color="text.secondary" display="block">
                      Updated: {formatDate(note.updatedAt)}
                    </Typography>
                  )}
                </CardContent>
                <CardActions>
                  <IconButton
                    onClick={() => viewNoteDetails(note.id)}
                    color="info"
                    size="small"
                    title="View Note"
                  >
                    <ViewIcon />
                  </IconButton>
                  <IconButton
                    onClick={() => handleEdit(note)}
                    color="primary"
                    size="small"
                    title="Edit Note"
                  >
                    <EditIcon />
                  </IconButton>
                  <IconButton
                    onClick={() => deleteNote(note.id)}
                    color="error"
                    size="small"
                    title="Delete Note"
                  >
                    <DeleteIcon />
                  </IconButton>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Add/Edit Dialog */}
      <Dialog 
        open={openDialog} 
        onClose={resetForm} 
        maxWidth="sm" 
        fullWidth
      >
        <DialogTitle>
          {currentNote ? 'Edit Note' : 'Create New Note'}
          <IconButton
            aria-label="close"
            onClick={resetForm}
            sx={{ position: 'absolute', right: 8, top: 8 }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Title"
            fullWidth
            variant="outlined"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            sx={{ mb: 2 }}
          />
          <TextField
            margin="dense"
            label="Content"
            fullWidth
            multiline
            rows={4}
            variant="outlined"
            value={formData.content}
            onChange={(e) => setFormData({ ...formData, content: e.target.value })}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={resetForm}>Cancel</Button>
          <Button onClick={handleSubmit} variant="contained">
            {currentNote ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* View Note Dialog */}
      <Dialog 
        open={openViewDialog} 
        onClose={closeViewDialog} 
        maxWidth="md" 
        fullWidth
      >
        <DialogTitle>
          👁️ View Note
          <IconButton
            aria-label="close"
            onClick={closeViewDialog}
            sx={{ position: 'absolute', right: 8, top: 8 }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          {viewNote && (
            <Box>
              <Typography variant="h5" component="h2" gutterBottom sx={{ fontWeight: 'bold', color: 'primary.main' }}>
                {viewNote.title}
              </Typography>
              
              <Typography variant="body1" sx={{ mb: 3, lineHeight: 1.6 }}>
                {viewNote.content}
              </Typography>
              
              <Box sx={{ mt: 2, p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
                <Typography variant="caption" color="text.secondary" display="block">
                  <strong>ID:</strong> {viewNote.id}
                </Typography>
                <Typography variant="caption" color="text.secondary" display="block">
                  <strong>Created:</strong> {formatDate(viewNote.createdAt)}
                </Typography>
                {viewNote.updatedAt !== viewNote.createdAt && (
                  <Typography variant="caption" color="text.secondary" display="block">
                    <strong>Last Updated:</strong> {formatDate(viewNote.updatedAt)}
                  </Typography>
                )}
              </Box>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={closeViewDialog} variant="outlined">
            Close
          </Button>
          {viewNote && (
            <>
              <Button 
                onClick={() => {
                  handleEdit(viewNote);
                  closeViewDialog();
                }} 
                variant="contained"
                startIcon={<EditIcon />}
              >
                Edit
              </Button>
              <Button 
                onClick={() => {
                  deleteNote(viewNote.id);
                  closeViewDialog();
                }} 
                variant="contained"
                color="error"
                startIcon={<DeleteIcon />}
              >
                Delete
              </Button>
            </>
          )}
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default Notes;