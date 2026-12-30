import { describe, expect, it } from 'vitest';
import dataset from '../evaluation/datasets/processed/synthetic-v0.2.json';
import { analyze } from './analyze';
import { verifyEvidence } from './schema';

describe('BriefReady analysis regression fixtures', () => {
  it('covers every supplied synthetic project fixture and detects its domain', () => {
    for (const example of dataset.examples) {
      const result = analyze(example.text, 'auto');
      expect(result.domain, example.id).toBe(example.domain);
      expect(result.requirements).toHaveLength(26);
    }
  });

  it('keeps every evidence quote exact and in bounds', () => {
    for (const example of dataset.examples) {
      const result = analyze(example.text, 'auto');
      for (const field of result.requirements) {
        for (const span of field.evidenceSpans) {
          expect(verifyEvidence(example.text, span.quote, span.start, span.end), `${example.id}:${field.fieldId}`).toBe(true);
        }
        if (field.evidence) {
          expect(verifyEvidence(example.text, field.evidence.quote, field.evidence.start, field.evidence.end)).toBe(true);
        }
        if (field.status === 'missing') {
          expect(field.evidence).toBeNull();
          expect(field.evidenceSpans).toHaveLength(0);
          expect(field.draftValue).toBe('To be confirmed');
        }
      }
    }
  });

  it('does not emit questions for confirmed fields or unknown field IDs', () => {
    for (const example of dataset.examples) {
      const result = analyze(example.text, 'auto');
      const byId = new Map(result.requirements.map((field) => [field.fieldId, field]));
      for (const question of result.questions) {
        expect(byId.has(question.fieldId), `${example.id}:${question.fieldId}`).toBe(true);
        expect(byId.get(question.fieldId)?.status).not.toBe('confirmed');
      }
    }
  });

  it('honors an explicit project type and accepts long client text without a UI max length', () => {
    const text = `${dataset.examples[0].text} ${'More context. '.repeat(2_000)}`;
    expect(analyze(text, 'design').domain).toBe('design');
    expect(analyze(text, 'website').domain).toBe('website');
  });
});
