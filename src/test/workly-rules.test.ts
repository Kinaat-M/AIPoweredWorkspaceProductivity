import { describe, it, expect } from "vitest";
import { priority, validateDocument } from "@/lib/workly";
describe("Eisenhower task priorities", () => {
  it("urgent and important is Do first", () => expect(priority(true, true)).toBe("Do first"));
  it("important without urgency is Schedule", () => expect(priority(true, false)).toBe("Schedule"));
  it("urgent but not important is Delegate", () => expect(priority(false, true)).toBe("Delegate"));
  it("neither important nor urgent is Postpone", () =>
    expect(priority(false, false)).toBe("Postpone"));
});
describe("Private document inputs", () => {
  it("accepts PDF, DOCX and TXT", () => {
    for (const name of ["report.pdf", "report.docx", "report.txt"])
      expect(() => validateDocument(name, 100)).not.toThrow();
  });
  it("rejects unsupported file types", () =>
    expect(() => validateDocument("report.exe", 100)).toThrow());
  it("rejects files above 10 MB", () =>
    expect(() => validateDocument("report.pdf", 10 * 1024 * 1024 + 1)).toThrow());
});
