from html import escape
from pathlib import Path
import json

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfbase import pdfmetrics
from reportlab.platypus import (
    BaseDocTemplate,
    Frame,
    Image,
    NextPageTemplate,
    PageBreak,
    PageTemplate,
    Paragraph,
    Spacer,
    Table,
)
from reportlab.platypus.tableofcontents import TableOfContents
from PIL import Image as PILImage
from PIL import ImageOps


ROOT = Path(__file__).resolve().parent
OUTPUT = ROOT / "receptenboek.pdf"
PAGE_WIDTH, PAGE_HEIGHT = A4
INK = colors.HexColor("#1d211b")
RUST = colors.HexColor("#aa5b3d")
PAPER = colors.HexColor("#f4f1e8")


def register_fonts():
    candidates = [
        ("/System/Library/Fonts/Supplemental/Times New Roman.ttf", "BookSerif"),
        ("/Library/Fonts/Times New Roman.ttf", "BookSerif"),
    ]
    for font_path, font_name in candidates:
        if Path(font_path).exists():
            pdfmetrics.registerFont(TTFont(font_name, font_path))
            return font_name
    return "Times-Roman"


SERIF = register_fonts()


class RecipeBook(BaseDocTemplate):
    def __init__(self, filename, **kwargs):
        super().__init__(filename, **kwargs)
        frame = Frame(
            18 * mm,
            18 * mm,
            PAGE_WIDTH - 36 * mm,
            PAGE_HEIGHT - 36 * mm,
            id="normal",
            leftPadding=0,
            rightPadding=0,
            topPadding=0,
            bottomPadding=0,
        )
        self.addPageTemplates([
            PageTemplate(id="cover", frames=frame, onPage=cover_page),
            PageTemplate(id="content", frames=frame, onPage=content_page),
        ])
        self._heading_bookmarks = {}

    def afterFlowable(self, flowable):
        if isinstance(flowable, Paragraph) and flowable.style.name == "RecipeTitle":
            text = flowable.getPlainText()
            key = f"recipe-{self.seq.nextf('recipe')}"
            self.canv.bookmarkPage(key)
            self.canv.addOutlineEntry(text, key, level=0, closed=False)
            self.notify("TOCEntry", (0, text, self.page, key))


def cover_page(canvas, doc):
    canvas.saveState()
    canvas.setFillColor(PAPER)
    canvas.rect(0, 0, PAGE_WIDTH, PAGE_HEIGHT, fill=1, stroke=0)
    canvas.setFillColor(INK)
    canvas.setFont(SERIF, 18)
    canvas.drawCentredString(PAGE_WIDTH / 2, PAGE_HEIGHT - 45 * mm, "J & G")
    canvas.setFont(SERIF, 34)
    canvas.drawCentredString(PAGE_WIDTH / 2, PAGE_HEIGHT / 2 + 12 * mm, "Recepten")
    canvas.setFont("Helvetica", 11)
    canvas.setFillColor(RUST)
    canvas.drawCentredString(PAGE_WIDTH / 2, PAGE_HEIGHT / 2 - 2 * mm, "A4 UITVOERING VOOR DE KEUKEN")
    canvas.restoreState()


def content_page(canvas, doc):
    canvas.saveState()
    canvas.setFillColor(PAPER)
    canvas.rect(0, 0, PAGE_WIDTH, PAGE_HEIGHT, fill=1, stroke=0)
    canvas.setFillColor(INK)
    canvas.setFont("Helvetica", 8)
    canvas.drawString(18 * mm, 10 * mm, "J & G's Recepten")
    canvas.drawRightString(PAGE_WIDTH - 18 * mm, 10 * mm, str(doc.page))
    canvas.restoreState()


def style():
    styles = getSampleStyleSheet()
    styles.add(ParagraphStyle(
        name="CoverTitle",
        fontName=SERIF,
        fontSize=30,
        leading=34,
        alignment=TA_CENTER,
        textColor=INK,
        spaceAfter=8 * mm,
    ))
    styles.add(ParagraphStyle(
        name="TOCTitle",
        fontName=SERIF,
        fontSize=24,
        leading=28,
        textColor=INK,
        spaceAfter=8 * mm,
    ))
    styles.add(ParagraphStyle(
        name="RecipeTitle",
        fontName=SERIF,
        fontSize=23,
        leading=26,
        textColor=INK,
        spaceAfter=2 * mm,
    ))
    styles.add(ParagraphStyle(
        name="Category",
        fontName="Helvetica",
        fontSize=9,
        leading=11,
        textColor=RUST,
        spaceAfter=5 * mm,
    ))
    styles.add(ParagraphStyle(
        name="Section",
        fontName=SERIF,
        fontSize=17,
        leading=20,
        textColor=INK,
        spaceBefore=5 * mm,
        spaceAfter=3 * mm,
    ))
    styles.add(ParagraphStyle(
        name="Body",
        fontName="Helvetica",
        fontSize=9.5,
        leading=13,
        textColor=INK,
        spaceAfter=2 * mm,
    ))
    styles.add(ParagraphStyle(
        name="Step",
        fontName="Helvetica",
        fontSize=9.5,
        leading=13,
        leftIndent=7 * mm,
        firstLineIndent=-7 * mm,
        textColor=INK,
        spaceAfter=2.5 * mm,
    ))
    styles.add(ParagraphStyle(
        name="Description",
        fontName="Helvetica",
        fontSize=9,
        leading=13,
        textColor=colors.HexColor("#484d43"),
        borderPadding=(4 * mm, 0, 0, 0),
        spaceBefore=6 * mm,
    ))
    styles.add(ParagraphStyle(
        name="TOCLevel",
        fontName="Helvetica",
        fontSize=9,
        leading=12,
        textColor=INK,
        leftIndent=0,
        firstLineIndent=0,
    ))
    return styles


