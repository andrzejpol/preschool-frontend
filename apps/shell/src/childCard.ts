// Typy zgodne z ChildCardResponse i ChildCardRequest w backendzie.
export type CardPerson = {
  fullName: string;
  relation: string;
  phone: string;
  isEmergencyContact: boolean;
  canPickUp: boolean;
};

export type ChildCard = {
  // null: rodzic jeszcze nie wypełnił karty.
  updatedAt: string | null;
  // null: nie wiadomo, pusty tekst: rodzic potwierdził brak alergii.
  allergies: string | null;
  healthNotes: string;
  people: CardPerson[];
};
