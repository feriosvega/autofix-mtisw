import json, glob, os, sys
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.chart import LineChart, BarChart, Reference
from openpyxl.formatting.rule import CellIsRule
from openpyxl.workbook.properties import CalcProperties

RES, OUT = sys.argv[1], sys.argv[2]
AFTER = sys.argv[3] if len(sys.argv) > 3 else None
rows = [json.load(open(f)) for f in glob.glob(os.path.join(RES, "*.json"))]
load = sorted([r for r in rows if r["test"] == "load"], key=lambda r: r["vus"])
steps = sorted([r for r in rows if r["test"] == "stress" and isinstance(r["vus"], int)], key=lambda r: r["vus"])
ramp = [r for r in rows if r["test"] == "stress" and not isinstance(r["vus"], int)]
vol = sorted([r for r in rows if r["test"] == "volume"], key=lambda r: (r["volume"], r["vus"]))

F = "Arial"; NAVY = "0F1E3D"
thin = Side(style="thin", color="A9B4C8"); B = Border(left=thin, right=thin, top=thin, bottom=thin)
n = lambda **k: Font(name=F, **k)
OK = PatternFill("solid", fgColor="C8F0D8"); BAD = PatternFill("solid", fgColor="F8D0D0")

COLS = [("Usuarios (VUs)", "vus", "0"), ("Peticiones", "requests", "#,##0"), ("Peticiones/s", "rps", "0.0"),
        ("Promedio (ms)", "avg_ms", "#,##0.0"), ("Mediana (ms)", "med_ms", "#,##0.0"), ("p90 (ms)", "p90_ms", "#,##0.0"),
        ("p95 (ms)", "p95_ms", "#,##0.0"), ("p99 (ms)", "p99_ms", "#,##0.0"), ("Máximo (ms)", "max_ms", "#,##0.0"),
        ("Tasa de error", "error_rate", "0.00%"), ("Checks OK", "checks_rate", "0.00%")]

def title(ws, text, sub):
    ws["A1"] = text; ws["A1"].font = n(bold=True, size=14, color=NAVY)
    ws["A2"] = sub; ws["A2"].font = n(size=10, color="5B6B88")

def table(ws, r0, data, cols, p95_limit, err_limit, extra_first=None):
    hdr = ([extra_first[0]] if extra_first else []) + [c[0] for c in cols] + ["¿Cumple umbrales?"]
    for i, h in enumerate(hdr, 1):
        c = ws.cell(r0, i, h); c.font = n(bold=True, color="FFFFFF"); c.fill = PatternFill("solid", fgColor=NAVY)
        c.border = B; c.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
    ws.row_dimensions[r0].height = 30
    off = 1 if extra_first else 0
    p95col = ws.cell(r0, off + 7).column_letter; errcol = ws.cell(r0, off + 10).column_letter
    for j, d in enumerate(data):
        r = r0 + 1 + j
        if extra_first:
            c = ws.cell(r, 1, d[extra_first[1]]); c.number_format = "#,##0"; c.border = B; c.font = n(bold=True)
        for i, (_, key, fmt) in enumerate(cols, 1 + off):
            c = ws.cell(r, i, d[key]); c.number_format = fmt; c.border = B; c.font = n(bold=(key == "vus"))
        c = ws.cell(r, len(hdr), f'=IF(AND({p95col}{r}<{p95_limit},{errcol}{r}<{err_limit}),"Sí","No")')
        c.border = B; c.alignment = Alignment(horizontal="center"); c.font = n(bold=True)
    last = r0 + len(data)
    rng = f"{ws.cell(r0+1, len(hdr)).coordinate}:{ws.cell(last, len(hdr)).coordinate}"
    ws.conditional_formatting.add(rng, CellIsRule(operator="equal", formula=['"Sí"'], fill=OK))
    ws.conditional_formatting.add(rng, CellIsRule(operator="equal", formula=['"No"'], fill=BAD))
    for i in range(1, len(hdr) + 1):
        ws.column_dimensions[ws.cell(1, i).column_letter].width = 14
    return last

