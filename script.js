// =============================================
// 1. DOM ELEMENTS
// =============================================

const noteForm = document.getElementById("noteForm");
const noteTitle = document.getElementById("noteTitle");
const noteContent = document.getElementById("noteContent");

const searchInput = document.getElementById("searchInput");

const emptyNotesState = document.getElementById("emptyNotesState");

const addNoteBtn = document.getElementById("addNoteBtn");

const notesGrid = document.getElementById("notesGrid");

// =============================================
// 2. DATA + STORAGE KEY
// =============================================

let notes = [];
let editingNoteId = null;

const storageKey = "notesContentStorage";

// =============================================
// 3. SAVE NOTES
// =============================================

function saveNotes() {
  localStorage.setItem(storageKey, JSON.stringify(notes));
}

// =============================================
// 4. LOAD NOTES
// =============================================

function loadNotes() {
  const loadedNotes = localStorage.getItem(storageKey);

  if (loadedNotes) {
    notes = JSON.parse(loadedNotes);
  }
}

// =============================================
// 5. ADD NOTE
// =============================================

function addNote() {
  const title = noteTitle.value.trim();
  const content = noteContent.value.trim();

  if (title === "" || content === "") {
    alert("Please add title and content");
    return;
  }

  let wasEditing = false;

  if (editingNoteId === null) {
    const newNote = {
      id: Date.now(),
      title: title,
      content: content,
      createdAt: new Date().toLocaleString(),
    };

    notes.push(newNote);
  } else {
    wasEditing = true;

    notes = notes.map((note) => {
      if (note.id === editingNoteId) {
        return {
          ...note,
          title: title,
          content: content,
        };
      }

      return note;
    });

    editingNoteId = null;
    addNoteBtn.textContent = "Add Note";
  }

  noteForm.reset();

  saveNotes();
  renderNotes();

  if (wasEditing) {
    notesGrid.scrollIntoView({
      block: "start",
      behavior: "smooth",
    });
  }
}

// =============================================
// 6. RENDER NOTES
// =============================================

function renderNotes(filteredNotes = notes) {
  notesGrid.innerHTML = "";

  if (filteredNotes.length === 0) {
    emptyNotesState.style.display = "block";
    return;
  } else {
    emptyNotesState.style.display = "none";
  }

  filteredNotes.forEach((note) => {
    const noteCard = document.createElement("div");
    noteCard.className = "note-card";

    noteCard.innerHTML = `
    <div class="note-card-top">
    <h3 class="note-card-title">${note.title}</h3>
    <span class="note-card-meta">${note.createdAt}</span>
    </div>

    <p class="note-card-content">${note.content}</p>

    <div class="note-card-actions">
      <button class="note-btn edit-btn">Edit</button>
       <button class="note-btn delete-btn">Delete</button>
    </div>
    `;

    const editBtn = noteCard.querySelector(".edit-btn");
    const deleteBtn = noteCard.querySelector(".delete-btn");

    editBtn.addEventListener("click", function () {
      editNote(note.id);
    });

    deleteBtn.addEventListener("click", function () {
      deleteNote(note.id);
    });

    notesGrid.appendChild(noteCard);
  });
}

// =============================================
// 7. DELETE NOTE
// =============================================

function deleteNote(noteId) {
  if (editingNoteId === noteId) {
    editingNoteId = null;
    noteForm.reset();
    addNoteBtn.textContent = "Add Note";
  }

  notes = notes.filter((note) => note.id !== noteId);

  saveNotes();
  searchNotes();
}

// =============================================
// 8. EDIT NOTE
// =============================================

function editNote(noteId) {
  const noteToEdit = notes.find((note) => note.id === noteId);

  if (!noteToEdit) {
    return;
  }

  noteTitle.value = noteToEdit.title;
  noteContent.value = noteToEdit.content;

  editingNoteId = noteId;
  addNoteBtn.textContent = "Update Note";

  window.scrollTo({
    top: 0,
    behavior: "smooth",
  });

  noteTitle.focus();
}

// =============================================
// 9. SEARCH NOTES
// =============================================

function searchNotes() {
  const query = searchInput.value.toLowerCase().trim();

  const filteredNotes = notes.filter((note) => {
    return (
      note.title.toLowerCase().includes(query) ||
      note.content.toLowerCase().includes(query)
    );
  });

  renderNotes(filteredNotes);
}

// =============================================
// 10. EVENT LISTENERS
// =============================================

noteForm.addEventListener("submit", function (event) {
  event.preventDefault();

  addNote();
});

searchInput.addEventListener("input", function () {
  searchNotes();
});

// =============================================
// 11. APP INIT
// =============================================

loadNotes();
renderNotes();
