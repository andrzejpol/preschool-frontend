import {Avatar} from "@preschool/ui";

// Typ zgodny z ReviewResponse w backendzie.
export type Opinion = {
  id: number;
  author: { id: number; firstName: string; lastName: string };
  content: string;
  createdAt: string;
};

const OpinionList = ({opinions, itemClass}: { opinions: Opinion[]; itemClass: string }) => (
  <ul aria-label="Opinions" className="flex flex-col gap-4">
    {opinions.map(({id, author, content, createdAt}) => {
      const name = `${author.firstName} ${author.lastName}`;

      return (
        <li key={id} className={itemClass}>
          <div className="mb-3 flex items-center gap-3">
            <Avatar name={name}/>
            <div>
              <h3 className="text-sm font-bold">{name}</h3>
              <p className="text-xs text-preschoolMuted">{new Date(createdAt).toLocaleDateString("en-GB")}</p>
            </div>
          </div>
          <p className="max-w-prose whitespace-pre-line break-words leading-relaxed">{content}</p>
        </li>
      );
    })}
  </ul>
);

export default OpinionList;
