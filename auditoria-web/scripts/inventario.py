#!/usr/bin/env python3
"""Inventario local de proyectos web. Solo lee archivos, sin ejecutar el proyecto."""
import argparse
import json
import os
from pathlib import Path
import re
from collections import defaultdict

SKIP = {".git", ".svn", ".hg", ".next", ".astro", ".turbo", ".cache", ".yarn",
        ".pnpm-store", ".vercel", ".output", ".idea", ".vscode", ".venv", ".codex",
        ".agents", ".claude", "node_modules", "vendor", "coverage", "dist", "build",
        "out", "__pycache__", "wp-admin", "wp-includes"}
SKIP_PATH = ("/wp-content/uploads", "/wp-content/cache", "/storage/framework",
             "/storage/logs", "/bootstrap/cache", "/public/build")
LOCKS = {"package-lock.json", "npm-shrinkwrap.json", "pnpm-lock.yaml", "yarn.lock",
         "bun.lockb", "bun.lock", "composer.lock"}
JS = {".js", ".mjs", ".cjs", ".ts", ".tsx", ".jsx", ".mts", ".cts"}
CODE = JS | {".astro", ".mdx", ".php", ".phtml", ".inc", ".css", ".scss", ".html"}
CONFIG = {".json", ".yaml", ".yml", ".xml", ".neon", ".sh", ".toml"}
REPORT_KEYS = {"auditReportVersion", "advisories", "vulnerabilities", "abandoned"}
NAME = re.compile(r"(?:@?[a-zA-Z0-9._~-]+/)?[a-zA-Z0-9._~-]+")
SPEC = re.compile(r"""['"`]((?:@[\w.-]+/)?[\w.~-]+)(?=[/'"`])""")
CONVENTIONS = {"astro", "next", "react", "react-dom", "typescript", "vite",
               "eslint", "prettier", "postcss", "tailwindcss", "autoprefixer",
               "laravel/framework", "phpunit/phpunit", "phpstan/phpstan"}
MAX_SIZE = 1024 * 1024


def discover(root, omitted):
    def on_error(exc):
        omitted["lectura"] += 1

    for parent, dirs, names in os.walk(root, onerror=on_error):
        parent = Path(parent)
        dirs[:] = sorted(d for d in dirs if d not in SKIP and not (parent/d).is_symlink()
                         and not (parent/d).as_posix().endswith(SKIP_PATH))
        for name in sorted(names):
            path = parent/name
            if name.startswith(".env") or name in {"wp-config.php", "auth.json"}:
                continue
            if path.is_symlink() or not path.is_file():
                omitted["enlace_o_especial"] += 1
                continue
            if (name in LOCKS or name in {"artisan", "Makefile"} or path.suffix in CODE | CONFIG):
                if not name.endswith((".min.js", ".min.css", ".d.ts.map")):
                    yield path


def read(path, omitted, cap=MAX_SIZE):
    try:
        with path.open("rb") as f:
            data = f.read(cap + 1)
        if len(data) > cap:
            omitted["tamano"] += 1
            return ""
        return data.decode("utf-8-sig")
    except (OSError, UnicodeError):
        omitted["lectura"] += 1
        return ""


def mapping(value):
    return value if isinstance(value, dict) else {}


def manifest(path, omitted):
    try:
        obj = json.loads(read(path, omitted, 32 * MAX_SIZE))
        if isinstance(obj, dict):
            return obj
    except (ValueError, RecursionError):
        pass
    omitted["json_invalido"] += 1
    return {}


def duplicates(sources, width, limit):
    """Agrupa ventanas por hash y extiende coincidencias sin imprimir el código."""
    seen, result = {}, []
    for name, lines in sources.items():
        start = 0
        while start <= len(lines) - width:
            window = tuple(x[1] for x in lines[start:start + width])
            if sum(map(len, window)) < 90:
                start += 1
                continue
            key = hash(window)
            other, offset = seen.setdefault(key, (name, start))
            prev = sources[other]
            if (other == name and start - offset < width) or any(
                    prev[offset+i][1] != val for i, val in enumerate(window)):
                start += 1
                continue
            n = width
            while (start+n < len(lines) and offset+n < len(prev)
                   and (name != other or offset+n < start)
                   and lines[start+n][1] == prev[offset+n][1]):
                n += 1
            result.append({"lineas": n,
                           "a": [other, prev[offset][0], prev[offset+n-1][0]],
                           "b": [name, lines[start][0], lines[start+n-1][0]]})
            start += n
    result.sort(key=lambda match: -match["lineas"])
    return result[:limit], len(result)


def versions(lock, php):
    if php:
        return {pkg["name"]: pkg for kind in ("packages", "packages-dev")
                for pkg in (lock.get(kind) if isinstance(lock.get(kind), list) else [])
                if isinstance(pkg, dict) and isinstance(pkg.get("name"), str)}
    return {k.removeprefix("node_modules/"): mapping(v) for k, v in mapping(lock.get("packages")).items()
            if k.startswith("node_modules/") and "/node_modules/" not in k}


