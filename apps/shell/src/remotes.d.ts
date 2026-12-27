// Kod Groups powstaje w osobnym buildzie, więc TypeScript nie zna jego typów.
// Ten kontrakt musi zgadzać się z GroupsAppProps w apps/groups.
declare module "groups/GroupsApp" {
  import type {ComponentType} from "react";

  const GroupsApp: ComponentType<{ role: string }>;
  export default GroupsApp;
}
