import {type ReactNode, useEffect, useId, useRef} from "react";
import {FontAwesomeIcon} from "@fortawesome/react-fontawesome";
import {faXmark} from "@fortawesome/free-solid-svg-icons";
import {t} from "../translations.ts";

type ModalProps = {
  title: string;
  onClose: () => void;
  children: ReactNode;
};

const Modal = ({title, onClose, children}: ModalProps) => {
  const titleId = useId();
  const closeRef = useRef(onClose);

  useEffect(() => {
    closeRef.current = onClose;
  });

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeRef.current();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <div onClick={onClose}
         className="fixed inset-0 z-50 flex items-center justify-center bg-preschoolInk/40 p-4 backdrop-blur-sm">
      <div onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-labelledby={titleId}
           className="relative max-h-full w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 text-preschoolInk shadow-2xl">
        <h2 id={titleId} className="mb-5 pr-10 text-xl font-extrabold">{title}</h2>
        <button onClick={onClose} type="button" aria-label={t("Close")}
                className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-xl text-preschoolMuted hover:bg-preschoolMist hover:text-preschoolInk focus-visible:outline focus-visible:outline-2 focus-visible:outline-preschoolDeep">
          <FontAwesomeIcon icon={faXmark}/>
        </button>
        {children}
      </div>
    </div>
  );
};

export default Modal;
