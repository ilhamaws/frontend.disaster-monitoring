import { describe, it, expect, beforeEach } from "vitest";
import { getItem, setItem, removeItem } from "./storage";

describe("storage utility", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("should store and retrieve a string value", () => {
    setItem("test-key", "hello");
    expect(getItem<string>("test-key")).toBe("hello");
  });

  it("should store and retrieve an object", () => {
    const obj = { name: "Test", count: 42 };
    setItem("test-obj", obj);
    expect(getItem<typeof obj>("test-obj")).toEqual(obj);
  });

  it("should store and retrieve an array", () => {
    const arr = [1, 2, 3];
    setItem("test-arr", arr);
    expect(getItem<number[]>("test-arr")).toEqual(arr);
  });

  it("should return null for non-existent key", () => {
    expect(getItem("non-existent")).toBeNull();
  });

  it("should remove an item", () => {
    setItem("to-remove", "value");
    removeItem("to-remove");
    expect(getItem("to-remove")).toBeNull();
  });

  it("should handle boolean values", () => {
    setItem("flag", true);
    expect(getItem<boolean>("flag")).toBe(true);
  });

  it("should return null for invalid JSON in localStorage", () => {
    localStorage.setItem("bad-json", "not valid json{{{");
    expect(getItem("bad-json")).toBeNull();
  });
});
