import React, { useEffect, useState } from 'react';
import axios from 'axios';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import 'katex/dist/katex.min.css';
import 'bootstrap/dist/css/bootstrap.min.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api/notes';

export default function MarkdownEditorWithMath() {
  const [notes, setNotes] = useState([]);
  const [currentNote, setCurrentNote] = useState({ _id: null, title: '', content: '' });
  const [search, setSearch] = useState('');

  const fetchNotes = async () => {
    const { data } = await axios.get(API_URL);
    setNotes(data);
  };

  useEffect(() => { fetchNotes(); }, []);

  const saveNote = async () => {
    if (currentNote._id) {
      await axios.put(`${API_URL}/${currentNote._id}`, currentNote);
    } else {
      await axios.post(API_URL, currentNote);
    }
    setCurrentNote({ _id: null, title: '', content: '' });
    fetchNotes();
  };

  const deleteNote = async (id) => {
    await axios.delete(`${API_URL}/${id}`);
    fetchNotes();
  };

  const filteredNotes = notes.filter(n =>
    n.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="container-fluid p-4 bg-light min-vh-100">
      <div className="row">
        {/* Sidebar */}
        <div className="col-md-3 border-end">
          <h4 className="mb-3">My Notes</h4>
          <input
            type="text"
            className="form-control mb-3"
            placeholder="Search notes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <ul className="list-group">
            {filteredNotes.map(note => (
              <li
                key={note._id}
                className={`list-group-item ${note._id === currentNote._id ? 'active' : ''}`}
                onClick={() => setCurrentNote(note)}
                style={{ cursor: 'pointer' }}
              >
                {note.title || 'Untitled Note'}
              </li>
            ))}
          </ul>
          <button
            className="btn btn-primary mt-3 w-100"
            onClick={() => setCurrentNote({ _id: null, title: '', content: '' })}
          >
            + New Note
          </button>
        </div>

        {/* Editor + Preview */}
        <div className="col-md-9">
          <div className="mb-3">
            <input
              type="text"
              className="form-control form-control-lg mb-2"
              placeholder="Note title"
              value={currentNote.title}
              onChange={(e) => setCurrentNote({ ...currentNote, title: e.target.value })}
            />
            <textarea
              className="form-control"
              rows="10"
              placeholder="Write your markdown here..."
              value={currentNote.content}
              onChange={(e) => setCurrentNote({ ...currentNote, content: e.target.value })}
            />
          </div>

          <div className="d-flex gap-2">
            <button className="btn btn-success" onClick={saveNote}>
              {currentNote._id ? 'Update Note' : 'Save Note'}
            </button>
            {currentNote._id && (
              <button className="btn btn-danger" onClick={() => deleteNote(currentNote._id)}>
                Delete
              </button>
            )}
          </div>

          <div className="mt-4">
            <h5>Preview</h5>
            <div className="border rounded p-3 bg-white">
              <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>
                {currentNote.content || 'Nothing to preview.'}
              </ReactMarkdown>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
