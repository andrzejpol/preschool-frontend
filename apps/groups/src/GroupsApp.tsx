import type {UserData} from "@preschool/auth";
import {Provider} from "react-redux";
import GroupsPage from "./GroupsPage.tsx";
import store from "./store.ts";
import "./index.css";

export type GroupsAppProps = {
  role: UserData["userRole"];
};

// Publiczny moduł mikrofrontendu. Shell przekazuje rolę przez propsy,
// a store pozostaje prywatny.
const GroupsApp = ({role}: GroupsAppProps) => (
  <Provider store={store}>
    <div className="mf-groups">
      <GroupsPage role={role}/>
    </div>
  </Provider>
);

export default GroupsApp;
