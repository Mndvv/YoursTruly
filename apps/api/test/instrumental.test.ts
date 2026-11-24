import { describe, expect, it } from "bun:test";
import type { IYouTubeGateway } from "../src/gateways/IYouTubeGateway";
import { InstrumentalFinderService } from "../src/services/InstrumentalFinderService";

describe("InstrumentalFinderService", () => {
  const mockGateway: IYouTubeGateway = {
    fetchMetadata: async () => {
      throw new Error("not implemented");
    },
    extractVideoId: () => "mockId12345",
    search: async (query: string) => {
      if (query.includes("Iris")) {
        return [
          {
            id: "inst1234567",
            title: "Goo Goo Dolls - Iris (Official Instrumental)",
            channel: "Warner Music Karaoke",
            duration: "4:49",
            thumbnailUrl: "https://example.com/thumb.jpg",
          },
          {
            id: "cover123456",
            title: "Iris - Goo Goo Dolls (Vocal Cover by John)",
            channel: "John Singer",
            duration: "4:48",
            thumbnailUrl: "https://example.com/thumb2.jpg",
          },
        ];
      }
      return [];
    },
  };

  const finder = new InstrumentalFinderService(mockGateway);

  it("finds best matching instrumental and filters out vocal covers", async () => {
    // 4:49 is 289 seconds
    const result = await finder.findInstrumental("Iris", "Goo Goo Dolls", 289);
    expect(result.bestMatch).not.toBeNull();
    expect(result.bestMatch?.id).toBe("inst1234567");
    expect(result.bestMatch?.title).toContain("Instrumental");
    // Verify candidates sort official instrumental first
    expect(result.candidates.length).toBeGreaterThan(0);
    expect(result.candidates[0].id).toBe("inst1234567");
  });

  it("returns empty result on empty title", async () => {
    const result = await finder.findInstrumental("", "");
    expect(result.bestMatch).toBeNull();
    expect(result.candidates).toEqual([]);
  });
});
