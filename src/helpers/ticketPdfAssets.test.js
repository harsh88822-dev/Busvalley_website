import { savePdfDocument } from "./ticketPdfAssets";

const pdf = {
  output: () => new Blob(["ticket"], { type: "application/pdf" }),
};

describe("savePdfDocument", () => {
  beforeEach(() => {
    URL.createObjectURL = jest.fn(() => "blob:ticket");
    URL.revokeObjectURL = jest.fn();
  });

  test("puts the file in the tab that was opened during the tap", async () => {
    const replace = jest.fn();
    const result = await savePdfDocument(pdf, "TBD91V4YUO", {
      previewWindow: { closed: false, location: { replace, href: "" } },
    });

    expect(result).toEqual({ status: "opened" });
    expect(replace).toHaveBeenCalledWith("blob:ticket");
  });

  test("asks for another tap when the phone blocked the new tab", async () => {
    const original = navigator.userAgent;
    Object.defineProperty(navigator, "userAgent", {
      configurable: true,
      value: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)",
    });

    const result = await savePdfDocument(pdf, "TBD91V4YUO");

    Object.defineProperty(navigator, "userAgent", {
      configurable: true,
      value: original,
    });

    expect(result.status).toBe("needs-tap");
    expect(result.fileName).toBe("TBD91V4YUO.pdf");
    expect(result.blob).toBeInstanceOf(Blob);
  });
});
