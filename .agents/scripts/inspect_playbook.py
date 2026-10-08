from pathlib import Path
import fitz

source = Path("attached_assets/WEF_The_Longevity_Economy_Playbook_Designing_the_Future_for_an_1791429693807.pdf")
output = Path(".agents/outputs/playbook-inspection")
output.mkdir(parents=True, exist_ok=True)
document = fitz.open(source)
pages = []
print(f"Pages: {len(document)}")
for index, page in enumerate(document):
    text = page.get_text()
    pages.append(f"\n\n=== PAGE {index + 1} ===\n{text}")
    print(f"{index + 1}: {' '.join(text.split())[:140]}")
(output / "text.txt").write_text("".join(pages))
for index in [1, 2, 4]:
    document[index].get_pixmap(matrix=fitz.Matrix(1, 1)).save(output / f"page-{index + 1}.png")
