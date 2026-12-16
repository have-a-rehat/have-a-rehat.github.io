#!/usr/bin/env python3
"""Generate both static language editions of the CNY Market guide."""
import json
from html import escape
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
GUIDE = ROOT / "cny-market"
GUIDE_URL = "https://have-a-rehat.github.io/cny-market/"
DATA = json.loads((GUIDE / "content.json").read_text(encoding="utf-8"))


def build(lang):
    en = lang == "en"
    prefix = "../../" if en else "../"
    local = "../" if en else ""
    locale = "en" if en else "zh-Hant"
    navigation = (ROOT / "_includes" / f"site-navigation-{lang}.html").read_text(encoding="utf-8")
    navigation = navigation.strip().replace("{{root}}", prefix)

    footer = (ROOT / "_includes" / "site-footer.html").read_text(encoding="utf-8").strip()

    def t(english, chinese):
        return english if en else chinese

    def value(field, fallback=""):
        return escape(field[lang] if field else fallback)

    pending = t("To be announced", "待公布")
    market = DATA["market"]
    dates = value(market["dates"], pending)
    venue = value(market["venue"], pending)

    def link(href, label, css=""):
        attribute = f' class="{css}"' if css else ""
        return f'<a{attribute} href="{escape(href, quote=True)}">{escape(label)}</a>'

    def site(path, label, css=""):
        return link(prefix + path, label, css)

    def icon(symbol):
        return f'<span class="ui-icon ui-icon-{symbol}" aria-hidden="true"></span>' if symbol else ""

    def external(href, label, css="", symbol="", accessible=""):
        attribute = f' class="{css}"' if css else ""
        aria = f' aria-label="{escape(accessible, quote=True)}"' if accessible else ""
        text = f'<span class="icon-label">{escape(label)}</span>' if css == "icon-only-link" else escape(label)
        return (f'<a{attribute}{aria} href="{escape(href, quote=True)}" target="_blank"'
                f' rel="noopener noreferrer">{icon(symbol)}{text}</a>')

    def note(message):
        return f'<p class="pending-info">{escape(message)}</p>'

    def directory(rows):
        entries = (
            f'<a href="{escape(href, quote=True)}"><span>{escape(name)}</span>'
            f'<small>{escape(description)}</small></a>'
            for href, name, description in rows
        )
        return f'<div class="directory">{"".join(entries)}</div>'

    def figure(asset):
        if not asset:
            return ""
        caption = value(asset.get("caption"))
        if asset.get("concept"):
            label = t("Concept visualisation", "概念示意圖")
            caption = f"{label} · {caption}" if caption else label
        caption_html = f'<figcaption>{caption}</figcaption>' if caption else ""
        return (
            f'<figure class="guide-art"><img src="{escape(prefix + asset["path"], quote=True)}" '
            f'width="{asset["width"]}" height="{asset["height"]}" alt="{value(asset["alt"])}" '
            f'loading="lazy" decoding="async">{caption_html}</figure>'
        )

    fact_icons = {
        t("Market weekends", "市集日期"): "date",
        t("Planned venue", "規劃地點"): "location",
        t("Market hours", "市集營業時間"): "time",
    }

    def facts(rows):
        items = []
        for label, field in rows:
            symbol = fact_icons.get(label)
            term = (
                f'<dt class="fact-icon-label">{icon(symbol)}<span class="icon-label">{label}</span></dt>'
                if symbol else f"<dt>{label}</dt>"
            )
            status = ""
            if label == t("Planned venue", "規劃地點"):
                status = f'<span class="fact-status">{t("Planned", "暫定")}</span> '
            items.append(f"<div>{term}<dd>{status}{value(field, pending)}</dd></div>")
        return '<dl class="detail-facts">' + "".join(items) + "</dl>"

    def listing(key, message):
        if not DATA[key]:
            return note(message)
        cards = []
        for item in DATA[key]:
            title = value(item["name"])
            if item.get("url"):
                title = f'<a href="{escape(item["url"], quote=True)}">{title}</a>'
            cards.append(
                f'<li>{figure(item.get("image"))}<h3>{title}</h3>'
                f'<p>{value(item.get("description"))}</p></li>'
            )
        return f'<ul class="guide-list guide-list-grid">{"".join(cards)}</ul>'

    def faq(question, answer):
        return f"<details><summary>{question}</summary><p>{answer}</p></details>"

    programme = []
    for number, weekend in enumerate(DATA["weekends"], start=1):
        programme.append(
            f'<li id="weekend-{number}"><p class="guide-date">{value(weekend["dates"], pending)}</p>'
            f'<h3>{value(weekend["name"], pending)}</h3>'
            f'<p>{value(weekend["description"], pending)}</p></li>'
        )

    campaign = "2027-new-year-festival/en/" if en else "2027-new-year-festival/"
    destinations = [
        (prefix + campaign + "#seasonal-retail", t("Seasonal retail", "節慶選物"),
         t("Cookie Lane, CNY Exclusive New Year Wardrobe and GAIGAI Select Store.",
           "Cookie Lane、CNY Exclusive New Year Wardrobe 與 GAIGAI Select Store。")),
        (prefix + campaign + "#experiences", t("Festive experiences", "新春體驗"),
         t("Workshops, exhibitions, family portraits and the stamping trail.",
           "工作坊、展覽、家庭合照與集章探索。")),
    ]
    more_cards = []
    for path, theme, name, sub in [
        ("xmas-market/", "xmas", "Xmas Market", t("Christmas market", "聖誕市集")),
        ("new-years-eve-market/", "nye", "New Year’s Eve Market", t("New Year’s Eve market", "跨年市集")),
        ("sireh-market/", "sireh", "The Farmers’ Market", "A Little Closer to Nature"),
    ]:
        if en:
            path += "en/"
        more_cards.append(
            f'<a class="market-card {theme}" href="{prefix}{path}">'
            f'<div class="card-top"><span aria-hidden="true" class="mark mark-{theme}"></span></div>'
            f'<div><strong>{name}</strong><span class="card-foot">{sub}'
            '<span aria-hidden="true" class="ui-arrow-up-right"></span></span></div></a>'
        )
    instagram = DATA["instagram"]
    weekend_route = next(route for route in DATA["recruitment"] if route["id"] == "weekend-market")
    application = weekend_route["application"]
    apply_label = (
        t("Apply now", "立即申請") if application else
        t("Enquire", "洽詢")
    )
    market_application = external(
        application or instagram, apply_label, "recruit-action" if application else "enquiry-action",
        "form" if application else "message",
        "" if application else t("Enquire on Instagram", "在 Instagram 洽詢")
    )
    other_recruitment = " · ".join(
        site(campaign + "#recruit-" + route["id"], route["name"][lang])
        for route in DATA["recruitment"] if route is not weekend_route
    )

    sections = [
        ("event-introduction", t("About the Market", "關於新春市集"),
         f'<p class="intro">{t("Five weekends of lunar new year shopping at ViewPoint. Meet independent makers and local brands as the market moves from original crafts and gifting to festive dressing, flowers and food.", "一月在 ViewPoint 逛五個主題週末市集。從原創手作、年節送禮，到新衣、花藝與年節美食，每週都能認識不同的獨立創作者和在地品牌。")}</p>'),
        ("event-details", t("Market Details", "市集資訊"), facts([
            (t("Market weekends", "市集日期"), market["dates"]),
            (t("Planned venue", "規劃地點"), market["venue"]),
            (t("Market hours", "市集營業時間"), market["hours"]),
            (t("Admission", "入場資訊"), market["admission"]),
        ])),
        ("programme", t("Five Market Weekends", "五個主題週末"),
         f'<p>{t("Find your weekend by theme. Market dates are based on the festival proposal.", "依主題挑選想逛的週末。日期依節慶提案規劃。")}</p>'
         + f'<ol class="guide-list guide-programme">{"".join(programme)}</ol>'),
        ("event-highlights", t("Market Highlights", "市集亮點"),
         f'<p>{t("Start at the waterfront ViewPoint for a rotating selection of local brands and makers. The proposal also includes a photo spot and a stamp station at ViewPoint.", "從水岸的 ViewPoint 出發，每個週末會有不同的在地品牌與創作者。提案也規劃在 ViewPoint 設置拍照點和集章站。")}</p>'),
        ("vendor-line-up", t("Vendor Line-up", "參與品牌"),
         listing("vendors", t("Confirmed market vendors will be listed here.", "市集攤商品牌確認後將於此公布。"))),
        ("product-highlights", t("Market Finds", "市集好物"),
         f'<p>{t("See the weekend themes for the kinds of products we are curating.", "想找年禮、服飾或年節美食，可以先從週末主題挑選要逛的場次。")}</p>'
         + listing("products", t("Featured market products and prices will be announced here.", "市集精選商品及價格待公布。"))),
        ("exclusive-offers", t("Market Offers", "市集限定"),
         listing("offers", t("Confirmed market-only offers and pre-orders will be listed here.", "市集限定優惠與預購資訊確認後將於此公布。"))),
        ("market-map", t("Market Map", "市集地圖"),
         f'<p>{t("The market is planned for ViewPoint at Sunway Puteri Hills.", "市集規劃在 Sunway Puteri Hills 的 ViewPoint。")}</p>'
         + (figure(DATA["assets"]["map"]) or note(t("The official market layout and stall locations will be announced.", "正式攤位配置圖及位置待公布。")))
         + f'<p>{site(campaign + "#market-map", t("See the festival discovery trail", "查看整體節慶探索路線"), "cta")}</p>'),
        ("plan-your-visit", t("Plan Your Visit", "到訪指南"),
         facts([(t("Getting to ViewPoint", "前往 ViewPoint"), market["directions"]),
                (t("Parking", "停車"), market["parking"]),
                (t("Accessibility and facilities", "無障礙與設施"), market["accessibility"])])
         + f'<p>{site("plan-a-visit/", t("See the HAVE A REHAT visit guide", "查看 HAVE A REHAT 到訪總覽"), "cta")}</p>'),
        ("faq", t("Market FAQ", "市集常見問題"), '<div class="project-faq">'
         + faq(t("Is the market open throughout the festival?", "節慶期間每天都有市集嗎？"),
               t("The market is planned for five weekends in January. See ", "市集規劃在一月的五個週末。請看")
               + link("#programme", t("Five Market Weekends", "五個主題週末")) + t(" for dates.", "的場次日期。"))
         + faq(t("Where can I check opening hours and admission?", "在哪裡查市集營業時間和入場資訊？"),
               t("Check ", "請見") + link("#event-details", t("Market Details", "市集資訊")) + t(" for updates.", "，確認後會在這裡更新。"))
         + faq(t("How can I apply for a stall?", "如何申請市集攤位？"),
               t("See ", "請從") + link("#recruitment", t("Weekend Market Recruitment", "週末市集招募"))
               + t(" for enquiry details.", "查看洽詢方式。")) + "</div>"),
        ("experiences", t("Also at the Festival", "節慶其他亮點"),
         directory(destinations)),
        ("upcoming-events", t("More from Have A Rehat", "探索更多 HAVE A REHAT"),
         f'<div class="market-grid">{"".join(more_cards)}</div>'),
    ]

    section_html = "\n".join(
        f'<section class="section project-section" id="{key}"><h2>{title}</h2>\n  <div>{body}</div>\n</section>'
        for key, title, body in sections
    )
    jump_links = " ".join(link("#" + key, title) for key, title, _ in sections)
    switch = (
        '<a href="./" aria-current="page" lang="en">EN</a>'
        '<a href="../" data-other-language hreflang="zh-Hant" lang="zh-Hant">中文</a>'
        if en else
        '<a href="en/" data-other-language hreflang="en" lang="en">EN</a>'
        '<a href="./" aria-current="page" lang="zh-Hant">中文</a>'
    )
    return f'''<!doctype html>
<!-- Generated by scripts/build-cny-guide.py. Edit that file or cny-market/content.json. -->
<html lang="{locale}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{t("Chinese New Year Market in Iskandar Puteri | Have A Rehat", "Sunway Puteri Hills 新春市集｜Have A Rehat")}</title>
  <meta name="description" content="{t("Explore the planned Chinese New Year weekend markets at Sunway Puteri Hills, with local makers, festive gifts, fashion and food.", "探索 Sunway Puteri Hills 規劃中的新春週末市集，看看本地創作、年禮、新衣與年節美食。")}">
  <link rel="canonical" href="{GUIDE_URL}{'en/' if en else ''}">
  <link rel="alternate" hreflang="en" href="{GUIDE_URL}en/" />
  <link rel="alternate" hreflang="zh-Hant" href="{GUIDE_URL}" />
  <link rel="icon" href="{prefix}favicon.ico" sizes="any">
  <link rel="stylesheet" href="{prefix}style.css">
  <link rel="stylesheet" href="{local}guide.css">
</head>
<body class="cny-guide detail-page">
<a class="skip" href="#content">{t("Skip to content", "跳到主要內容")}</a>
{navigation}
<main id="content" class="frame">
<div class="guide-toolbar">
  <nav class="guide-language" aria-label="{t("Language", "語言")}">{switch}</nav>
</div>
<section class="event-hero cny" id="hero-banner">
  <div>
    <p class="eyebrow">{t("New Year, New Yang", "過年，就該這羊！")}</p>
    <h1>{t("CNY Market", "新春市集")}</h1>
    <p class="hero-dates">{icon("date")}{dates} · {icon("location")}{venue}</p>
    <div class="event-actions">
      {link("#programme", t("See the five weekends", "查看五個週末"), "campaign-link")}
      {link("#plan-your-visit", t("Plan a visit", "規劃到訪"), "event-recruit-link")}
      {link("#recruitment", t("Become a market vendor", "申請市集攤位"), "event-recruit-link")}
      {site(campaign, t("Festival overview", "新春企劃總覽"), "event-recruit-link")}
    </div>
  </div>
  <span class="mark mark-cny" aria-hidden="true"></span>
</section>
<nav class="guide-jump" aria-label="{t("In this guide", "本頁導覽")}">
  {jump_links} {link("#recruitment", t("Vendor Recruitment", "市集招募"))}
</nav>
{section_html}
<section class="section project-recruitment" id="recruitment" aria-labelledby="project-recruit-title">
  <header class="section-head"><h2 id="project-recruit-title">{t("Weekend Market Recruitment", "週末市集招募")}</h2>
  <span class="recruit-badge">{t("Recruiting", "招募中")}</span></header>
  <p>{value(weekend_route["description"])}</p>
  <div class="recruit-contact">
    {market_application}
    {site("recruitment/", t("All HAVE A REHAT recruitment", "查看 HAVE A REHAT 所有招募"), "cta")}
  </div>
  <p class="guide-routes">{t("Other festival recruitment", "節慶其他招募")} · {other_recruitment}</p>
</section>
</main>
{footer}
<script src="{prefix}navigation.js"></script>
<script src="{local}guide.js"></script>
</body>
</html>
'''


if __name__ == "__main__":
    for language, path in [("zh", GUIDE / "index.html"), ("en", GUIDE / "en" / "index.html")]:
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(build(language), encoding="utf-8")
