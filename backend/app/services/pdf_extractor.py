from dataclasses import dataclass
from typing import List, Tuple
import io
import fitz  # PyMuPDF
from PIL import Image


@dataclass
class ExtractedPage:
    page_number: int
    text: str
    is_scanned: bool = False
    ocr_used: bool = False


def extract_pdf_pages(
    pdf_bytes: bytes,
    max_pages: int = 150,
    min_text_threshold: int = 30,
) -> Tuple[List[ExtractedPage], List[str]]:
    """
    Extract text page-by-page from a PDF.
    Falls back to OCR (pytesseract) when a page has very little selectable text.
    """
    if not pdf_bytes or not pdf_bytes.startswith(b"%PDF"):
        raise ValueError("Invalid PDF file: missing %PDF header.")

    try:
        doc = fitz.open(stream=pdf_bytes, filetype="pdf")
    except Exception as exc:
        raise ValueError(f"Could not open PDF document: {exc}") from exc

    total_pages = len(doc)
    if total_pages == 0:
        raise ValueError("The uploaded PDF has 0 pages.")
    if total_pages > max_pages:
        raise ValueError(
            f"PDF has {total_pages} pages, which exceeds the limit of {max_pages} pages."
        )

    pages: List[ExtractedPage] = []
    warnings: List[str] = []

    for idx in range(total_pages):
        page_num = idx + 1
        page = doc[idx]
        text = (page.get_text("text") or "").strip()

        if len(text) >= min_text_threshold:
            pages.append(ExtractedPage(page_number=page_num, text=text))
            continue

        # Scanned page detected -> attempt OCR fallback
        ocr_text = ""
        ocr_used = False
        try:
            import pytesseract

            pix = page.get_pixmap(dpi=200)
            img = Image.open(io.BytesIO(pix.tobytes("png")))
            ocr_text = (pytesseract.image_to_string(img) or "").strip()
            ocr_used = True
        except Exception:
            ocr_used = False

        final_text = ocr_text if len(ocr_text) >= min_text_threshold else text
        if not final_text:
            warnings.append(
                f"Page {page_num} appears to be scanned or unreadable; manual verification required."
            )
        pages.append(
            ExtractedPage(
                page_number=page_num,
                text=final_text,
                is_scanned=True,
                ocr_used=ocr_used,
            )
        )

    doc.close()
    return pages, warnings
