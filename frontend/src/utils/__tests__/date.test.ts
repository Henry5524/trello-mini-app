import { formatDate } from "../date";

describe("formatDate", () => {
  test("formats 1st with 'st' suffix", () => {
    expect(formatDate(new Date(2025, 0, 1))).toBe("Jan 1st, 2025");
  });

  test("formats 2nd with 'nd' suffix", () => {
    expect(formatDate(new Date(2025, 0, 2))).toBe("Jan 2nd, 2025");
  });

  test("formats 3rd with 'rd' suffix", () => {
    expect(formatDate(new Date(2025, 0, 3))).toBe("Jan 3rd, 2025");
  });

  test("formats regular days with 'th' suffix", () => {
    expect(formatDate(new Date(2025, 0, 4))).toBe("Jan 4th, 2025");
    expect(formatDate(new Date(2025, 0, 15))).toBe("Jan 15th, 2025");
  });

  test("handles special teen suffixes (11th, 12th, 13th)", () => {
    expect(formatDate(new Date(2025, 0, 11))).toBe("Jan 11th, 2025");
    expect(formatDate(new Date(2025, 0, 12))).toBe("Jan 12th, 2025");
    expect(formatDate(new Date(2025, 0, 13))).toBe("Jan 13th, 2025");
  });

  test("formats 21st, 22nd, 23rd correctly", () => {
    expect(formatDate(new Date(2025, 0, 21))).toBe("Jan 21st, 2025");
    expect(formatDate(new Date(2025, 0, 22))).toBe("Jan 22nd, 2025");
    expect(formatDate(new Date(2025, 0, 23))).toBe("Jan 23rd, 2025");
  });

  test("accepts string input and produces same result as Date input", () => {
    const date = new Date(2025, 5, 15);
    expect(formatDate(date.toISOString())).toBe(formatDate(date));
  });
});
