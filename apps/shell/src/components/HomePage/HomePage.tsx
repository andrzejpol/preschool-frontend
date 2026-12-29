import {Link} from "react-router-dom";
import {getCurrentUser} from "@preschool/auth";
import Wordmark from "../Wordmark";
import {t} from "../../translations.ts";

const steps = [
  {title: t("Create an account"), text: t("All you need is your name, an email address and a password.")},
  {title: t("Wait for the preschool"), text: t("The preschool confirms that you are a parent and opens your account.")},
  {title: t("Add your child"), text: t("Once your child is accepted, you can report absences from your home page.")},
];

const linkClass = "rounded-xl px-5 py-3 text-center text-sm font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2";

// Jedyna strona dostępna bez konta, poza logowaniem i rejestracją.
const HomePage = () => {
  const isLoggedIn = getCurrentUser() !== null;

  return (
    <div className="flex min-h-screen flex-col bg-white text-preschoolInk">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-6 py-5">
        <Wordmark className="text-2xl sm:text-3xl sm:leading-none"/>
        {!isLoggedIn && (
          <Link to="/login" className={`${linkClass} -mr-5 text-preschoolDeep hover:underline focus-visible:outline-preschoolDeep`}>
            {t("Log in")}
          </Link>
        )}
      </header>

      <main className="flex-1">
        <section className="bg-preschoolDeep text-white">
          <div className="mx-auto max-w-5xl px-6 py-16 sm:py-24">
            <h1 className="max-w-3xl text-balance text-4xl font-black leading-tight sm:text-6xl sm:leading-[1.1]">
              {t("Staying home today? Let the teacher know.")}
            </h1>
            <p className="mt-6 max-w-xl text-lg">
              {t("Report your child's absence online, for one day or a whole week. The teacher will see it in the attendance list.")}
            </p>
            <div className="mt-10 flex flex-col sm:flex-row">
              <Link to={isLoggedIn ? "/dashboard" : "/register"}
                    className={`${linkClass} bg-preschoolSecondaryLight text-preschoolInk hover:bg-white focus-visible:outline-white`}>
                {isLoggedIn ? t("Go to your home page") : t("Create an account")}
              </Link>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-6 py-14 sm:py-20">
          <h2 className="text-2xl font-extrabold">{t("How to start")}</h2>
          <ol className="mt-8 grid gap-8 sm:grid-cols-3">
            {steps.map(({title, text}, index) => (
              <li key={title} className="border-t-2 border-preschoolDeep pt-4">
                <h3 className="font-extrabold">{index + 1}. {title}</h3>
                <p className="mt-2 text-preschoolMuted">{text}</p>
              </li>
            ))}
          </ol>
        </section>
      </main>
    </div>
  );
};

export default HomePage;