def chart(ws, r0, last, xcol, ycols, title_, ytitle, anchor, bar=False):
    ch = BarChart() if bar else LineChart()
    ch.title = title_; ch.y_axis.title = ytitle; ch.x_axis.title = ws.cell(r0, xcol).value
    for yc in ycols:
        ch.add_data(Reference(ws, min_col=yc, min_row=r0, max_row=last), titles_from_data=True)
    ch.set_categories(Reference(ws, min_col=xcol, min_row=r0 + 1, max_row=last))
    if not bar:
        for se in ch.series: se.smooth = False
    ch.height = 8; ch.width = 18; ch.roundedCorners = False
    ch.legend.overlay = False; ch.title.overlay = False
    ch.x_axis.delete = False; ch.y_axis.delete = False
    ws.add_chart(ch, anchor)

def notes(ws, r, lines):
    for i, t in enumerate(lines):
        c = ws.cell(r + i, 1, t); c.font = n(size=10, bold=(i == 0), color=NAVY if i == 0 else "000000")
        c.alignment = Alignment(wrap_text=True, vertical="top"); ws.merge_cells(start_row=r + i, start_column=1, end_row=r + i, end_column=12)
        ws.row_dimensions[r + i].height = 48 if i else 18

wb = Workbook()
# ---------- Resumen
ws = wb.active; ws.title = "Resumen"
title(ws, "AutoFix · Pruebas de rendimiento con K6 · HU5 (reporte R2)", "Endpoint probado: GET /api/v1/reports/r2?from=2005-01-01&to=2005-12-31 (directo al backend, rol ADMIN con token de Keycloak)")
env = [
 ("Herramienta", "k6 (imagen oficial grafana/k6), scripts en performance-tests/k6"),
 ("Entorno", "Equipo local: 12 hilos de CPU, 23 GB RAM. Docker Compose: 3 réplicas del backend (448 MB, heap 256 MB c/u) detrás de Nginx, PostgreSQL 16 (256 MB)"),
 ("Escenario de usuario", "Cada usuario virtual pide el reporte R2 y espera 1 s (sleep) antes de la siguiente petición"),
 ("Duración", "30 s por escenario (carga constante); la rampa de estrés dura 4,5 min"),
 ("Umbrales (load)", "p95 < 500 ms y tasa de error < 1 %"),
 ("Umbrales (stress / volume)", "p95 < 2.000 ms y tasa de error < 1 %"),
 ("Datos", "Load y stress: 1.000 reparaciones en el período consultado. Volume: 100, 500, 1.000, 5.000 y 10.000"),
]
for i, (k, v) in enumerate(env):
    a = ws.cell(4 + i, 1, k); a.font = n(bold=True); a.border = B
    b = ws.cell(4 + i, 2, v); b.font = n(); b.border = B; b.alignment = Alignment(wrap_text=True)
    ws.merge_cells(start_row=4 + i, start_column=2, end_row=4 + i, end_column=10); ws.row_dimensions[4 + i].height = 28
ws.column_dimensions["A"].width = 26

def ok(d, p95): return d["p95_ms"] < p95 and d["error_rate"] < 0.01
cap_load = max([d["vus"] for d in load if ok(d, 500)], default=None)
broken = next((d for d in steps if d["error_rate"] >= 0.01 or d["p95_ms"] >= 2000), None)
last_ok_step = max([d["vus"] for d in steps if ok(d, 2000)], default=None)
concl = ["Conclusiones (calculadas a partir de los resultados medidos)"]
if load:
    concl.append(f"Load: el endpoint cumple p95 < 500 ms y error < 1 % hasta {cap_load} usuarios concurrentes." if cap_load else "Load: ningún escenario cumplió los umbrales.")
if steps:
    concl.append(f"Stress: último nivel estable {last_ok_step} usuarios; punto de quiebre en {broken['vus']} usuarios (p95 {broken['p95_ms']:,.0f} ms, error {broken['error_rate']:.1%})." if broken else f"Stress: no se alcanzó el punto de quiebre hasta {steps[-1]['vus']} usuarios.")
if vol:
    by = {}
    for d in vol: by.setdefault(d["volume"], {})[d["vus"]] = d
    vmax = max(by); vmin = min(by)
    if 100 in by[vmin] and 100 in by[vmax]:
        concl.append(f"Volume: con 100 usuarios el p95 pasa de {by[vmin][100]['p95_ms']:,.0f} ms ({vmin:,} reparaciones) a {by[vmax][100]['p95_ms']:,.0f} ms ({vmax:,} reparaciones).")
