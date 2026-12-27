import {beforeEach, describe, expect, it, vi} from "vitest";
import {getCurrentUser} from "../currentUser";
import reducer, {clearUserData} from "../userDataSlice";

const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString("base64url");
const createToken = (payload: object) => `${encode({alg: "none"})}.${encode(payload)}.signature`;

const inOneHour = () => Math.floor(Date.now() / 1000) + 3600;
const claims = {Id: "7", FirstName: "Łucja", Role: "Teacher"};
const user = {userId: "7", userFirstName: "Łucja", userRole: "Teacher"};

let token: string | null;

beforeEach(() => {
  token = null;
  vi.stubGlobal("localStorage", {getItem: () => token});
});

describe("getCurrentUser", () => {
  it("reads the user from a valid token", () => {
    token = createToken({...claims, exp: inOneHour()});
    expect(getCurrentUser()).toEqual(user);
  });

  it("returns null without a token, for a broken one and for an expired one", () => {
    expect(getCurrentUser()).toBeNull();

    token = "broken";
    expect(getCurrentUser()).toBeNull();

    token = createToken({...claims, exp: 1});
    expect(getCurrentUser()).toBeNull();
  });
});

describe("userData slice", () => {
  it("restores the user from the token on start and clears it on logout", () => {
    token = createToken({...claims, exp: inOneHour()});
    const state = reducer(undefined, {type: "start"});
    expect(state).toEqual(user);

    expect(reducer(state, clearUserData()).userRole).toBe("");
  });
});
