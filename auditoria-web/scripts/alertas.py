#!/usr/bin/env python3
"""Resume un informe local de npm audit v2 o Composer audit sin acceder a la red."""
import argparse
import json
from pathlib import Path
import re
import sys

PACKAGE = re.compile(r"(?:@?[\w.~-]+/)?[\w.~-]+")
ADVISORY = re.compile(r"\b(?:CVE-\d{4}-\d{4,}|GHSA-[\w-]+|PKSA-[\w-]+)\b", re.I)


def package(value):
    if not isinstance(value, str) or not PACKAGE.fullmatch(value):
        raise ValueError
    return value


def advisory(name, entry):
    keys = ("url", "cve", "advisoryId", "link", "githubId")
    ids = sorted(set(ADVISORY.findall(" ".join(str(entry.get(k, "")) for k in keys))))
    risk = entry.get("severity")
    if risk not in ("critical", "high", "moderate", "medium", "low", "info"):
        risk = None
    return {"paquete": package(name), "ids": ids, "gravedad": risk}


def extract(report):
    if not isinstance(report, dict) or report.get("error") or report.get("errors"):
        raise ValueError
    alerts, indirect, abandoned = [], [], []
    if report.get("auditReportVersion") == 2 and isinstance(report.get("vulnerabilities"), dict):
        manager = "npm"
        for name, item in report["vulnerabilities"].items():
            if not isinstance(item["via"], list) or not item["via"]:
                raise ValueError
            for via in item["via"]:
                if isinstance(via, str):
                    indirect.append({"paquete": package(name), "via": package(via)})
                elif isinstance(via, dict) and ("source" in via or "url" in via):
                    alerts.append(advisory(name, via))
                else:
                    raise ValueError
        if not alerts and not indirect and report.get("metadata", {}).get("vulnerabilities", {}).get("total") != 0:
            raise ValueError
    elif isinstance(report.get("advisories"), dict) or (
            report.get("advisories") == [] and "abandoned" in report):
        manager = "composer"
        for name, items in (report["advisories"] or {}).items():
            if not isinstance(items, (list, dict)) or not items:
                raise ValueError
            for item in (items.values() if isinstance(items, dict) else items):
                if not isinstance(item, dict) or not ("advisoryId" in item or "affectedVersions" in item):
                    raise ValueError
                alerts.append(advisory(name, item))
        abandoned = sorted(package(k) for k in report.get("abandoned", []))
    else:
        raise ValueError
    return {"gestor": manager, "avisos": alerts, "afectacion_indirecta": indirect,
            "abandonados": abandoned,
            "otros_campos_con_datos": sorted(k for k in ("ignored-advisories", "ignoredAdvisories",
                                            "malware", "unreachable-repositories", "policy") if report.get(k)),
            "alcance": "Resumen parcial del informe. Contrastar con el original, su fecha y el lock."}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("informe", help="Ruta al JSON o - para entrada estándar")
    args = parser.parse_args()
    try:
        if args.informe == "-":
            data = sys.stdin.buffer.read(32 * 1024 * 1024 + 1)
        else:
            path = Path(args.informe)
            if path.is_symlink() or not path.is_file():
                raise ValueError
            with path.open("rb") as f:
                data = f.read(32 * 1024 * 1024 + 1)
        if len(data) > 32 * 1024 * 1024:
            raise ValueError
        print(json.dumps(extract(json.loads(data)), indent=2, ensure_ascii=False))
    except (ValueError, OSError, KeyError, AttributeError, TypeError, RecursionError):
        parser.error("Informe incompleto, inválido o incompatible. Revisar la salida original. Cobertura pendiente.")


if __name__ == "__main__":
    main()