def check_packages(obj, locked, php, literals, namespaces, commands):
    candidates, unresolved = [], []
    for section in (("require", "require-dev") if php else ("dependencies", "devDependencies")):
        for name in sorted(mapping(obj.get(section))):
            if not NAME.fullmatch(name) or name in CONVENTIONS:
                continue
            pkg = locked.get(name, {})
            if php:
                if "/" not in name:
                    continue
                autoload = mapping(pkg.get("autoload"))
                prefixes = [ns.strip("\\") for k in ("psr-4", "psr-0")
                            for ns in mapping(autoload.get(k)) if ns.strip("\\")]
                if any(p in namespaces for p in prefixes):
                    continue
                if (not prefixes or pkg.get("bin") or pkg.get("extra")
                        or autoload.get("files") or autoload.get("classmap")
                        or pkg.get("type", "library") != "library"):
                    unresolved.append(name)
                    continue
            else:
                if (name.startswith("@types/") or name in literals
                        or name in mapping(obj.get("peerDependencies"))
                        or name in mapping(obj.get("optionalDependencies"))):
                    continue
                bins = {name.split("/")[-1], name, *mapping(pkg.get("bin"))}
                if bins & commands:
                    continue
            item = {"paquete": name, "seccion": section}
            v = pkg.get("version")
            if isinstance(v, str) and re.fullmatch(r"v?\d[\w.+-]{0,70}", v):
                item["version_lock"] = v
            candidates.append(item)
    return candidates, unresolved


def scan(root, width, limit):
    omitted = defaultdict(int)
    paths = list(discover(root, omitted))
    rel = lambda p: p.relative_to(root).as_posix()
    manifests = [p for p in paths if p.name in ("package.json", "composer.json")]
    locks = {p for p in paths if p.name in LOCKS}
    frameworks, indicators = set(), set()
    sources, literals, commands, namespaces = {}, set(), set(), set()
    size, line_count, count = 0, 0, 0
    for path in paths:
        if path in locks or path.name in ("package.json", "composer.json"):
            continue
        name = rel(path)
        if path.name == "artisan":
            frameworks.add("Laravel")
        if path.name.startswith(("astro.config.", "next.config.")):
            frameworks.add("Astro" if path.name.startswith("astro.") else "Next.js")
        if path.suffix == ".astro":
            frameworks.add("Astro")
        if path.suffix in (".php", ".inc", ".phtml"):
            frameworks.add("PHP")
        if "wp-content" in path.parts or path.name == "wp-settings.php":
            frameworks.add("WordPress")
        if size > 64 * MAX_SIZE:
            omitted["presupuesto"] += 1
            continue
        data = read(path, omitted)
        if not data:
            continue
        count += 1
        size += len(data)
        if path.suffix == ".json":
            try:
                if REPORT_KEYS.intersection(mapping(json.loads(data))):
                    continue  # Un informe que enumera paquetes no demuestra su uso.
            except (ValueError, RecursionError):
                pass  # Configuración con comentarios.
        if ((path.suffix == ".php" and re.search(r"(?im)^[ \t/*#]*Plugin Name\s*:", data[:8192]))
                or (path.name == "style.css" and re.search(r"(?im)^[ \t/*#]*Theme Name\s*:", data[:8192]))):
            frameworks.add("WordPress")
            indicators.add(name)
        literals.update(SPEC.findall(data))
        if path.suffix in CONFIG or path.name == "Makefile":
            commands.update(re.findall(r"[@/\w.-]+", data))
        if path.suffix in {".php", ".inc", ".phtml"} | CONFIG:
            for ns in re.findall(r"\b\w+(?:\\\w+)+", data.replace("\\\\", "\\")):
                parts = ns.split("\\")
                namespaces.update("\\".join(parts[:i]) for i in range(1, min(20,len(parts))+1))
        if path.suffix not in CODE:
            continue
        if line_count > 300000:
            omitted["limite_duplicados"] += 1
            continue
        lines = [(n, value.strip()) for n, value in enumerate(data.splitlines(), 1) if value.strip()]
        if len(lines) >= width:
            sources[name] = lines
            line_count += len(lines)
    projects = []
    for p in manifests:
        obj = manifest(p, omitted)
        php = p.name == "composer.json"
        if php:
            frameworks.add("PHP")
        for k in ("require", "require-dev", "dependencies", "devDependencies", "peerDependencies"):
            for package, label in (("next","Next.js"), ("astro","Astro"), ("react","React"),
                                   ("laravel/framework","Laravel"), ("@wordpress/scripts","WordPress")):
                if package in mapping(obj.get(k)):
                    frameworks.add(label)
        keys = ("composer.lock",) if php else ("npm-shrinkwrap.json", "package-lock.json")
        lock = next((p.parent/k for k in keys if p.parent/k in locks), None)
        locked = versions(manifest(lock, omitted), php) if lock else {}
        scripts = json.dumps(mapping(obj.get("scripts")))
        tokens = set(re.findall(r"[@/\w.-]+", scripts))
        candidates, unresolved = check_packages(obj, locked, php, literals, namespaces, commands | tokens)
        projects.append({"manifiesto": rel(p), "sin_referencia_literal": candidates,
                         "requieren_revision_manual": unresolved})
    blocks, total = duplicates(sources, width, limit)
    return {"tecnologias": sorted(frameworks), "cabeceras_wp": sorted(indicators),
            "locks": sorted(map(rel, locks)), "proyectos": projects,
            "archivos_leidos_sin_manifiestos": count, "omisiones_adicionales": dict(omitted),
            "bloques_repetidos": blocks, "total_coincidencias": total,
            "alcance": "Indicios locales. Uso agregado en toda la raíz. Sin consulta de avisos de seguridad."}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("root", type=Path)
    parser.add_argument("--min-lines", default=6, type=int, help="Líneas no vacías por bloque")
    parser.add_argument("--limit", default=20, type=int, help="Máximo de pares de bloques")
    args = parser.parse_args()
    if not args.root.is_dir() or not 3 <= args.min_lines <= 100 or args.limit < 1:
        parser.error("Comprueba el directorio, --min-lines (3 a 100) y --limit (positivo).")
    print(json.dumps(scan(args.root.resolve(), args.min_lines, args.limit), ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