def safe(value):
    return escape(str(value or ""), quote=True)


def image_flowable(recipe):
    image_path = ROOT / recipe.get("image", "")
    if not image_path.exists():
        return Spacer(1, 2 * mm)
    normalized_path = Path("/tmp") / f"{Path(recipe['id']).stem}-print.jpg"
    with PILImage.open(image_path) as source:
        normalized = ImageOps.exif_transpose(source)
        normalized.convert("RGB").save(normalized_path, "JPEG", quality=92)
    image = Image(str(normalized_path))
    ratio = image.imageWidth / image.imageHeight
    width = 80 * mm
    height = width / ratio
    if height > 60 * mm:
        height = 60 * mm
        width = height * ratio
    image.drawWidth = width
    image.drawHeight = height
    return image


def add_recipe(story, recipe, styles):
    story.append(NextPageTemplate("content"))
    story.append(PageBreak())
    story.append(Paragraph(safe(recipe["title"]), styles["RecipeTitle"]))
    story.append(Paragraph(safe(recipe.get("category", "")), styles["Category"]))
    story.append(image_flowable(recipe))
    story.append(Spacer(1, 4 * mm))

    story.append(Paragraph("Ingrediënten", styles["Section"]))
    ingredient_items = []
    groups = recipe.get("ingredientGroups") or [{
        "title": "",
        "ingredients": recipe.get("ingredients", []),
    }]
    for group in groups:
        if group.get("title"):
            ingredient_items.append(Paragraph(safe(group["title"]), styles["Body"]))
        for item in group.get("ingredients", []):
            ingredient_items.append(Paragraph(safe(item), styles["Body"]))
    if ingredient_items:
        if len(ingredient_items) <= 12:
            ingredient_data = [[item] for item in ingredient_items]
            column_widths = [PAGE_WIDTH - 36 * mm]
        else:
            split = (len(ingredient_items) + 1) // 2
            left = ingredient_items[:split]
            right = ingredient_items[split:]
            rows = max(len(left), len(right))
            ingredient_data = [
                [left[index] if index < len(left) else "", right[index] if index < len(right) else ""]
                for index in range(rows)
            ]
            column_width = (PAGE_WIDTH - 36 * mm) / 2
            column_widths = [column_width, column_width]
        table = Table(ingredient_data, colWidths=column_widths, repeatRows=0)
        table.setStyle([
            ("VALIGN", (0, 0), (-1, -1), "TOP"),
            ("LINEBELOW", (0, 0), (-1, -1), 0.25, colors.HexColor("#dedbd1")),
            ("LEFTPADDING", (0, 0), (-1, -1), 3 * mm),
            ("RIGHTPADDING", (0, 0), (-1, -1), 2 * mm),
            ("TOPPADDING", (0, 0), (-1, -1), 2 * mm),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 2 * mm),
        ])
        story.append(table)

    story.append(Paragraph("Bereiding", styles["Section"]))
    step_groups = recipe.get("stepGroups") or [{
        "title": "",
        "steps": recipe.get("steps", []),
    }]
    number = 1
    for group in step_groups:
        if group.get("title"):
            story.append(Paragraph(safe(group["title"]), styles["Body"]))
        for item in group.get("steps", []):
            story.append(Paragraph(f"<b>{number:02d}</b>&nbsp;&nbsp;{safe(item)}", styles["Step"]))
            number += 1

    if recipe.get("description"):
        story.append(Paragraph(safe(recipe["description"]), styles["Description"]))


def build():
    data = json.loads((ROOT / "recipes.json").read_text(encoding="utf-8"))
    recipes = data["recipes"]
    styles = style()
    doc = RecipeBook(
        str(OUTPUT),
        pagesize=A4,
        leftMargin=18 * mm,
        rightMargin=18 * mm,
        topMargin=18 * mm,
        bottomMargin=18 * mm,
        title="J & G's Recepten",
        author="Jeroen & G",
    )

    story = []
    story.append(NextPageTemplate("cover"))
    story.append(Spacer(1, 170 * mm))
    story.append(Paragraph("J & G's Recepten", styles["CoverTitle"]))
    story.append(Paragraph(f"{len(recipes)} recepten", styles["Category"]))
    story.append(PageBreak())

    story.append(NextPageTemplate("content"))
    story.append(Paragraph("Inhoud", styles["TOCTitle"]))
    toc = TableOfContents()
    toc.levelStyles = [styles["TOCLevel"]]
    story.append(toc)
    story.append(PageBreak())

    for recipe in sorted(recipes, key=lambda item: (item.get("category", ""), item.get("title", ""))):
        add_recipe(story, recipe, styles)

    doc.multiBuild(story)
    print(f"Created {OUTPUT} with {len(recipes)} recipes.")


if __name__ == "__main__":
    build()
