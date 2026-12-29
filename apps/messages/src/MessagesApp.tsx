import type {UserData} from "@preschool/auth";
import MessagesPage from "./MessagesPage.tsx";
import "./index.css";

// Co się zmieniło: numer dziecka, którego dotyczy rozmowa, ogłoszenia,
// albo null, gdy trzeba odświeżyć wszystko.
export type LiveChange = number | "announcements" | null;

export type MessagesAppProps = {
  userId: string;
  role: UserData["userRole"];
  // Liczby nieprzeczytanych należą do shella, bo pokazuje je też menu.
  // Messages tylko daje znać, że mogły się zmienić.
  unread: { conversations: number; announcements: number };
  onUnreadChange: () => void;
  // Połączenie na żywo też trzyma shell. Zwraca funkcję, która kończy nasłuchiwanie.
  subscribe: (listener: (change: LiveChange) => void) => () => void;
};

// Publiczny moduł mikrofrontendu.
const MessagesApp = (props: MessagesAppProps) => (
  <div className="mf-messages">
    <MessagesPage {...props}/>
  </div>
);

export default MessagesApp;
