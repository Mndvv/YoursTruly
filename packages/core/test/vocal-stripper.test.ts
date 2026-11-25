import { describe, expect, it } from "bun:test";
import { RealtimeVocalStripperEngine } from "../src/karaoke/RealtimeVocalStripperEngine";

describe("RealtimeVocalStripperEngine", () => {
  it("initializes in dormant state safely in non-browser environments", () => {
    const engine = new RealtimeVocalStripperEngine();
    expect(engine.getIsStripping()).toBe(false);
    expect(engine.attach({} as HTMLMediaElement)).toBe(false);

    engine.setVocalStripped(true);
    expect(engine.getIsStripping()).toBe(false);
    engine.resume();
    engine.destroy();
  });
});
