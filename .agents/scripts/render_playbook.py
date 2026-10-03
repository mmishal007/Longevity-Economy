from pathlib import Path

import fitz

source = Path("attached_assets/Longevity_Economy_Playbook_Design_System_(1)_1791035967399.pdf")
output = Path(".agents/outputs/playbook-pages")
output.mkdir(parents=True, exist_ok=True)

document = fitz.open(source)
print(f"pages={document.page_count}")
for index, page in enumerate(document, start=1):
    image = page.get_pixmap(matrix=fitz.Matrix(1.5, 1.5), alpha=False)
    image.save(output / f"page-{index:02d}.png")
    print(f"page {index}: {page.rect.width:.0f}x{page.rect.height:.0f}")