# Learnings für REPORT.md

`mgt report` erzeugt `REPORT.md` mit Kosten, ElevenLabs-Zeichen, Zeit pro Phase (aus den `Phase X:`-Commits), Tool-Versionen und Export-Kennzahlen. Den Abschnitt **„## Learnings & Snippets fürs Master-Template“** am Ende von `REPORT.md` mit diesen Punkten füllen. Er bleibt erhalten, wenn `mgt report` erneut läuft.

```markdown
## Learnings & Snippets fürs Master-Template

### Verbrauch
- Tokens: … (aus den Usage-Daten der Session, nicht geschätzt) · Modelle: … (Haupt- und Subagenten)
- Delegiert: … Aufgaben, davon … ohne Eskalation (`mgt modelle`)

### Korrekturschleifen
| Szene | Schleifen | Grund |
|---|---|---|

### Tool-Entscheidungen
- Abweichungen vom Standard-Stack und warum
- A/B HyperFrames vs. Remotion (falls durchgeführt): Bewertungstabelle, Gewinner

### Was hat gespart / was hat gekostet
- Gespart: …
- Unnötig teuer: …

### Für die Vorlage übernommen
- Komponenten: …
- Snippets: …
```
