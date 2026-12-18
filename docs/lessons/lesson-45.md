# Lecke 45 – Saját domain: orszagvaros.feketebela.hu

## Railway
A custom domaint Claude vette fel a Railway API-n (a heti keret kímélése miatt): `orszagvaros.feketebela.hu`, célport **8080**. (Felületen: Settings → Networking → Custom Domain.)

## Rackhost DNS (`feketebela.hu` zóna, „Új rekord”)
| Típus | Hosztnév | Érték |
|---|---|---|
| CNAME | `orszagvaros` | `8kla0856.up.railway.app` |
| TXT | `_railway-verify.orszagvaros` | `railway-verify=8441b47a…` (tulajdon igazolása) |

Ugyanaz a minta, mint a `szakacskonyv`-nél. A Railway magától ellenőriz (72 óráig), majd kiállítja a HTTPS-tanúsítványt – most ~5 perc alatt kész.

## Eredmény ✓
**https://orszagvaros.feketebela.hu** – a játék élesben fut (Railway, EU West), saját domainnel, HTTPS-sel, valódi levélküldéssel.

## Hátra (a `terv.md`-ben)
Teljes játékpróba élesben két valódi fiókkal; a régi `orszagvaros.bblack57.hu` átirányítása, amikor a saját webszerver leáll; később: Obsidian-memória, korlátozott Resend-kulcs, OpenAI-tartalék, kör-összesítő, nyelvválasztó/angol, színek.
