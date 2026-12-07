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
      if (query.includes("blue")) {
        return [
          {
            id: "billie_wrong",
            title: "Billie Eilish - BLUE (Official Instrumental)",
            channel: "MANNY",
            duration: "3:30",
            thumbnailUrl: "https://example.com/b.jpg",
          },
          {
            id: "yungkai_correct",
            title: "yung kai - blue (instrumental)",
            channel: "yung kai",
            duration: "3:36",
            thumbnailUrl: "https://example.com/yk.jpg",
          },
        ];
      }
      if (query.includes("December")) {
        return [
          {
            id: "wrong_hopeless",
            title: "Call Me Hopeless, But Not Romantic (Instrumental Version)",
            channel: "Off The Record - Topic",
            duration: "3:29",
            thumbnailUrl: "https://example.com/h.jpg",
          },
          {
            id: "neckdeep_december",
            title: "Neck Deep - December [Karaoke Instrumental]",
            channel: "Core Karaoke",
            duration: "3:45",
            thumbnailUrl: "https://example.com/nd.jpg",
          },
        ];
      }
      return [];
    },
  };

  const finder = new InstrumentalFinderService(mockGateway);

  it("prioritizes correct artist for common titles (e.g. blue)", async () => {
    const result = await finder.findInstrumental("blue", "yung kai");
    expect(result.bestMatch?.id).toBe("yungkai_correct");
  });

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

  it("rejects unrelated songs that only match a label word in artist", async () => {
    const result = await finder.findInstrumental("December", "Hopeless Records");
    expect(result.bestMatch?.id).toBe("neckdeep_december");
    expect(result.candidates.some((c) => c.id === "wrong_hopeless")).toBe(false);
  });

  it("returns empty result on empty title", async () => {
    const result = await finder.findInstrumental("", "");
    expect(result.bestMatch).toBeNull();
    expect(result.candidates).toEqual([]);
  });
});