for i, t in enumerate(concl):
    c = ws.cell(13 + i, 1, t); c.font = n(bold=(i == 0), color=NAVY if i == 0 else "000000"); c.alignment = Alignment(wrap_text=True)
    ws.merge_cells(start_row=13 + i, start_column=1, end_row=13 + i, end_column=10); ws.row_dimensions[13 + i].height = 30 if i else 18
APATH = sys.argv[4] if len(sys.argv) > 4 else ""
EXTRA = json.load(open(APATH)) if APATH and os.path.exists(APATH) else {}
r = 14 + len(concl)
for i, t in enumerate(EXTRA.get("resumen", [])):
    c = ws.cell(r + i, 1, t); c.font = n(); c.alignment = Alignment(wrap_text=True, vertical="top")
    ws.merge_cells(start_row=r + i, start_column=1, end_row=r + i, end_column=10); ws.row_dimensions[r + i].height = 44

# ---------- Load
ws = wb.create_sheet("Load testing")
title(ws, "Load testing · carga constante durante 30 s", "1.000 reparaciones en el período. Umbral: p95 < 500 ms y error < 1 %")
last = table(ws, 4, load, COLS, 500, 0.01)
chart(ws, 4, last, 1, [7, 4], "Tiempo de respuesta vs usuarios", "ms", f"A{last+3}")
chart(ws, 4, last, 1, [3], "Throughput (peticiones/s) vs usuarios", "peticiones/s", f"H{last+3}", bar=True)
notes(ws, last + 21, ["Análisis"] + EXTRA.get("load", []))

# ---------- Stress
ws = wb.create_sheet("Stress testing")
title(ws, "Stress testing · escalones de carga hasta el punto de quiebre", "Cada escalón: carga constante 30 s. Umbral: p95 < 2.000 ms y error < 1 %. Además: rampa continua 0 → 4.000 VUs (results/stress-ramp-report.html)")
last = table(ws, 4, steps, COLS, 2000, 0.01)
if ramp:
    rr = last + 2; ws.cell(rr, 1, "Rampa continua 0 → 4.000 VUs (una ejecución)").font = n(bold=True, color=NAVY)
    last2 = table(ws, rr + 1, [{**ramp[0], "vus": ramp[0]["vus_max"]}], COLS, 2000, 0.01)
else:
    last2 = last
chart(ws, 4, last, 1, [7, 4], "Tiempo de respuesta vs usuarios", "ms", f"A{last2+3}")
chart(ws, 4, last, 1, [10], "Tasa de error vs usuarios", "error", f"H{last2+3}")
notes(ws, last2 + 21, ["Análisis del punto de quiebre"] + EXTRA.get("stress", []))

# ---------- Volume
ws = wb.create_sheet("Volume testing")
title(ws, "Volume testing · distintos volúmenes de reparaciones en la BD", "Para cada volumen: 10, 50 y 100 usuarios simultáneos durante 30 s. Umbral: p95 < 2.000 ms y error < 1 %")
last = table(ws, 4, vol, COLS, 2000, 0.01, extra_first=("Reparaciones en BD", "volume"))
# matriz p95 (fórmulas sobre la tabla)
vols = sorted({d["volume"] for d in vol}); vus = sorted({d["vus"] for d in vol})
m0 = last + 3
ws.cell(m0 - 1, 1, "p95 (ms) por volumen y usuarios (calculado desde la tabla)").font = n(bold=True, color=NAVY)
ws.cell(m0, 1, "Reparaciones").font = n(bold=True)
for j, u in enumerate(vus):
    c = ws.cell(m0, 2 + j, f"{u} VUs"); c.font = n(bold=True); c.border = B
for i, v in enumerate(vols):
    ws.cell(m0 + 1 + i, 1, v).number_format = "#,##0"; ws.cell(m0 + 1 + i, 1).border = B
    for j, u in enumerate(vus):
        c = ws.cell(m0 + 1 + i, 2 + j, f"=SUMIFS($H$5:$H${last},$A$5:$A${last},$A{m0+1+i},$B$5:$B${last},{u})")
        c.number_format = "#,##0.0"; c.border = B
