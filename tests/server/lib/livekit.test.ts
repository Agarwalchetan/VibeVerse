import { generateRoomName } from "../../../apps/server/src/lib/livekit";

describe("generateRoomName", () => {
  const mockTimestamp = 1625097600000; // 2021-07-01T00:00:00Z

  beforeEach(() => {
    jest.spyOn(global.Date, "now").mockReturnValue(mockTimestamp);
    jest.spyOn(Math, "random").mockReturnValue(0.123456789);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("should use the default prefix 'vv'", () => {
    const name = generateRoomName();
    expect(name.startsWith("vv-")).toBe(true);
  });

  it("should use a custom prefix", () => {
    const name = generateRoomName("test");
    expect(name.startsWith("test-")).toBe(true);
  });

  it("should have the correct format: prefix-timestamp-random", () => {
    const prefix = "abc";
    const name = generateRoomName(prefix);

    const expectedTimestamp = mockTimestamp.toString(36);
    const expectedRandom = (0.123456789).toString(36).substring(2, 7);

    expect(name).toBe(`${prefix}-${expectedTimestamp}-${expectedRandom}`);
  });

  it("should include a timestamp in base36", () => {
    const name = generateRoomName();
    const parts = name.split("-");
    const timestampPart = parts[1];

    expect(timestampPart).toBe(mockTimestamp.toString(36));
  });

  it("should generate unique names in successive calls (without mocks)", () => {
    jest.restoreAllMocks();

    const names = new Set();
    for (let i = 0; i < 100; i++) {
      names.add(generateRoomName());
    }

    expect(names.size).toBe(100);
  });

  it("should handle empty prefix", () => {
    const name = generateRoomName("");
    expect(name.startsWith("-")).toBe(true);

    const parts = name.split("-");
    expect(parts[1]).toBe(mockTimestamp.toString(36));
  });
});
