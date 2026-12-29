import {fireEvent, render, screen, waitFor} from "@testing-library/react";
import {MemoryRouter, Route, Routes} from "react-router-dom";
import {apiClient} from "@preschool/auth";
import type {ChildCard} from "../../../childCard.ts";
import ChildCardPage from "../ChildCardPage";

const emptyCard: ChildCard = {updatedAt: null, allergies: null, healthNotes: "", people: []};
const zofia = {fullName: "Zofia Lis", relation: "grandmother", phone: "600100200", isEmergencyContact: true, canPickUp: true};
const adam = {fullName: "Adam Lis", relation: "uncle", phone: "600300400", isEmergencyContact: true, canPickUp: false};

const renderPage = (card: ChildCard) => {
  vi.spyOn(apiClient, "get").mockImplementation(async (url) => ({
    data: url === "/children" ? [{id: 7, firstName: "Ola", lastName: "Lis"}] : card,
  }));
  render(
    <MemoryRouter initialEntries={["/dashboard/children/7/card"]}>
      <Routes>
        <Route path="/dashboard" element={<p>My children</p>}/>
        <Route path="/dashboard/children/:id/card" element={<ChildCardPage/>}/>
      </Routes>
    </MemoryRouter>
  );
};

const fill = (label: string | RegExp, value: string) => fireEvent.change(screen.getByLabelText(label), {target: {value}});
const click = (name: string) => fireEvent.click(screen.getByRole("button", {name}));

describe("ChildCardPage", () => {
  beforeEach(() => {
    vi.spyOn(apiClient, "put").mockResolvedValue({});
  });

  afterEach(() => vi.restoreAllMocks());

  it("saves a new card and goes back", async () => {
    renderPage(emptyCard);
    expect(await screen.findByRole("heading", {name: "Card of Ola Lis"})).toBeInTheDocument();
    fill("Allergies", " Nuts ");
    fill("Full name", "Zofia Lis");
    fill("Relation", "grandmother");
    fill("Phone", "600100200");
    fireEvent.click(screen.getByLabelText("Can pick up"));
    click("Save card");

    expect(await screen.findByText("My children")).toBeInTheDocument();
    expect(apiClient.put).toHaveBeenCalledWith("/children/7/card",
      {hasNoAllergies: false, allergies: "Nuts", healthNotes: "", people: [zofia]});
  });

  it("asks for everything that is missing", async () => {
    renderPage(emptyCard);
    fireEvent.click(await screen.findByLabelText("Emergency contact"));
    fill("Phone", "call me");
    click("Save card");

    expect(await screen.findByText("Describe the allergies or confirm that there are none")).toBeInTheDocument();
    expect(screen.getByText("Full name is required")).toBeInTheDocument();
    expect(screen.getByText("Enter a valid phone number")).toBeInTheDocument();
    expect(screen.getByText("Choose at least one")).toBeInTheDocument();
    click("Remove person 1");
    click("Save card");
    expect(await screen.findByText("Add at least one emergency contact")).toBeInTheDocument();
    expect(apiClient.put).not.toHaveBeenCalled();
  });

  it("changes the order and withdraws allergies", async () => {
    renderPage({updatedAt: "2026-12-20T12:00:00Z", allergies: "Nuts", healthNotes: "Asthma", people: [zofia, adam]});
    fireEvent.click(await screen.findByLabelText("My child has no allergies"));
    await waitFor(() => expect(screen.queryByLabelText("Allergies")).not.toBeInTheDocument());
    click("Move person 2 up");
    click("Save card");

    await waitFor(() => expect(apiClient.put).toHaveBeenCalledWith("/children/7/card",
      {hasNoAllergies: true, allergies: "", healthNotes: "Asthma", people: [adam, zofia]}));
  });

  it("keeps the form when saving fails", async () => {
    vi.mocked(apiClient.put).mockRejectedValue(new Error("Network Error"));
    renderPage({updatedAt: "2026-12-20T12:00:00Z", allergies: "", healthNotes: "", people: [zofia]});
    expect(await screen.findByLabelText("My child has no allergies")).toBeChecked();
    click("Save card");
    expect(await screen.findByRole("alert")).toHaveTextContent("Could not save the card");
    expect(screen.getByLabelText("Full name")).toHaveValue("Zofia Lis");
  });
});
