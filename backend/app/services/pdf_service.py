import pymupdf as fitz  # PyMuPDF
from typing import List, Tuple
import os

class PDFService:
    @staticmethod
    def extract_text_from_pdf(file_path: str) -> List[Tuple[int, str]]:
        """
        Extrai texto de um arquivo PDF página por página.
        Retorna uma lista de tuplas contendo (page_number, text).
        """
        if not os.path.exists(file_path):
            raise FileNotFoundError(f"File not found: {file_path}")

        try:
            doc = fitz.open(file_path)
        except Exception as e:
            raise ValueError(f"Failed to open PDF file: {e}")

        pages_text = []
        for page_num in range(len(doc)):
            page = doc[page_num]
            text = page.get_text("text").strip()
            # Usamos índice baseado em 1 para números de página para melhor experiência do usuário
            pages_text.append((page_num + 1, text))
            
        return pages_text

    @staticmethod
    def get_total_pages(file_path: str) -> int:
        try:
            doc = fitz.open(file_path)
            return len(doc)
        except:
            return 0