mlast = m0 + len(vols)
ch = LineChart(); ch.title = "p95 vs volumen de datos"; ch.y_axis.title = "p95 (ms)"; ch.x_axis.title = "Reparaciones en la BD"
for j in range(len(vus)):
    ch.add_data(Reference(ws, min_col=2 + j, min_row=m0, max_row=mlast), titles_from_data=True)
ch.set_categories(Reference(ws, min_col=1, min_row=m0 + 1, max_row=mlast))
for se in ch.series: se.smooth = False
ch.height = 8; ch.width = 18; ch.roundedCorners = False; ch.legend.overlay = False; ch.title.overlay = False
ch.x_axis.delete = False; ch.y_axis.delete = False
ws.add_chart(ch, f"F{m0-1}")
notes(ws, mlast + 12, ["Análisis"] + EXTRA.get("volume", []))


# ---------- Antes vs después
if AFTER:
    arows = [json.load(open(f)) for f in glob.glob(os.path.join(AFTER, "*.json"))]
    aload = {d["vus"]: d for d in arows if d["test"] == "load"}
    avol = {(d["volume"], d["vus"]): d for d in arows if d["test"] == "volume"}
    ws = wb.create_sheet("Antes vs después")
    title(ws, "Mejora del reporte R2: antes vs después", "Después: la BD agrupa y suma en una sola consulta (antes: 1 consulta por reparación, problema N+1) + índice por fecha de ingreso")
    def cmp_table(r0, first_hdr, keys, before, after, label):
        hdr = [first_hdr, "p95 antes (ms)", "p95 después (ms)", "Mejora p95", "Peticiones/s antes", "Peticiones/s después",
               "Error antes", "Error después", "¿Cumple después? (p95<500 y error<1 %)"]
        for i, h in enumerate(hdr, 1):
            c = ws.cell(r0, i, h); c.font = n(bold=True, color="FFFFFF"); c.fill = PatternFill("solid", fgColor=NAVY)
            c.border = B; c.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
        ws.row_dimensions[r0].height = 42
        r = r0
        for k in keys:
            if k not in before or k not in after: continue
            r += 1; b, a = before[k], after[k]
            vals = [label(k), b["p95_ms"], a["p95_ms"], f"=IF(B{r}=0,\"\",1-C{r}/B{r})", b["rps"], a["rps"], b["error_rate"], a["error_rate"],
                    f'=IF(AND(C{r}<500,H{r}<0.01),"Sí","No")']
            fmts = ["@", "#,##0.0", "#,##0.0", "0.0%", "0.0", "0.0", "0.00%", "0.00%", "@"]
            for i, (v, f) in enumerate(zip(vals, fmts), 1):
                c = ws.cell(r, i, v); c.number_format = f; c.border = B; c.font = n(bold=(i in (1, 4)))
                if i == 9: c.alignment = Alignment(horizontal="center")
        rng = f"I{r0+1}:I{r}"
        ws.conditional_formatting.add(rng, CellIsRule(operator="equal", formula=['"Sí"'], fill=OK))
        ws.conditional_formatting.add(rng, CellIsRule(operator="equal", formula=['"No"'], fill=BAD))
        return r
    ws.cell(4, 1, "Load testing (1.000 reparaciones en el período, 30 s por nivel)").font = n(bold=True, color=NAVY)
    bload = {d["vus"]: d for d in load}
    l1 = cmp_table(5, "Usuarios (VUs)", sorted(aload), bload, aload, lambda k: f"{k} VUs")
    chart(ws, 5, l1, 1, [2, 3], "p95 antes vs después (load)", "ms", f"K4")
    v0 = l1 + 3
    ws.cell(v0 - 1, 1, "Volume testing (distinto volumen de reparaciones en la BD)").font = n(bold=True, color=NAVY)
    bvol = {(d["volume"], d["vus"]): d for d in vol}
    l2 = cmp_table(v0, "Reparaciones · usuarios", sorted(avol), bvol, avol, lambda k: f"{k[0]:,} · {k[1]} VUs".replace(",", "."))
    for c in "ABCDEFGHI": ws.column_dimensions[c].width = 16
    ws.column_dimensions["A"].width = 24; ws.column_dimensions["I"].width = 22
    notes(ws, l2 + 3, ["Análisis de la mejora"] + EXTRA.get("mejora", []))

wb.calculation = CalcProperties(fullCalcOnLoad=True)
wb.save(OUT); print("ok", len(load), len(steps), len(ramp), len(vol))
