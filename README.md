# Smart Document Analyzer using RAG (100% Free Version)

This is a full-stack, completely free, and open-source Document Analyzer using Retrieval-Augmented Generation (RAG). It features a beautiful, glassmorphism-styled React frontend and a powerful, entirely local FastAPI backend.

![Beautiful UI](https://via.placeholder.com/800x400.png?text=Smart+Document+Analyzer+UI)

## 🌟 Features
- **100% Free & Local**: No OpenAI API keys required. Runs entirely on your machine.
- **Beautiful UI**: Modern glassmorphism design with Framer Motion animations and Dark Mode.
- **Multi-Format Support**: Upload PDF, DOCX, and TXT files via drag-and-drop.
- **Local LLM**: Powered by Ollama (`mistral` model by default) for high-quality, private answers.
- **Source Citations**: Answers include exact source chunks from your uploaded documents.
- **Fast Vector Search**: Uses HuggingFace Sentence Transformers and FAISS CPU for efficient retrieval.

## 🏗️ Architecture

```mermaid
graph TD
    A[User / Frontend] -->|1. Upload Doc| B(FastAPI Backend)
    A -->|3. Ask Question| B
    B -->|2. Extract & Chunk| C[LangChain]
    C -->|Embeddings| D[HuggingFace: all-MiniLM-L6-v2]
    D -->|Store| E[(FAISS Vector DB)]
    B -->|4. Retrieve Context| E
    E -->|Context + Query| F[Ollama Local LLM]
    F -->|Generate Answer| B
    B -->|5. Return Answer| A
```

## ⚙️ Prerequisites

Before you start, ensure you have the following installed:
1. **Node.js** (for the frontend)
2. **Python 3.9+** (for the backend)
3. **Ollama**: Download from [ollama.com](https://ollama.com/) and run the following in your terminal to download the model:
   ```bash
   ollama run mistral
   ```

## 🚀 Setup Instructions

### 1. Backend Setup (FastAPI + LangChain)
Open a terminal and navigate to the `backend` folder:
```bash
cd backend
python3 -m venv venv
source venv/bin/activate  # On Windows use `venv\Scripts\activate`
pip install -r requirements.txt
```
Run the backend server:
```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```
*(The backend will run at http://localhost:8000)*

### 2. Frontend Setup (React + Tailwind CSS)
Open a new terminal and navigate to the `frontend` folder:
```bash
cd frontend
npm install
```
Run the frontend development server:
```bash
npm run dev
```
*(The frontend will run at http://localhost:5173)*

## 💡 Usage

1. Open your browser to the Frontend URL (usually `http://localhost:5173`).
2. Drag and drop a document (.pdf, .docx, or .txt) into the Sidebar.
3. Wait for the upload and processing to complete.
4. Type a question in the chat interface. The system will search the vector database, retrieve relevant chunks, and use Ollama to generate an answer.
5. Hover over the "Sources" buttons below the AI response to see exactly where the information came from.
6. Use "Clear All Data" in the sidebar to reset the database.

## 🛠️ Tech Stack
- **Frontend**: React.js, Vite, Tailwind CSS v4, Framer Motion, Axios, Lucide React.
- **Backend**: Python, FastAPI, Uvicorn, Python-Multipart.
- **RAG Framework**: LangChain, PyPDF, Python-docx.
- **AI Models**: HuggingFace (`all-MiniLM-L6-v2`), Ollama (`mistral`).
- **Vector Database**: FAISS (Facebook AI Similarity Search).
