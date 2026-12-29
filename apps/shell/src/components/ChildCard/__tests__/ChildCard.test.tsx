import {render, screen, within} from "@testing-library/react";
import {AxiosError, type AxiosResponse} from "axios";
import {apiClient} from "@preschool/auth";
import ChildCard from "../ChildCard";

const person = (fullName: string, isEmergencyContact: boolean, canPickUp: boolean) =>
  ({fullName, relation: "family", phone: "+48 600-100-200", isEmergencyContact, canPickUp});
const card = {
  updatedAt: "2026-12-20T12:00:00Z", allergies: "Nuts", healthNotes: "Asthma",
  people: [person("Zofia", true, true), person("Adam", false, true), person("Ewa", true, false)],
};

const renderCard = () => render(<ChildCard studentId={7} parentName="Maria Lis"/>);
const names = (title: string) => within(screen.getByRole("region", {name: title}))
  .getAllByRole("listitem").map((item) => item.textContent!.split(" (")[0]);

describe("ChildCard", () => {
  afterEach(() => vi.restoreAllMocks());

  it("shows health, contacts and people who can pick the child up", async () => {
    vi.spyOn(apiClient, "get").mockResolvedValue({data: card});
    renderCard();
    expect(await screen.findByText("Nuts")).toBeInTheDocument();
    expect(screen.getByText("Asthma")).toBeInTheDocument();
    expect(screen.getByText("Updated by the parent on 20/12/2026")).toBeInTheDocument();
    expect(names("Emergency contacts")).toEqual(["Zofia", "Ewa"]);
    expect(names("Can pick up")).toEqual(["Maria Lis", "Zofia", "Adam"]);
    expect(screen.getAllByRole("link")[0]).toHaveAttribute("href", "tel:+48600100200");
    expect(apiClient.get).toHaveBeenCalledWith("/students/7/card");
  });

  it("tells confirmed lack of allergies from an empty card", async () => {
    vi.spyOn(apiClient, "get").mockResolvedValueOnce({data: {...card, allergies: ""}});
    const {unmount} = renderCard();
    expect(await screen.findByText("No allergies")).toBeInTheDocument();
    unmount();

    vi.mocked(apiClient.get).mockResolvedValueOnce({data: {updatedAt: null, allergies: null, healthNotes: "", people: []}});
    renderCard();
    expect(await screen.findByText(/has not filled in the card yet/)).toBeInTheDocument();
    expect(screen.queryByText("No allergies")).not.toBeInTheDocument();
  });

  it("explains a missing permission and a failure", async () => {
    vi.spyOn(apiClient, "get").mockRejectedValueOnce(
      new AxiosError("Forbidden", undefined, undefined, undefined, {status: 403} as AxiosResponse));
    const {unmount} = renderCard();
    expect(await screen.findByText(/Only the teachers of this child's groups/)).toBeInTheDocument();
    unmount();

    vi.mocked(apiClient.get).mockRejectedValueOnce(new Error("Network Error"));
    renderCard();
    expect(await screen.findByRole("alert")).toHaveTextContent("Could not load the card");
  });
});
