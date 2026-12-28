import MessagesPage from "./MessagesPage.tsx";
import "./index.css";

export type MessagesAppProps = {
  userId: string;
  // Licznik w menu należy do shella, więc Messages tylko daje znać, że coś się zmieniło.
  onUnreadChange: () => void;
};

// Publiczny moduł mikrofrontendu.
const MessagesApp = (props: MessagesAppProps) => (
  <div className="mf-messages">
    <MessagesPage {...props}/>
  </div>
);

export default MessagesApp;
