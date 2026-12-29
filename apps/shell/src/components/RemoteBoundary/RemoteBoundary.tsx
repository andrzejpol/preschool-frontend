import {Button, Spinner} from "@preschool/ui";
import {Component, type ReactNode, Suspense} from "react";
import {t} from "../../translations.ts";

type Props = {
  name: string;
  children: ReactNode;
};

// Awaria mikrofrontendu (serwer nie odpowiada albo błąd renderowania)
// psuje tylko jego fragment strony, a nie cały shell.
class RemoteBoundary extends Component<Props, { hasError: boolean }> {
  state = {hasError: false};

  static getDerivedStateFromError() {
    return {hasError: true};
  }

  componentDidCatch(error: Error) {
    console.error(`Remote "${this.props.name}" failed:`, error);
  }

  render() {
    const {name, children} = this.props;

    if (this.state.hasError) {
      return (
        <div role="alert" className="m-4 rounded-2xl bg-white p-8 ring-1 ring-preschoolLine lg:m-8 lg:mt-4">
          <p className="mb-4 text-lg font-extrabold">{t("{name} is currently unavailable.", {name})}</p>
          <Button onClick={() => window.location.reload()}>{t("Try again")}</Button>
        </div>
      );
    }

    return <Suspense fallback={<Spinner label={t("Loading {name}...", {name})}/>}>{children}</Suspense>;
  }
}

export default RemoteBoundary;
