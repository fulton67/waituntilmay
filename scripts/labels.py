"""
Address labels (4x6 in, one per page) for open sie orders, from the Shopify admin.

These are address labels only: no postage, no tracking number. Postage is bought
separately (Shopify admin > Orders > Create shipping label, or at the counter).

    python scripts/labels.py --orders 1012,1040 --more 10 --out C:/path/labels.pdf

--orders  order numbers that go first (people who wrote in)
--more    how many further open orders to add after them, oldest first
--all     every open order (ignores --more)

reportlab is read from REPORTLAB_PATH if it is not installed.
"""
import argparse
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
if os.environ.get("REPORTLAB_PATH"):
    sys.path.insert(0, os.environ["REPORTLAB_PATH"])

from reportlab.lib.units import inch  # noqa: E402
from reportlab.pdfbase import pdfmetrics  # noqa: E402
from reportlab.pdfbase.ttfonts import TTFont  # noqa: E402
from reportlab.pdfgen import canvas  # noqa: E402

from shopify import Shopify  # noqa: E402

QUERY = """
query($cursor: String) {
  orders(first: 100, after: $cursor, sortKey: CREATED_AT, query: "fulfillment_status:unfulfilled status:open") {
    pageInfo { hasNextPage endCursor }
    nodes {
      name createdAt email cancelledAt displayFinancialStatus
      shippingAddress { name company address1 address2 city provinceCode zip country countryCodeV2 phone }
      shippingLine { title }
      lineItems(first: 10) { nodes { quantity title } }
    }
  }
}
"""
LOCATION = "{ locations(first: 1) { nodes { address { address1 address2 city provinceCode zip countryCode } } } }"

W, H = 4 * inch, 6 * inch
M = 0.3 * inch


def fonts():
    """Arial covers the accented names (Nürnberg); Helvetica is the fallback."""
    reg, bold = "C:/Windows/Fonts/arial.ttf", "C:/Windows/Fonts/arialbd.ttf"
    if os.path.exists(reg) and os.path.exists(bold):
        pdfmetrics.registerFont(TTFont("Lbl", reg))
        pdfmetrics.registerFont(TTFont("Lbl-Bold", bold))
        return "Lbl", "Lbl-Bold"
    return "Helvetica", "Helvetica-Bold"


def open_orders(sh):
    out, cursor = [], None
    while True:
        d = sh.gql(QUERY, {"cursor": cursor})["orders"]
        out += [o for o in d["nodes"]
                if not o["cancelledAt"] and o["displayFinancialStatus"] == "PAID" and o["shippingAddress"]]
        if not d["pageInfo"]["hasNextPage"]:
            return out
        cursor = d["pageInfo"]["endCursor"]


def to_lines(a):
    lines = [a["name"]]
    if a.get("company"):
        lines.append(a["company"])
    lines.append(a["address1"])
    if a.get("address2"):
        lines.append(a["address2"])
    if a["countryCodeV2"] == "US":
        lines.append(f'{a["city"]}, {a["provinceCode"]} {a["zip"]}')
    else:
        lines.append(" ".join(x for x in (a["zip"], a["city"], a.get("provinceCode")) if x))
        lines.append(a["country"].upper())
    return [str(x).strip() for x in lines if x]


def fit(c, text, font, size, width, floor=9):
    while size > floor and c.stringWidth(text, font, size) > width:
        size -= 0.5
    return size


def draw(c, order, sender, reg, bold, wrote_in):
    a = order["shippingAddress"]
    # from
    c.setFont(reg, 8)
    y = H - M - 8
    for line in sender:
        c.drawString(M, y, line)
        y -= 10
    # postage box: empty on purpose
    box = 0.95 * inch
    c.setLineWidth(0.6)
    c.rect(W - M - box, H - M - box, box, box)
    c.setFont(reg, 6.5)
    c.drawCentredString(W - M - box / 2, H - M - box / 2 - 2, "postage")
    # order number
    c.setFont(bold, 13)
    c.drawString(M, H - M - box - 22, f'order {order["name"]}')
    c.setLineWidth(0.8)
    c.line(M, H - M - box - 32, W - M, H - M - box - 32)
    # to
    c.setFont(reg, 8)
    y = H - M - box - 62
    c.drawString(M, y, "SHIP TO")
    y -= 26
    width = W - 2 * M
    for i, line in enumerate(to_lines(a)):
        font = bold if i == 0 else reg
        size = fit(c, line, font, 17 if i == 0 else 15, width)
        c.setFont(font, size)
        c.drawString(M, y, line)
        y -= 24
    if a.get("phone") and a["countryCodeV2"] != "US":
        c.setFont(reg, 9)
        c.drawString(M, y, f'tel {a["phone"]}')
    # foot
    c.line(M, M + 34, W - M, M + 34)
    c.setFont(reg, 8)
    qty = sum(l["quantity"] for l in order["lineItems"]["nodes"])
    c.drawString(M, M + 20, f'{qty} x From Paris, With Love. (CD)')
    ship = (order.get("shippingLine") or {}).get("title") or ""
    c.drawString(M, M + 8, f'{ship}   ordered {order["createdAt"][:10]}')
    if a["countryCodeV2"] != "US":
        c.setFont(bold, 8)
        c.drawRightString(W - M, M + 20, "INTERNATIONAL: customs form")
    if wrote_in:
        c.setFont(bold, 8)
        c.drawRightString(W - M, M + 8, "wrote in")
    c.showPage()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--orders", default="")
    ap.add_argument("--more", type=int, default=10)
    ap.add_argument("--all", action="store_true")
    ap.add_argument("--out", required=True)
    args = ap.parse_args()

    sh = Shopify()
    orders = open_orders(sh)
    by_name = {o["name"].lstrip("#"): o for o in orders}
    first = [n.strip().lstrip("#") for n in args.orders.split(",") if n.strip()]
    missing = [n for n in first if n not in by_name]
    if missing:
        sys.exit(f"not open/paid/unfulfilled, or unknown: {', '.join(missing)}")
    picked = [by_name[n] for n in first]
    rest = [o for o in orders if o["name"].lstrip("#") not in first]
    picked += rest if args.all else rest[: args.more]

    loc = sh.gql(LOCATION)["locations"]["nodes"][0]["address"]
    sender = ["sie", loc["address1"]] + ([loc["address2"]] if loc.get("address2") else []) + [
        f'{loc["city"]}, {loc["provinceCode"]} {loc["zip"]}']

    reg, bold = fonts()
    os.makedirs(os.path.dirname(os.path.abspath(args.out)), exist_ok=True)
    c = canvas.Canvas(args.out, pagesize=(W, H))
    c.setTitle("sie address labels")
    for o in picked:
        draw(c, o, sender, reg, bold, o["name"].lstrip("#") in first)
    c.save()
    print(f"{len(picked)} labels ({len(first)} wrote in, {len(picked) - len(first)} more) of {len(orders)} open orders")
    print("orders:", " ".join(o["name"] for o in picked))
    print("international:", " ".join(o["name"] for o in picked if o["shippingAddress"]["countryCodeV2"] != "US") or "none")
    print(args.out)


if __name__ == "__main__":
    main()
