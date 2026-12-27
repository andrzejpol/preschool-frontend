import {Button} from "@preschool/ui";
import {Component, type ReactNode, Suspense} from "react";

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
          <p className="mb-4 text-lg font-extrabold">{name} is currently unavailable.</p>
          <Button onClick={() => window.location.reload()}>Try again</Button>
        </div>
      );
    }

    return <Suspense fallback={<p className="p-8 text-preschoolMuted">Loading {name}...</p>}>{children}</Suspense>;
  }
}

export default RemoteBoundary;
