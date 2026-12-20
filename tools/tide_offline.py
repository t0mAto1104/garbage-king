"""Create a single offline HTML file from the static frontend and its MIT dependency."""
from pathlib import Path
import argparse
import re

ROOT = Path(__file__).resolve().parents[1] / "tide"

def build(output: Path):
    source = (ROOT / "index.html").read_text(encoding="utf-8")
    source = source.replace('<link rel="stylesheet" href="style.css" />',
                            '<style>' + (ROOT / 'style.css').read_text(encoding='utf-8') + '</style>')
    def inline(match):
        code = (ROOT / match[1]).read_text(encoding="utf-8")
        return '<script>' + code.replace('</script', r'<\/script') + '</script>'
    source = re.sub(r'<script src="([^"]+)"></script>', inline, source)
    license_text = (ROOT / "vendor/LICENSE").read_text(encoding="utf-8")
    source = source.replace('<head>', '<head>\n<!--\n' + license_text + '-->')
    if '<script src=' in source or 'rel="stylesheet"' in source:
        raise ValueError("Unresolved external game asset")
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(source, encoding="utf-8")
    print(output.resolve())

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    build(parser.parse_args().output)
