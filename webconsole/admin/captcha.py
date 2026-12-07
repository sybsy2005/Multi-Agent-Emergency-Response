"""Render a short, case-insensitive picture challenge for anonymous forms."""
import io
import secrets

from PIL import Image, ImageDraw, ImageFont


ALPHABET = "234679ACDEFHJKMNPRTUVWXY"
LENGTH = 4
TTL = 120


def make_answer():
    return "".join(secrets.choice(ALPHABET) for _ in range(LENGTH))


def render(answer):
    image = Image.new("RGB", (148, 48), "#e7eef8")
    draw = ImageDraw.Draw(image)
    for _ in range(65):
        draw.point((secrets.randbelow(148), secrets.randbelow(48)), fill="#8499b5")
    for _ in range(3):
        draw.line([(0, secrets.randbelow(48)), (74, secrets.randbelow(48)),
                   (147, secrets.randbelow(48))], fill="#acbdd3", width=2)
    try:
        font = ImageFont.truetype("arialbd.ttf", 33)
    except OSError:
        font = ImageFont.load_default(size=33)
    for index, char in enumerate(answer):
        glyph = Image.new("RGBA", (42, 48))
        ImageDraw.Draw(glyph).text((21, 24), char, font=font, anchor="mm",
                                   fill=secrets.choice(("#142e50", "#284c79", "#17536a")))
        glyph = glyph.rotate(secrets.randbelow(19)-9, Image.Resampling.BICUBIC)
        image.paste(glyph, (index*34+secrets.randbelow(5), secrets.randbelow(5)-2), glyph)
    out = io.BytesIO()
    image.save(out, format="PNG")
    return out.getvalue()
