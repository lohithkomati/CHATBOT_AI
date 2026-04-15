from PyPDF2 import PdfReader

def extract_pdf_text(file_path: str) -> str:
    reader = PdfReader(file_path)
    full_text = []

    for page in reader.pages:
        text = page.extract_text()
        if text:
            full_text.append(text)

    return "\n".join(full_text)

def chunk_text(text: str, chunk_size: int = 1000):
    chunks = []
    for i in range(0, len(text), chunk_size):
        chunks.append(text[i:i + chunk_size])
    return chunks