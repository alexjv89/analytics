import { formatDate, formatCurrency, getDisplayName } from '@/utils/helpers';

beforeEach(() => {
  jest.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('formatDate', () => {
  test('formats date correctly with "date" format', () => {
    const date = new Date('2024-03-15');
    expect(formatDate(date, 'date')).toBe('15th Mar, 2024');
  });

  test('formats date correctly with "date-time" format', () => {
    const date = new Date('2024-03-15T14:30:00');
    expect(formatDate(date, 'date-time')).toBe('14:30, 15th Mar');
  });

  test('handles different ordinal suffixes correctly', () => {
    expect(formatDate(new Date('2024-03-01'), 'date')).toBe('1st Mar, 2024');
    expect(formatDate(new Date('2024-03-02'), 'date')).toBe('2nd Mar, 2024');
    expect(formatDate(new Date('2024-03-03'), 'date')).toBe('3rd Mar, 2024');
    expect(formatDate(new Date('2024-03-04'), 'date')).toBe('4th Mar, 2024');
  });
});

describe('formatCurrency', () => {
  test('formats currency correctly', () => {
    expect(formatCurrency(1000)).toBe('₹1,000.00');
    expect(formatCurrency(1000.5)).toBe('₹1,000.50');
    expect(formatCurrency(1000000)).toBe('₹10,00,000.00');
  });
});


describe('getDisplayName', () => {
  test('formats credit card display names correctly', () => {
    expect(getDisplayName('icici_credit_card', '1234567890123')).toBe('CC ICICI 123');
    expect(getDisplayName('hdfc_credit_card', '9876543210987')).toBe('CC HDFC 987');
  });

  test('formats bank account display names correctly', () => {
    expect(getDisplayName('icici_bank', '1234567890123')).toBe('ICICI XXX 123');
    expect(getDisplayName('hdfc_bank', '9876543210987')).toBe('HDFC XXX 987');
  });

  test('throws error for unknown bank name', () => {
    expect(() => getDisplayName('unknown_bank', '1234567890123')).toThrow('Unknown bank name');
  });
});
