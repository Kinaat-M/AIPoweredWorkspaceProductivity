import { beforeEach, describe, expect, it, vi } from "vitest";
import { extractDocument } from "@/lib/document-extraction";

const mocks = vi.hoisted(() => ({
  destroy: vi.fn(),
  getTextContent: vi.fn(),
}));

vi.mock("pdfjs-dist", () => ({
  GlobalWorkerOptions: { workerSrc: "" },
  getDocument: () => ({
    promise: Promise.resolve({
      numPages: 1,
      getPage: async () => ({ getTextContent: mocks.getTextContent }),
    }),
    destroy: mocks.destroy,
  }),
}));

describe("PDF extraction cleanup", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const file = {
    name: "report.pdf",
    size: 100,
    arrayBuffer: async () => new ArrayBuffer(0),
  } as File;

  it("extracts text and destroys the loading task", async () => {
    mocks.getTextContent.mockResolvedValue({ items: [{ str: "Quarterly report" }] });
    await expect(extractDocument(file)).resolves.toBe("Quarterly report\n");
    expect(mocks.destroy).toHaveBeenCalledTimes(1);
  });

  it("destroys the loading task if reading a page fails", async () => {
    mocks.getTextContent.mockRejectedValue(new Error("Unreadable page"));
    await expect(extractDocument(file)).rejects.toThrow("Unreadable page");
    expect(mocks.destroy).toHaveBeenCalledTimes(1);
  });
});