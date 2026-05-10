import { processText } from '../../src/services/textProcessingService';
import type { Rule } from '../../src/services/rulesService';

// Minimal base rule; override per-test as needed.
const baseRule: Rule = {
  id: 1,
  keyword: 'test',
  matchType: 'exact',
  actionType: 'highlight',
  color: '#ff0000',
  isEnabled: true,
  createdAt: '2024-01-01T00:00:00.000Z',
};

const rule = (overrides: Partial<Rule>): Rule => ({ ...baseRule, ...overrides });

// ---------------------------------------------------------------------------
// processText
// ---------------------------------------------------------------------------

describe('processText', () => {
  // -------------------------------------------------------------------------
  // Early-exit and no-match paths
  // -------------------------------------------------------------------------

  describe('empty / no-match cases', () => {
    it('returns empty array for an empty string', () => {
      expect(processText('', [])).toEqual([]);
    });

    it('returns a single undecorated segment when no rules are provided', () => {
      expect(processText('hello world', [])).toEqual([
        { text: 'hello world', rules: [] },
      ]);
    });

    it('returns a single undecorated segment when no rule matches the text', () => {
      const r = rule({ keyword: 'xyz', matchType: 'exact' });
      expect(processText('hello', [r])).toEqual([{ text: 'hello', rules: [] }]);
    });
  });

  // -------------------------------------------------------------------------
  // matchType: 'contains'
  // -------------------------------------------------------------------------

  describe("matchType: 'contains'", () => {
    it('splits text into three segments around a single substring match', () => {
      const r = rule({ keyword: 'ell', matchType: 'contains', color: '#ffff00' });
      expect(processText('hello', [r])).toEqual([
        { text: 'h', rules: [] },
        { text: 'ell', rules: [{ actionType: 'highlight', color: '#ffff00' }] },
        { text: 'o', rules: [] },
      ]);
    });

    it('matches multiple non-overlapping occurrences of the keyword', () => {
      const r = rule({ keyword: 'ab', matchType: 'contains', color: '#ffff00' });
      const result = processText('ababab', [r]);
      const highlighted = result.filter(s => s.rules.length > 0);
      expect(highlighted).toHaveLength(3);
      highlighted.forEach(s => expect(s.text).toBe('ab'));
    });

    it('returns a single decorated segment when keyword spans the entire text', () => {
      const r = rule({ keyword: 'hello', matchType: 'contains', color: '#ffff00' });
      expect(processText('hello', [r])).toEqual([
        { text: 'hello', rules: [{ actionType: 'highlight', color: '#ffff00' }] },
      ]);
    });

    it('returns an undecorated segment when keyword is absent (while-loop never enters)', () => {
      const r = rule({ keyword: 'xyz', matchType: 'contains' });
      expect(processText('hello world', [r])).toEqual([
        { text: 'hello world', rules: [] },
      ]);
    });

    it('matches at the very start of the text', () => {
      const r = rule({ keyword: 'he', matchType: 'contains', color: '#ffff00' });
      expect(processText('hello', [r])).toEqual([
        { text: 'he', rules: [{ actionType: 'highlight', color: '#ffff00' }] },
        { text: 'llo', rules: [] },
      ]);
    });

    it('matches at the very end of the text', () => {
      const r = rule({ keyword: 'lo', matchType: 'contains', color: '#ffff00' });
      expect(processText('hello', [r])).toEqual([
        { text: 'hel', rules: [] },
        { text: 'lo', rules: [{ actionType: 'highlight', color: '#ffff00' }] },
      ]);
    });
  });

  // -------------------------------------------------------------------------
  // matchType: 'exact'
  // -------------------------------------------------------------------------

  describe("matchType: 'exact'", () => {
    it('matches a whole word and leaves surrounding text undecorated', () => {
      const r = rule({ keyword: 'hello', matchType: 'exact', color: '#ff0000' });
      expect(processText('hello world', [r])).toEqual([
        { text: 'hello', rules: [{ actionType: 'highlight', color: '#ff0000' }] },
        { text: ' world', rules: [] },
      ]);
    });

    it('does not match when keyword is only a substring of a word', () => {
      const r = rule({ keyword: 'hel', matchType: 'exact' });
      expect(processText('hello', [r])).toEqual([{ text: 'hello', rules: [] }]);
    });

    it('matches all occurrences of the word across the text', () => {
      const r = rule({ keyword: 'hi', matchType: 'exact', color: '#ff0000' });
      const result = processText('hi there hi', [r]);
      const decorated = result.filter(s => s.rules.length > 0);
      expect(decorated).toHaveLength(2);
      decorated.forEach(s => expect(s.text).toBe('hi'));
    });

    it('is case-insensitive', () => {
      const r = rule({ keyword: 'HELLO', matchType: 'exact', color: '#ff0000' });
      expect(processText('Hello World', [r])).toEqual([
        { text: 'Hello', rules: [{ actionType: 'highlight', color: '#ff0000' }] },
        { text: ' World', rules: [] },
      ]);
    });

    it('returns an undecorated segment when text contains no word characters (word-regex loop never enters)', () => {
      const r = rule({ keyword: 'hello', matchType: 'exact' });
      expect(processText('   ', [r])).toEqual([{ text: '   ', rules: [] }]);
    });
  });

  // -------------------------------------------------------------------------
  // matchType: 'startsWith'
  // -------------------------------------------------------------------------

  describe("matchType: 'startsWith'", () => {
    it('matches a word that begins with the keyword', () => {
      const r = rule({ keyword: 'hel', matchType: 'startsWith', color: '#ff0000' });
      expect(processText('hello world', [r])).toEqual([
        { text: 'hello', rules: [{ actionType: 'highlight', color: '#ff0000' }] },
        { text: ' world', rules: [] },
      ]);
    });

    it('matches when keyword equals the entire word', () => {
      const r = rule({ keyword: 'hello', matchType: 'startsWith', color: '#ff0000' });
      expect(processText('hello world', [r])).toEqual([
        { text: 'hello', rules: [{ actionType: 'highlight', color: '#ff0000' }] },
        { text: ' world', rules: [] },
      ]);
    });

    it('does not match a word that does not start with keyword (else-if evaluates to false)', () => {
      const r = rule({ keyword: 'xyz', matchType: 'startsWith' });
      expect(processText('hello', [r])).toEqual([{ text: 'hello', rules: [] }]);
    });

    it('matches only words whose prefix equals the keyword, skipping others', () => {
      const r = rule({ keyword: 'hel', matchType: 'startsWith', color: '#ff0000' });
      const result = processText('hello world help', [r]);
      const decorated = result.filter(s => s.rules.length > 0);
      expect(decorated).toHaveLength(2);
      decorated.forEach(s =>
        expect(s.text === 'hello' || s.text === 'help').toBe(true),
      );
    });
  });

  // -------------------------------------------------------------------------
  // actionType: 'tooltip'
  // -------------------------------------------------------------------------

  describe("actionType: 'tooltip'", () => {
    it('attaches tooltipText (not color) to matched segments', () => {
      const r = rule({
        keyword: 'hello',
        matchType: 'exact',
        actionType: 'tooltip',
        tooltipText: 'A greeting',
        color: undefined,
      });
      expect(processText('hello world', [r])).toEqual([
        { text: 'hello', rules: [{ actionType: 'tooltip', tooltipText: 'A greeting' }] },
        { text: ' world', rules: [] },
      ]);
    });

    it('tooltip action does not carry a color property', () => {
      const r = rule({
        keyword: 'hi',
        matchType: 'contains',
        actionType: 'tooltip',
        tooltipText: 'tip',
        color: undefined,
      });
      const result = processText('hi there', [r]);
      const decorated = result.find(s => s.rules.length > 0);
      expect(decorated?.rules[0]).not.toHaveProperty('color');
      expect(decorated?.rules[0]).toHaveProperty('tooltipText', 'tip');
    });
  });

  // -------------------------------------------------------------------------
  // Multiple rules
  // -------------------------------------------------------------------------

  describe('multiple rules', () => {
    it('applies non-overlapping rules to their respective segments', () => {
      const r1 = rule({ keyword: 'hello', matchType: 'exact', color: '#ff0000' });
      const r2 = rule({ keyword: 'world', matchType: 'exact', color: '#0000ff' });
      expect(processText('hello world', [r1, r2])).toEqual([
        { text: 'hello', rules: [{ actionType: 'highlight', color: '#ff0000' }] },
        { text: ' ', rules: [] },
        { text: 'world', rules: [{ actionType: 'highlight', color: '#0000ff' }] },
      ]);
    });

    it('stacks multiple rule actions on the same segment when spans overlap', () => {
      const r1 = rule({ keyword: 'hello', matchType: 'exact', actionType: 'highlight', color: '#ffff00' });
      const r2 = rule({
        keyword: 'hel',
        matchType: 'startsWith',
        actionType: 'tooltip',
        tooltipText: 'greeting',
        color: undefined,
      });
      const result = processText('hello', [r1, r2]);
      expect(result).toHaveLength(1);
      expect(result[0].text).toBe('hello');
      expect(result[0].rules).toHaveLength(2);
      expect(result[0].rules).toContainEqual({ actionType: 'highlight', color: '#ffff00' });
      expect(result[0].rules).toContainEqual({ actionType: 'tooltip', tooltipText: 'greeting' });
    });

    it('correctly segments text when one contains-match sits inside an exact-match word', () => {
      const containsRule = rule({ keyword: 'ell', matchType: 'contains', color: '#ffff00' });
      const exactRule = rule({ keyword: 'hello', matchType: 'exact', color: '#ff0000' });
      // 'hello': exact spans [0,5]; contains spans [1,4]
      // boundaries: 0, 1, 4, 5 → segments: 'h', 'ell', 'o'
      const result = processText('hello', [containsRule, exactRule]);
      const hSegment = result.find(s => s.text === 'h');
      const ellSegment = result.find(s => s.text === 'ell');
      const oSegment = result.find(s => s.text === 'o');
      // 'h' is covered only by the exact rule (exact spans whole word)
      expect(hSegment?.rules).toContainEqual({ actionType: 'highlight', color: '#ff0000' });
      // 'ell' is covered by both rules
      expect(ellSegment?.rules).toHaveLength(2);
      // 'o' is covered only by the exact rule
      expect(oSegment?.rules).toContainEqual({ actionType: 'highlight', color: '#ff0000' });
    });
  });
});
