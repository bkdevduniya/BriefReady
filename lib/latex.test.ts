import { describe, expect, it } from 'vitest';
import { analyze } from './analyze';
import { buildLatexBrief, type LatexCompiler } from './latex';

const request = 'Build a bakery website with a menu. The menu owner is the client.';
const review = {
  projectId: 'BR-TEST-1',
  title: 'Bakery website brief',
  sourceText: request,
  analysis: analyze(request, 'website'),
};

describe('compiler-specific project brief LaTeX', () => {
  it.each<LatexCompiler>(['pdflatex', 'xelatex', 'lualatex'])('generates a structured %s document', (compiler) => {
    const tex = buildLatexBrief(review, compiler);
    expect(tex).toContain(`% Target compiler: ${compiler}`);
    expect(tex).toContain('\\tableofcontents');
    expect(tex).toContain('\\section{Overall Description}');
    expect(tex).toContain('\\section{Requirements Traceability}');
    expect(tex).toContain('\\section{Client Questions and Open Decisions}');
    expect(tex).toContain('\\section{Original Client Request}');
    expect(tex).toContain('\\definecolor{BriefGreen}{HTML}{287348}');
    expect(tex).toContain('\\definecolor{BriefOrange}{HTML}{B36A16}');
    expect(tex).toContain('\\definecolor{BriefRed}{HTML}{B42318}');
    expect(tex).toContain('BR-TEST-1');
    expect(tex).toContain('Build a bakery');
    expect(tex).toContain('The menu owner is the');
    expect(tex).toContain('\\begin{longtable}');
    expect(tex).toContain('\\hyperlink{source-span-');
    expect(tex).toContain('\\hypertarget{source-span-');
    expect(tex).not.toContain('\\colorbox{yellow!35}{');
    expect(tex).toContain('1-based input line numbers and character columns');
    expect(tex).toContain('\\textbf{Line} & \\textbf{Original request text}');
    expect(tex).toMatch(/\\textit\{\(line 1, chars \d+-\d+\)\}/);
    expect(tex).toContain('>{\\raggedright\\arraybackslash}p{0.10\\textwidth}');
    expect(tex).toContain('\\setlength{\\emergencystretch}{3em}');
    expect(tex).toContain('\\titleformat{\\subsubsection}{\\large\\bfseries');
    expect(tex).toContain('\\scriptsize');
    expect(tex).toContain('\\centering');
    if (compiler === 'pdflatex') expect(tex).toContain('\\usepackage[utf8]{inputenc}');
    else expect(tex).toContain('\\usepackage{fontspec}');
  });

  it('preserves every extracted field ID in the detail and traceability sections', () => {
    const tex = buildLatexBrief(review, 'pdflatex');
    for (const field of review.analysis.requirements) expect(tex).toContain(field.fieldId.replaceAll('_', '\\_\\allowbreak '));
  });

  it('colors statuses by meaning in requirement details and the traceability matrix', () => {
    const mixedReview = {
      ...review,
      analysis: {
        ...review.analysis,
        requirements: review.analysis.requirements.map((field, index) => ({
          ...field,
          status: (['confirmed', 'unclear', 'missing'] as const)[index % 3],
        })),
      },
    };
    const tex = buildLatexBrief(mixedReview, 'pdflatex');
    expect(tex).toContain('\\textcolor{BriefGreen}{\\textbf{Status: Confirmed}}');
    expect(tex).toContain('\\textcolor{BriefOrange}{\\textbf{Status: Unclear}}');
    expect(tex).toContain('\\textcolor{BriefRed}{\\textbf{Status: Missing}}');
    expect(tex).toMatch(/\\textcolor\{BriefGreen\}\{confirmed\}/);
    expect(tex).toMatch(/\\textcolor\{BriefOrange\}\{unclear\}/);
    expect(tex).toMatch(/\\textcolor\{BriefRed\}\{missing\}/);
  });

  it('numbers wrapped request lines and reports citation columns against the displayed lines', () => {
    const sourceText = `${'x'.repeat(65)} website with menu`;
    const longReview = { ...review, sourceText, analysis: analyze(sourceText, 'website') };
    const tex = buildLatexBrief(longReview, 'pdflatex');
    expect(tex).toContain('002 & {\\ttfamily\\footnotesize\\obeyspaces');
    expect(tex).toContain('(line 2, chars 1-7)');
  });
});
