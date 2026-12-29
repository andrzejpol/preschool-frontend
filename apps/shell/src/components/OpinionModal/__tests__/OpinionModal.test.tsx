import "regenerator-runtime/runtime";
import {act, fireEvent, render, screen, waitFor} from "@testing-library/react";
import {apiClient} from "@preschool/auth";
import OpinionModal from "../OpinionModal";

// Udaje przeglądarkę: koniec nagrania przychodzi dopiero po chwili, tak jak w Chrome.
// Biblioteka szuka rozpoznawania mowy już przy imporcie, stąd vi.hoisted.
const microphone = vi.hoisted(() => {
  const microphone: { isOn: boolean; lang: string; say: (text: string) => void } = {isOn: false, lang: "", say: () => {}};
  class FakeRecognition {
    continuous = false;
    lang = "";
    onend = () => {};
    onresult: (event: object) => void = () => {};
    start() {
      microphone.isOn = true;
      microphone.lang = this.lang;
      microphone.say = (transcript) => this.onresult({resultIndex: 0, results: [Object.assign([{transcript, confidence: 1}], {isFinal: false})]});
    }
    stop() {
      setTimeout(() => {
        microphone.isOn = false;
        this.onend();
      });
    }
    abort() {
      this.stop();
    }
  }
  Object.assign(window, {webkitSpeechRecognition: FakeRecognition});
  return microphone;
});

const opinion = {id: 4, content: "Shares toys", createdAt: "2026-12-20T12:00:00Z", author: {id: 2, firstName: "Anna", lastName: "Kowal"}};
const settle = () => act(() => new Promise((resolve) => setTimeout(resolve, 50)));
const click = (name: string) => fireEvent.click(screen.getByRole("button", {name}));
const field = () => screen.getByLabelText("Opinion");

const dictate = async (text: string) => {
  click("Dictate");
  await screen.findByRole("button", {name: "Stop"});
  act(() => microphone.say(text));
};

describe("OpinionModal", () => {
  afterEach(() => vi.restoreAllMocks());

  it("stops recording for good and keeps the dictated text", async () => {
    render(<OpinionModal studentId={7} onSaved={vi.fn()} onClose={vi.fn()}/>);
    fireEvent.change(field(), {target: {value: "Ola"}});
    await dictate("sings well");
    expect(microphone.isOn).toBe(true);
    expect(microphone.lang).toBe("en-GB");

    click("Stop");
    await settle();
    expect(microphone.isOn).toBe(false);
    expect(screen.getByRole("button", {name: "Dictate"})).toBeInTheDocument();
    expect(field()).toHaveValue("Ola sings well");

    await dictate("and dances");
    expect(field()).toHaveValue("Ola sings well and dances");
  });

  it("turns the microphone off after typing and after closing", async () => {
    const {unmount} = render(<OpinionModal studentId={7} onSaved={vi.fn()} onClose={vi.fn()}/>);
    await dictate("sings");
    fireEvent.change(field(), {target: {value: "sings well"}});
    await settle();
    expect(microphone.isOn).toBe(false);
    expect(field()).toHaveValue("sings well");

    await dictate("again");
    unmount();
    await settle();
    expect(microphone.isOn).toBe(false);

    render(<OpinionModal studentId={8} onSaved={vi.fn()} onClose={vi.fn()}/>);
    expect(field()).toHaveValue("");
  });

  it("changes an existing opinion", async () => {
    vi.spyOn(apiClient, "put").mockResolvedValue({});
    const onSaved = vi.fn();
    render(<OpinionModal studentId={7} opinion={opinion} onSaved={onSaved} onClose={vi.fn()}/>);
    expect(screen.getByRole("dialog", {name: "Edit opinion"})).toBeInTheDocument();
    expect(field()).toHaveValue("Shares toys");

    fireEvent.change(field(), {target: {value: " Sings well "}});
    click("Save");
    await waitFor(() => expect(onSaved).toHaveBeenCalledWith({...opinion, content: "Sings well"}));
    expect(apiClient.put).toHaveBeenCalledWith("/reviews/4", {content: "Sings well"});
  });
});
