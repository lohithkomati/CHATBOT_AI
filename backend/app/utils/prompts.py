def build_document_prompt(context: str, question: str) -> str:
    return f"""
You are a document assistant.

Answer only from the provided context.
Do not make up information.
If the answer is not in the context, say:
"The answer is not available in the uploaded document."

Context:
{context}

Question:
{question}
"""