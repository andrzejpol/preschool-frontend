import {lazy} from "react";
import {render, screen} from "@testing-library/react";
import {afterEach, describe, expect, it, vi} from "vitest";
import RemoteBoundary from "../RemoteBoundary";

describe("RemoteBoundary", () => {
  afterEach(() => vi.restoreAllMocks());

  it("shows the remote once it has loaded", async () => {
    const Remote = lazy(async () => ({default: () => <p>Remote content</p>}));
    render(<RemoteBoundary name="Groups"><Remote/></RemoteBoundary>);

    expect(screen.getByText("Loading Groups...")).toBeTruthy();
    expect(await screen.findByText("Remote content")).toBeTruthy();
  });

  it("shows a message when the remote cannot be loaded", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const Remote = lazy(() => Promise.reject(new Error("offline")));
    render(<RemoteBoundary name="Groups"><Remote/></RemoteBoundary>);

    expect(await screen.findByText("Groups is currently unavailable.")).toBeTruthy();
  });
});
