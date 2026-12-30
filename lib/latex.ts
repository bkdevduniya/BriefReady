import type { Analysis, Requirement } from './schema';

type ReviewForLatex = { projectId: string; title: string; sourceText: string; analysis: Analysis };
export type LatexCompiler = 'pdflatex' | 'xelatex' | 'lualatex';

function escapeTex(value: string): string {
  const map: Record<string, string> = {
    '\\': '\\textbackslash{}', '#': '\\#', '$': '\\$', '%': '\\%', '&': '\\&',
    '_': '\\_', '{': '\\{', '}': '\\}', '~': '\\textasciitilde{}', '^': '\\textasciicircum{}',
  };
  return value.replace(/[\\#$%&_{}~^]/g, (char) => map[char])
    .replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/[–—]/g, '-').replaceAll('…', '...');
}

function sectionFor(category: string): 'context' | 'functional' | 'interface' | 'quality' | 'delivery' {
  const value = category.toLowerCase();
  if (/user|role|journey|stakeholder/.test(value)) return 'context';
  if (/interface|integration|hosting|technical|platform|dependency|risk/.test(value)) return 'interface';
  if (/design|usability|accessibility|security|privacy|quality|performance/.test(value)) return 'quality';
  if (/timeline|budget|responsibilit|maintenance|support|approval|revision|delivery|acceptance/.test(value)) return 'delivery';
  return 'functional';
}

function statusColor(status: Requirement['status']): string {
  return status === 'confirmed' ? 'BriefGreen' : status === 'unclear' ? 'BriefOrange' : 'BriefRed';
}

type CitationLocation = { anchor: number; label: string };
type SourceRow = { line: number; start: number; end: number; text: string };

function wrapSourceLines(source: string, maxColumns = 72): SourceRow[] {
  const rows: SourceRow[] = [];
  let sourceCursor = 0;
  for (const originalLine of source.split(/\r?\n/)) {
    const chars = Array.from(originalLine);
    if (!chars.length) {
      rows.push({ line: rows.length + 1, start: sourceCursor, end: sourceCursor, text: '' });
    }
    let charCursor = 0;
    while (charCursor < chars.length) {
      let stop = Math.min(charCursor + maxColumns, chars.length);
      if (stop < chars.length) {
        const lastSpace = chars.slice(charCursor, stop).lastIndexOf(' ');
        if (lastSpace > 0) stop = charCursor + lastSpace;
      }
      const chunk = chars.slice(charCursor, stop).join('');
      const start = sourceCursor + chars.slice(0, charCursor).join('').length;
      const end = start + chunk.length;
      rows.push({ line: rows.length + 1, start, end, text: chunk });
      charCursor = stop;
      while (charCursor < chars.length && chars[charCursor] === ' ') charCursor += 1;
    }
    sourceCursor += originalLine.length;
    if (source[sourceCursor] === '\r' && source[sourceCursor + 1] === '\n') sourceCursor += 2;
    else if (source[sourceCursor] === '\n') sourceCursor += 1;
  }
  return rows;
}

function citationLocation(rows: SourceRow[], start: number, end: number, anchor: number): CitationLocation {
  const safeStart = Math.max(0, Math.min(start, rows.at(-1)?.end ?? 0));
  const safeEnd = Math.max(safeStart, Math.min(end, rows.at(-1)?.end ?? safeStart));
  const startRow = rows.find((row) => safeStart >= row.start && safeStart < row.end) ?? rows.at(-1)!;
  const endProbe = safeEnd > safeStart ? safeEnd - 1 : safeStart;
  const endRow = rows.find((row) => endProbe >= row.start && endProbe < row.end) ?? startRow;
  const startColumn = Array.from(sourceSliceByRow(startRow, safeStart)).length + 1;
  const endColumn = safeEnd > safeStart
    ? Array.from(sourceSliceByRow(endRow, safeEnd)).length
    : startColumn;
  const label = startRow.line === endRow.line
    ? `line ${startRow.line}, chars ${startColumn}-${Math.max(startColumn, endColumn)}`
    : `line ${startRow.line}, char ${startColumn} to line ${endRow.line}, char ${endColumn}`;
  return { anchor, label };
}

function sourceSliceByRow(row: SourceRow, offset: number): string {
  const base = row.text;
  return base.slice(0, Math.max(0, Math.min(offset - row.start, base.length)));
}

function requirementBlock(field: Requirement, evidenceLocations: CitationLocation[]): string {
  const esc = escapeTex;
  const fieldId = esc(field.fieldId).replaceAll('\\_', '\\_\\allowbreak ');
  const status = field.status.charAt(0).toUpperCase() + field.status.slice(1);
  const evidence = field.evidenceSpans.length
    ? `\\textbf{Source evidence:} ${field.evidenceSpans.map((span, index) => `\\hyperlink{source-span-${evidenceLocations[index].anchor}}{\\textquotedblleft ${esc(span.quote)}\\textquotedblright}\\,\\textit{(${esc(evidenceLocations[index].label)})}`).join('; ')}\\par\n`
    : '';
  return `\\subsubsection{${fieldId} --- ${esc(field.title)}}
{\\small
\\textbf{Description:} ${esc(field.description)}\\par
\\textbf{Draft requirement:} ${esc(field.draftValue)}\\par
\\textcolor{${statusColor(field.status)}}{\\textbf{Status: ${status}}}\\hfill\\textbf{Priority:} ${esc(field.importance)}\\par
${evidence}}\\medskip`;
}

export function buildLatexBrief(review: ReviewForLatex, compiler: LatexCompiler): string {
  const groups = [...new Set(review.analysis.requirements.map((field) => field.category))]
    .map((category) => ({ category, fields: review.analysis.requirements.filter((field) => field.category === category) }));
  const categoriesIn = (area: ReturnType<typeof sectionFor>) => groups.filter((group) => sectionFor(group.category) === area);
  const esc = escapeTex;
  const compilerPreamble = compiler === 'pdflatex'
    ? '\\usepackage[utf8]{inputenc}\n\\usepackage[T1]{fontenc}\n\\usepackage{lmodern}'
    : compiler === 'xelatex'
      ? '\\usepackage{fontspec}\n\\setmainfont{Latin Modern Roman}'
      : '\\usepackage{fontspec}\n\\defaultfontfeatures{Ligatures=TeX}\n\\setmainfont{Latin Modern Roman}';
  const count = (status: Requirement['status']) => review.analysis.requirements.filter((field) => field.status === status).length;
  const overview = review.analysis.requirements.filter((field) => ['project_objective_and_outcomes', 'deliverable_type'].includes(field.fieldId));
  const sourceRows = wrapSourceLines(review.sourceText);
  const citations = review.analysis.requirements.flatMap((field) => field.evidenceSpans.map((span) => ({ fieldId: field.fieldId, span, anchor: 0 })))
    .map((citation, anchor) => ({ ...citation, anchor }));
  let citationCursor = 0;
  const locationsByField = new Map<string, CitationLocation[]>();
  for (const field of review.analysis.requirements) {
    locationsByField.set(field.fieldId, field.evidenceSpans.map((span) => citationLocation(sourceRows, span.start, span.end, citationCursor++)));
  }
  const traceRows = review.analysis.requirements.map((field, index) => `R${String(index + 1).padStart(2, '0')} & ${esc(field.title)} & \\textcolor{${statusColor(field.status)}}{${esc(field.status)}} & ${esc(field.importance)} & ${field.evidenceSpans.length} \\\\`).join('\n');
  const sourceAppendix = sourceRows.map((row) => {
    const anchorsAt = citations.filter(({ span }) => span.start >= row.start && span.start <= row.end);
    const points = [...new Set([0, row.text.length, ...anchorsAt.map(({ span }) => span.start - row.start)])].sort((a, b) => a - b);
    const contents = points.slice(0, -1).map((start, index) => {
      const end = points[index + 1];
      const anchors = anchorsAt.filter(({ span }) => span.start - row.start === start)
        .map(({ anchor }) => `\\hypertarget{source-span-${anchor}}{}`).join('');
      return `${anchors}${esc(row.text.slice(start, end))}`;
    }).join('') + anchorsAt.filter(({ span }) => span.start === row.end).map(({ anchor }) => `\\hypertarget{source-span-${anchor}}{}`).join('');
    return `${String(row.line).padStart(3, '0')} & {\\ttfamily\\footnotesize\\obeyspaces ${contents || '\\strut'}} \\\\`;
  }).join('\n');
  const majorSections: Array<[ReturnType<typeof sectionFor>, string]> = [
    ['functional', 'Functional Requirements'],
    ['interface', 'External Interfaces and Technical Constraints'],
    ['quality', 'Non-Functional Requirements'],
    ['delivery', 'Delivery, Acceptance, and Responsibilities'],
  ];
  return `% Target compiler: ${compiler}
\\documentclass[11pt,a4paper]{article}
${compilerPreamble}
\\usepackage[margin=2.4cm,headheight=15pt,includeheadfoot]{geometry}
\\usepackage{xcolor}
\\usepackage{hyperref}
\\usepackage{array}
\\usepackage{xurl}
\\usepackage{enumitem}
\\usepackage{parskip}
\\usepackage{booktabs}
\\usepackage{longtable}
\\usepackage{fancyhdr}
\\definecolor{BriefNavy}{HTML}{1B2A4A}
\\definecolor{BriefBlue}{HTML}{3D5A80}
\\definecolor{BriefGreen}{HTML}{287348}
\\definecolor{BriefOrange}{HTML}{B36A16}
\\definecolor{BriefRed}{HTML}{B42318}
\\hypersetup{colorlinks=true,linkcolor=BriefBlue,urlcolor=BriefBlue,pdftitle={${esc(review.title)}}}
\\setlist{nosep,leftmargin=*}
\\setlength{\\emergencystretch}{3em}
\\sloppy
\\usepackage{titlesec}
\\titleformat{\\subsubsection}{\\large\\bfseries\\color{BriefNavy}}{\\thesubsubsection}{0.7em}{}
\\pagestyle{fancy}
\\fancyhf{}
\\fancyhead[L]{\\small\\color{BriefBlue}${esc(review.projectId)}}
\\fancyhead[R]{\\small\\color{BriefBlue}${esc(review.title)}}
\\fancyfoot[C]{\\small\\thepage}
\\begin{document}
\\begin{titlepage}
\\thispagestyle{empty}
\\centering
\\vspace*{\\fill}
{\\large\\bfseries\\color{BriefBlue} BRIEFREADY PROJECT REQUIREMENTS}\\par
\\vspace{1.2cm}
{\\Huge\\bfseries\\color{BriefNavy}${esc(review.title)}}\\par
\\vspace{0.5cm}
{\\Large Project Brief and Requirements Baseline}\\par
\\vspace{1.5cm}
\\noindent\\rule{\\textwidth}{1pt}\\par
\\vspace{0.8cm}
\\begin{center}
\\begin{tabular}{@{}ll@{}}
\\textbf{Document ID:} & ${esc(review.projectId)} \\\\
\\textbf{Project type:} & ${esc(review.analysis.domain)} \\\\
\\textbf{Prepared:} & \\today \\\\
\\textbf{Document status:} & Draft for stakeholder review \\\\
\\textbf{Target compiler:} & ${compiler}
\\end{tabular}
\\end{center}
\\begin{minipage}{0.92\\textwidth}
\\centering\\small This brief records the supplied request and extracted requirements. Confirm unclear and missing decisions with the client before treating it as an agreed baseline.
\\end{minipage}
\\vspace*{\\fill}
\\end{titlepage}
\\tableofcontents
\\newpage
\\section{Introduction}
\\subsection{Purpose}
This document organizes the supplied client request into a reviewable project requirements brief. It records project context, scope, field status, source evidence, and unresolved client decisions. It is a working draft, not an approved specification.
\\subsection{Scope}
${overview.map((field) => `\\textbf{${esc(field.title)}:} ${esc(field.draftValue)}\\par`).join('\n') || 'Project objective and deliverable details are not yet specified.'}
\\subsection{Audience and Use}
This brief is intended for the client, project owner, designers, developers, and reviewers. Requirement field IDs and source quotations support discussion, implementation planning, and later acceptance review.
\\section{Overall Description}
\\subsection{Project at a Glance}
\\begingroup
\\scriptsize
\\renewcommand{\\arraystretch}{1.2}
\\setlength{\\tabcolsep}{12pt}
\\begin{tabular}{@{}>{\\bfseries}l r@{}}
Confirmed fields & ${count('confirmed')} \\\\
Unclear fields & ${count('unclear')} \\\\
Missing fields & ${count('missing')} \\\\
Open client questions & ${review.analysis.questions.length}
\\end{tabular}
\\endgroup
${categoriesIn('context').map((group) => `\\subsection{${esc(group.category)}}\n${group.fields.map((field) => requirementBlock(field, locationsByField.get(field.fieldId) ?? [])).join('\n')}`).join('\n') || '\\subsection{Users and Context}\nUser roles and journeys have not yet been specified.'}
${majorSections.map(([area, title]) => `\\section{${title}}\n${categoriesIn(area).map((group) => `\\subsection{${esc(group.category)}}\n${group.fields.map((field) => requirementBlock(field, locationsByField.get(field.fieldId) ?? [])).join('\n')}`).join('\n') || '\\textit{No fields are currently assigned to this area.}'}`).join('\n')}
\\section{Requirements Traceability}
\\small
\\setlength{\\tabcolsep}{4pt}
\\renewcommand{\\arraystretch}{1.12}
\\begin{longtable}{@{}>{\\raggedright\\arraybackslash}p{0.10\\textwidth}>{\\raggedright\\arraybackslash}p{0.38\\textwidth}>{\\raggedright\\arraybackslash}p{0.14\\textwidth}>{\\raggedright\\arraybackslash}p{0.15\\textwidth}>{\\centering\\arraybackslash}p{0.08\\textwidth}@{}}
\\toprule
\\textbf{Req.} & \\textbf{Requirement field} & \\textbf{Status} & \\textbf{Priority} & \\textbf{Evidence} \\\\
\\midrule
\\endhead
${traceRows}
\\bottomrule
\\end{longtable}
\\normalsize
\\section{Client Questions and Open Decisions}
${review.analysis.questions.length ? `\\begin{enumerate}\n${review.analysis.questions.map((question) => `\\item[\\textcolor{red}{${esc(question.impact.toUpperCase())}}] ${esc(question.text)} \\textit{(${esc(question.fieldId)})}`).join('\n')}\n\\end{enumerate}` : 'No open questions are currently listed. Recheck fields marked Unclear or Missing before approving the project baseline.'}
\\appendix
\\section{Original Client Request}
\\small Source positions use 1-based input line numbers and character columns. Wrapped display lines do not change the original input positions.\\par
\\vspace{0.5em}
\\begin{longtable}{@{}r@{\\quad}>{\\raggedright\\arraybackslash}p{0.88\\textwidth}@{}}
\\textbf{Line} & \\textbf{Original request text} \\\\
\\midrule
${sourceAppendix}
\\end{longtable}
\\end{document}
`;
}
