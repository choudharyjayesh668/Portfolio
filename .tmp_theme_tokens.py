from pathlib import Path

files = list(Path('src').rglob('*.jsx')) + [Path('src/index.css'), Path('index.html')]
tokens = {
    '#fbfaf7': 'var(--theme-background)',
    '#f7f6f2': 'var(--theme-surface)',
    '#f0efeb': 'var(--theme-surface-hover)',
    '#ffffff': 'var(--theme-card)',
    '#f6f5f0': 'var(--theme-scroll-track)',
    '#c8c4bb': 'var(--theme-scroll-thumb)',
    '#171714': 'var(--theme-text)',
    '#615e57': 'var(--theme-muted)',
    '#8A642D': 'var(--theme-accent)',
    '#dedbd3': 'var(--theme-border)',
    '#171717': 'var(--theme-surface)',
    'rgba(23, 23, 20, 0.3)': 'var(--theme-cursor-ring)',
    'bg-white': 'bg-[var(--theme-card)]',
}

for path in files:
    content = path.read_text()
    for old, new in tokens.items():
        content = content.replace(old, new)
    content = content.replace('var(--theme-card)/', 'var(--theme-card)/')
    path.write_text(content)
