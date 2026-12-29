"""Verificação da página pública, sem acesso a credenciais da Vercel."""
import os
from html.parser import HTMLParser
from urllib.parse import urlsplit
from urllib.request import urlopen


class Home(HTMLParser):
    def __init__(self):
        super().__init__()
        self.found = set()
        self.current = None

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag in ("title", "h1"):
            self.current = tag
        if tag == "html" and (attrs.get("lang") or "").strip():
            self.found.add("lang")
        if tag == "meta" and (attrs.get("content") or "").strip():
            self.found.add("meta:" + (attrs.get("name") or "").lower())

    def handle_data(self, data):
        if self.current and data.strip():
            self.found.add(self.current)

    def handle_endtag(self, tag):
        if tag == self.current:
            self.current = None


def check(url):
    parts = urlsplit(url)
    if parts.scheme != "https" or parts.username or parts.password or parts.query or parts.fragment:
        raise ValueError("Use a URL pública HTTPS da página inicial.")
    with urlopen(url, timeout=20) as response:
        if response.status != 200 or urlsplit(response.url).scheme != "https":
            raise ValueError("Esperada resposta HTTPS 200.")
        if response.headers.get_content_type() != "text/html":
            raise ValueError("A página não retornou HTML.")
        page = Home()
        page.feed(response.read(4_000_000).decode("utf-8"))
        page.close()
    missing = {"title", "h1", "lang", "meta:description", "meta:viewport"} - page.found
    if missing:
        raise ValueError("Itens ausentes no HTML: " + ", ".join(sorted(missing)))
    print("Página disponível. Título, H1, idioma, descrição e viewport presentes.")


if __name__ == "__main__":
    url = os.environ.get("QA_SITE_URL")
    if url:
        check(url)
    else:
        print("::notice::QA_SITE_URL ausente. Página pública ainda não verificada.")
