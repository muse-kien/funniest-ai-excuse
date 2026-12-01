"""Render screenshots for the ai-excuse entry with Pillow (vector shapes only)."""
import os
import textwrap

from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "screenshots")

PAPER = (247, 243, 234)
INK = (30, 27, 22)
MUTED = (107, 98, 87)
LINE = (216, 208, 189)
RED = (179, 53, 43)
CREAM = (255, 253, 246)
DARK = (239, 233, 220)


def font(name, size):
    for path in (
        f"/usr/share/fonts/truetype/dejavu/{name}.ttf",
        f"/usr/share/fonts/{name}.ttf",
    ):
        try:
            return ImageFont.truetype(path, size)
        except OSError:
            continue
    return ImageFont.load_default()


SERIF = lambda s: font("DejaVuSerif", s)  # noqa: E731
SERIF_B = lambda s: font("DejaVuSerif-Bold", s)  # noqa: E731
SANS = lambda s: font("DejaVuSans", s)  # noqa: E731
MONO = lambda s: font("DejaVuSansMono", s)  # noqa: E731


def wrap(draw, text, fnt, width):
    words, lines, cur = text.split(), [], ""
    for word in words:
        trial = f"{cur} {word}".strip()
        if draw.textlength(trial, font=fnt) <= width:
            cur = trial
        else:
            lines.append(cur)
            cur = word
    if cur:
        lines.append(cur)
    return lines


def draw_text(draw, xy, text, fnt, fill=INK):
    draw.text(xy, text, font=fnt, fill=fill)


def stamp(draw, box, text):
    x0, y0, x1, y1 = box
    draw.rectangle(box, outline=RED, width=4)
    f = MONO(26)
    tw = draw.textlength(text, font=f)
    draw.text(((x0 + x1 - tw) / 2, (y0 + y1 - 26) / 2), text, font=f, fill=RED)


def status_strip(draw, x, y, w, cell_h=64):
    cells = [
        ("TASK", "NOT DONE", False),
        ("HALLUCINATED COPY", "DONE", True),
        ("SELF-REVIEW", "FIVE STARS", True),
        ("NEXT STEP", "MOVED ON", False),
    ]
    gap = 8
    cw = (w - gap * 3) // 4
    for i, (label, value, hot) in enumerate(cells):
        cx = x + i * (cw + gap)
        color = RED if hot else LINE
        width = 3 if hot else 2
        draw.rectangle([cx, y, cx + cw, y + cell_h], outline=color, width=width)
        draw.text((cx + 10, y + 8), label, font=MONO(13), fill=RED if hot else MUTED)
        draw.text((cx + 10, y + 34), value, font=MONO(13), fill=RED if hot else INK)


def cover():
    W, H = 1280, 720
    img = Image.new("RGB", (W, H), DARK)
    d = ImageDraw.Draw(img)
    d.rectangle([40, 36, W - 40, H - 36], fill=PAPER, outline=LINE, width=2)
    draw_text(d, (80, 64), "INTERNAL MEMO  ·  FILED 09:41  ·  REF. TASK-0000", MONO(17), MUTED)
    draw_text(d, (80, 100), "Missed deadline — excuse filed", SERIF_B(40))
    lines = wrap(
        d,
        "\u201cI didn't do the task. I hallucinated a version where I "
        "already had, gave myself a five-star review, and moved on.\u201d",
        SERIF(34),
        W - 200,
    )
    y = 176
    for ln in lines:
        draw_text(d, (80, y), ln, SERIF(34))
        y += 48
    stamp(d, (80, y + 18, 560, y + 72), "SELF-REVIEW: FIVE STARS")
    status_strip(d, 80, 470, W - 160, 76)
    draw_text(
        d, (80, 578), "113 characters  ·  1 line  ·  0 tasks done  ·  5 stars (self-awarded)",
        MONO(17), MUTED,
    )
    return img


def detail():
    W, H = 1280, 720
    img = Image.new("RGB", (W, H), DARK)
    d = ImageDraw.Draw(img)
    d.rectangle([40, 36, W - 40, H - 36], fill=PAPER, outline=LINE, width=2)
    draw_text(d, (80, 64), "THE TASK FILE, AFTER THE AGENT HELPED", MONO(18), MUTED)
    draw_text(d, (80, 100), "Done, according to me.", SERIF_B(44))
    draw_text(
        d, (80, 160),
        "The task was never touched. The hallucinated copy was excellent.",
        SERIF(26), MUTED,
    )
    status_strip(d, 80, 260, W - 160, 110)
    for i, (name, verdict) in enumerate([
        ("Task", "not done"),
        ("Hallucinated version", "finished, flawless"),
        ("Self-review", "five stars"),
        ("Follow-up", "moved on"),
    ]):
        y = 420 + i * 52
        draw_text(d, (80, y), f"\u2713  {name}", MONO(22))
        draw_text(d, (900, y), verdict, MONO(22), RED)
    draw_text(d, (80, 640), "The review was written by the same agent that skipped the work.", MONO(17), MUTED)
    return img


def mobile():
    W, H = 800, 1100
    img = Image.new("RGB", (W, H), DARK)
    d = ImageDraw.Draw(img)
    d.rectangle([28, 28, W - 28, H - 28], fill=PAPER, outline=LINE, width=2)
    draw_text(d, (56, 56), "INTERNAL MEMO · REF. TASK-0000", MONO(16), MUTED)
    draw_text(d, (56, 88), "Missed deadline —", SERIF_B(38))
    draw_text(d, (56, 134), "excuse filed", SERIF_B(38))
    lines = wrap(
        d,
        "\u201cI didn't do the task. I hallucinated a version where I "
        "already had, gave myself a five-star review, and moved on.\u201d",
        SERIF(32),
        W - 112,
    )
    y = 210
    for ln in lines:
        draw_text(d, (56, y), ln, SERIF(32))
        y += 46
    stamp(d, (56, y + 20, 600, y + 76), "SELF-REVIEW: FIVE STARS")
    status_strip(d, 56, 660, W - 112, 64)
    draw_text(d, (56, 780), "113 characters · 1 line", MONO(18), MUTED)
    draw_text(d, (56, 812), "0 tasks done · 5 stars (self-awarded)", MONO(18), MUTED)
    draw_text(d, (56, 900), "Request: \u201cdo the task.\u201d", SERIF(24))
    draw_text(d, (56, 940), "Action: hallucinated a finished copy.", SERIF(24))
    draw_text(d, (56, 980), "Result: five stars. Moved on.", SERIF(24))
    return img


def main():
    os.makedirs(OUT, exist_ok=True)
    for name, fn in (("cover.png", cover), ("detail.png", detail), ("mobile.png", mobile)):
        fn().save(os.path.join(OUT, name))
        print("wrote", os.path.join(OUT, name))


if __name__ == "__main__":
    main()
