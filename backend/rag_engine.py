import os
import shutil
from typing import List

from langchain_community.document_loaders import PyPDFLoader, Docx2txtLoader, TextLoader
from langchain_community.embeddings import HuggingFaceEmbeddings
from langchain_community.vectorstores import FAISS
from langchain_ollama import OllamaLLM
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_core.prompts import PromptTemplate
from langchain_core.runnables import RunnablePassthrough
from langchain_core.output_parsers import StrOutputParser

# Constants
DATA_DIR = os.path.join(os.path.dirname(__file__), "..", "data")
VECTOR_STORE_DIR = os.path.join(DATA_DIR, "vectorstore")

# Initialize models
embeddings = HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2")
llm = OllamaLLM(model="mistral")

# Prompt Template for QA
prompt_template = """Use the following pieces of context to answer the user's question. 
If you don't know the answer, just say that you don't know, don't try to make up an answer.

Context: {context}

Question: {question}

Answer:"""

PROMPT = PromptTemplate(
    template=prompt_template, input_variables=["context", "question"]
)


def init_directories():
    os.makedirs(DATA_DIR, exist_ok=True)
    os.makedirs(VECTOR_STORE_DIR, exist_ok=True)

init_directories()

def get_vector_store():
    if os.path.exists(os.path.join(VECTOR_STORE_DIR, "index.faiss")):
        return FAISS.load_local(VECTOR_STORE_DIR, embeddings, allow_dangerous_deserialization=True)
    return None

def process_and_add_document(file_path: str):
    # Determine file type and use appropriate loader
    if file_path.endswith('.pdf'):
        loader = PyPDFLoader(file_path)
    elif file_path.endswith('.docx'):
        loader = Docx2txtLoader(file_path)
    elif file_path.endswith('.txt'):
        loader = TextLoader(file_path)
    else:
        raise ValueError("Unsupported file format")

    documents = loader.load()

    # Split text into chunks
    text_splitter = RecursiveCharacterTextSplitter(chunk_size=1000, chunk_overlap=200)
    texts = text_splitter.split_documents(documents)

    # Update or create vector store
    vector_store = get_vector_store()
    
    if vector_store:
        vector_store.add_documents(texts)
    else:
        vector_store = FAISS.from_documents(texts, embeddings)
        
    # Save locally
    vector_store.save_local(VECTOR_STORE_DIR)

def format_docs(docs):
    return "\n\n".join(doc.page_content for doc in docs)

def query_documents(query: str, chat_history: List = []):
    vector_store = get_vector_store()
    if not vector_store:
        return {"answer": "No documents uploaded yet. Please upload a document first.", "sources": []}

    # Set up the retriever
    retriever = vector_store.as_retriever(search_kwargs={"k": 3})
    
    # Get relevant documents for source citations
    source_docs = retriever.invoke(query)
    
    # Build chain using LCEL (LangChain Expression Language)
    chain = (
        {"context": retriever | format_docs, "question": RunnablePassthrough()}
        | PROMPT
        | llm
        | StrOutputParser()
    )

    answer = chain.invoke(query)
    
    # Extract sources
    sources = [{"source": doc.metadata.get("source", "Unknown"), "content": doc.page_content[:200] + "..."} for doc in source_docs]
    
    return {"answer": answer, "sources": sources}

def clear_data():
    if os.path.exists(DATA_DIR):
        shutil.rmtree(DATA_DIR)
    init_directories()
