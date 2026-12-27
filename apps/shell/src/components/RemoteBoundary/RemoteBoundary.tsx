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
        <div role="alert" className="bg-white p-4 rounded-md m-4 mt-0">
          <p className="font-semibold">{name} is currently unavailable.</p>
          <button onClick={() => window.location.reload()} className="text-preschoolPrimary">
            Try again
          </button>
        </div>
      );
    }

    return <Suspense fallback={<p className="p-4">Loading {name}...</p>}>{children}</Suspense>;
  }
}

export default RemoteBoundary;
