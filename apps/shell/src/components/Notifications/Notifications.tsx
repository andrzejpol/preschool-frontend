import {FontAwesomeIcon} from "@fortawesome/react-fontawesome";
import {faCircleCheck, faCircleExclamation, faXmark} from "@fortawesome/free-solid-svg-icons";
import {type CloseButtonProps, Slide, ToastContainer} from "react-toastify";
import {t} from "../../translations.ts";

const CloseButton = ({closeToast}: CloseButtonProps) => (
  <button type="button" onClick={closeToast} aria-label={t("Close notification")}
          className="-mr-1 ml-2 flex h-8 w-8 shrink-0 items-center justify-center rounded-full opacity-70 hover:bg-white/15 hover:opacity-100 focus-visible:opacity-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white">
    <FontAwesomeIcon icon={faXmark}/>
  </button>
);

const Notifications = () => (
  <ToastContainer
    aria-label={t("Notifications")}
    position="bottom-center"
    autoClose={4000}
    closeOnClick
    hideProgressBar
    transition={Slide}
    closeButton={CloseButton}
    icon={({type}) => type === "error"
      ? <FontAwesomeIcon icon={faCircleExclamation} className="text-lg"/>
      : <FontAwesomeIcon icon={faCircleCheck} className="text-lg text-preschoolSecondaryLight"/>}
    className="!w-full !px-4 !pb-2 sm:!max-w-lg"
    toastClassName={(context) => [
      "Toastify__toast relative !mb-2 flex !min-h-0 !w-auto max-w-full items-center !rounded-3xl !py-2 !pl-5 !pr-3",
      "!font-[inherit] text-sm font-bold !text-white !shadow-lg cursor-pointer",
      context?.type === "error" ? "!bg-preschoolDanger" : "!bg-preschoolInk",
    ].join(" ")}
  />
);

export default Notifications;
